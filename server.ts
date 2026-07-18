import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

// Initialize the Gemini client lazily to prevent crashing on boot if key is missing
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not defined in the environment secrets.");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// In-memory Rate Limiting Database
// Maps clientId -> { count: number, resetAt: number }
const userLimits = new Map<string, { count: number; resetAt: number }>();
const MAX_REQUESTS_PER_WINDOW = 15;
const WINDOW_DURATION_MS = 60 * 60 * 1000; // 1 hour sliding window

app.use(express.json());

// Helper to get limit state
function getClientLimitState(clientId: string) {
  const now = Date.now();
  let state = userLimits.get(clientId);

  if (!state || now >= state.resetAt) {
    // Create new or reset window
    state = {
      count: 0,
      resetAt: now + WINDOW_DURATION_MS,
    };
    userLimits.set(clientId, state);
  }

  const remaining = Math.max(0, MAX_REQUESTS_PER_WINDOW - state.count);
  const resetInMs = Math.max(0, state.resetAt - now);

  return {
    limit: MAX_REQUESTS_PER_WINDOW,
    remaining,
    resetAt: state.resetAt,
    resetInMs,
    count: state.count,
  };
}

// Endpoint to check rate limits dynamically
app.get("/api/limits", (req, res) => {
  const clientId = (req.headers["x-client-id"] as string) || "anonymous";
  const limitState = getClientLimitState(clientId);
  res.json(limitState);
});

// Endpoint to check environment config state for real models
app.get("/api/config", (req, res) => {
  res.json({
    hasOpenAI: !!process.env.OPENAI_API_KEY,
    hasAnthropic: !!process.env.ANTHROPIC_API_KEY,
    hasDeepSeek: !!process.env.DEEPSEEK_API_KEY,
    hasGemini: !!process.env.GEMINI_API_KEY,
  });
});

// Endpoint to reset rate limits dynamically for testing/demo
app.post("/api/limits/reset", (req, res) => {
  const clientId = (req.headers["x-client-id"] as string) || "anonymous";
  userLimits.delete(clientId);
  const freshLimits = getClientLimitState(clientId);
  res.json(freshLimits);
});

// Endpoint to execute the AI query with rate limit validation
app.post("/api/chat", async (req, res) => {
  const clientId = (req.headers["x-client-id"] as string) || "anonymous";
  const { messages, useSearchGrounding, selectedModel } = req.body;

  if (!messages || !Array.isArray(messages)) {
    res.status(400).json({ error: "Invalid request payload. Messages must be an array." });
    return;
  }

  // 1. Validate Rate Limits
  const limitState = getClientLimitState(clientId);
  if (limitState.remaining <= 0) {
    res.status(429).json({
      error: "Usage Limit Exceeded",
      message: `You've used all of your ${MAX_REQUESTS_PER_WINDOW} free requests. Your limits reset in ${Math.ceil(limitState.resetInMs / 60000)} minutes.`,
      resetInMs: limitState.resetInMs,
      limit: MAX_REQUESTS_PER_WINDOW,
      remaining: 0,
    });
    return;
  }

  // 2. Increment request count
  const state = userLimits.get(clientId);
  if (state) {
    state.count += 1;
  }

  try {
    const updatedLimitState = getClientLimitState(clientId);

    // --- CASE 1: REAL OPENAI GPT-4o ---
    if (selectedModel === "gpt" && process.env.OPENAI_API_KEY) {
      try {
        const response = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
          },
          body: JSON.stringify({
            model: "gpt-4o",
            messages: messages.map((m: any) => ({
              role: m.role === "assistant" ? "assistant" : "user",
              content: m.content,
            })),
          }),
        });

        if (!response.ok) {
          const errText = await response.text();
          throw new Error(`OpenAI API returned status ${response.status}: ${errText}`);
        }

        const data: any = await response.json();
        const content = data.choices?.[0]?.message?.content || "No response received from OpenAI GPT-4o.";
        res.json({
          content,
          sources: [],
          limits: updatedLimitState,
          isReal: true,
        });
        return;
      } catch (err: any) {
        console.error("Failed to query real OpenAI API, falling back to simulation:", err);
      }
    }

    // --- CASE 2: REAL ANTHROPIC CLAUDE 3.5 SONNET ---
    if (selectedModel === "claude" && process.env.ANTHROPIC_API_KEY) {
      try {
        const anthropicMessages = messages
          .filter((m: any) => m.role === "user" || m.role === "assistant")
          .map((m: any) => ({
            role: m.role === "assistant" ? "assistant" : "user",
            content: m.content,
          }));

        const response = await fetch("https://api.anthropic.com/v1/messages", {
          method: "POST",
          headers: {
            "content-type": "application/json",
            "x-api-key": process.env.ANTHROPIC_API_KEY!,
            "anthropic-version": "2023-06-01",
          },
          body: JSON.stringify({
            model: "claude-3-5-sonnet-latest",
            max_tokens: 4096,
            messages: anthropicMessages,
          }),
        });

        if (!response.ok) {
          const errText = await response.text();
          throw new Error(`Anthropic API returned status ${response.status}: ${errText}`);
        }

        const data: any = await response.json();
        const content = data.content?.[0]?.text || "No response received from Anthropic Claude.";
        res.json({
          content,
          sources: [],
          limits: updatedLimitState,
          isReal: true,
        });
        return;
      } catch (err: any) {
        console.error("Failed to query real Anthropic API, falling back to simulation:", err);
      }
    }

    // --- CASE 3: REAL DEEPSEEK-R1 REASONING ENGINE ---
    if (selectedModel === "deepseek" && process.env.DEEPSEEK_API_KEY) {
      try {
        const response = await fetch("https://api.deepseek.com/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${process.env.DEEPSEEK_API_KEY}`,
          },
          body: JSON.stringify({
            model: "deepseek-reasoner",
            messages: messages.map((m: any) => ({
              role: m.role === "assistant" ? "assistant" : "user",
              content: m.content,
            })),
          }),
        });

        if (!response.ok) {
          const errText = await response.text();
          throw new Error(`DeepSeek API returned status ${response.status}: ${errText}`);
        }

        const data: any = await response.json();
        const messageObj = data.choices?.[0]?.message;
        let content = messageObj?.content || "No response received from DeepSeek-R1.";
        const reasoningContent = messageObj?.reasoning_content;

        if (reasoningContent) {
          content = `<think>\n${reasoningContent}\n</think>\n\n${content}`;
        }

        res.json({
          content,
          sources: [],
          limits: updatedLimitState,
          isReal: true,
        });
        return;
      } catch (err: any) {
        console.error("Failed to query real DeepSeek API, falling back to simulation:", err);
      }
    }

    // --- CASE 4: POLLINATIONS (STABLE DIFFUSION TEXT-TO-IMAGE) ---
    if (selectedModel === "pollinations") {
      const ai = getGeminiClient();
      const model = "gemini-3.5-flash";
      const lastUserMessage = messages[messages.length - 1]?.content || "Beautiful landscape";
      
      const promptOptimizerResponse = await ai.models.generateContent({
        model,
        contents: [
          {
            role: "user",
            parts: [
              {
                text: `You are an expert prompt engineer for Stable Diffusion and image generation models.
Based on this user description: "${lastUserMessage}", write a single highly-detailed, artistic, beautiful 1-sentence prompt for image generation.
Do not output any introductory or conversational text. Output only the prompt itself.`,
              },
            ],
          },
        ],
        config: {
          temperature: 0.8,
        },
      });

      const optimizedPrompt = (promptOptimizerResponse.text || lastUserMessage).trim().replace(/["']/g, "");
      const encodedPrompt = encodeURIComponent(optimizedPrompt);
      const imageUrl = `https://image.pollinations.ai/p/${encodedPrompt}?width=1024&height=1024&nologo=true`;

      const aiResponseText = `### 🎨 Free AI Image Generation

I have engineered a high-quality prompt and generated your image:

**Prompt Used:** \`${optimizedPrompt}\`

![${optimizedPrompt}](${imageUrl})

You can download or copy the image link above directly.`;

      res.json({
        content: aiResponseText,
        sources: [],
        limits: updatedLimitState,
        isReal: true,
      });
      return;
    }

    // --- CASE 5: FALLBACK SIMULATION / GEMINI CORE (Default & standard SearchGPT) ---
    const ai = getGeminiClient();
    const model = "gemini-3.5-flash";
    let systemInstruction = "You are Gemini, a helpful AI trained by Google.";

    // Define System Instructions for simulated models
    if (selectedModel === "gpt") {
      systemInstruction = "You are GPT-4o, an advanced language model trained by OpenAI. You give highly direct, structured, and organized responses with clear lists, friendly tone, and concise style. Note: This model is running in simulation mode. To connect your real OpenAI key, add OPENAI_API_KEY in Settings.";
    } else if (selectedModel === "claude") {
      systemInstruction = "You are Claude 3.5 Sonnet, a sophisticated and articulate AI model designed by Anthropic. You are extremely detailed, highly polite, prioritize depth of explanation, use elegant English, and carefully structure your guidance. Note: This model is running in simulation mode. To connect your real Anthropic key, add ANTHROPIC_API_KEY in Settings.";
    } else if (selectedModel === "deepseek") {
      systemInstruction = `You are DeepSeek-R1, an elite AI model specialized in reasoning and coding. Note: This model is running in high-fidelity simulation mode. To connect your real DeepSeek key, add DEEPSEEK_API_KEY in Settings.
CRITICAL MANDATE: You MUST first write your detailed, raw, step-by-step thinking process inside a single <think> and </think> block at the very start of your response.
Example:
<think>
1. Identify the user's core problem.
2. Outline the steps to build...
3. Review edge cases.
</think>
[Your final comprehensive response goes here]`;
    }

    // Format messages into Gemini API content format (converting roles to user and model)
    const contents = messages.map((m: any) => {
      const role = m.role === "assistant" ? "model" : "user";
      return {
        role,
        parts: [{ text: m.content }],
      };
    });

    const config: any = {
      temperature: selectedModel === "deepseek" ? 0.9 : 0.7,
      systemInstruction,
    };

    if (useSearchGrounding) {
      config.tools = [{ googleSearch: {} }];
    }

    let response;
    let fallbackToNoSearch = false;
    try {
      response = await ai.models.generateContent({
        model,
        contents,
        config,
      });
    } catch (apiError: any) {
      if (useSearchGrounding) {
        console.warn("Search grounding failed, retrying without search grounding:", apiError.message);
        fallbackToNoSearch = true;
        const configNoSearch = { ...config };
        delete configNoSearch.tools;
        try {
          response = await ai.models.generateContent({
            model,
            contents,
            config: configNoSearch,
          });
        } catch (retryError: any) {
          throw retryError;
        }
      } else {
        throw apiError;
      }
    }

    let aiResponseText = response.text || "I was unable to formulate a response.";
    if (fallbackToNoSearch) {
      aiResponseText += "\n\n*(Note: Real-time search grounding is currently unavailable or rate-limited on this key, so we fulfilled your request using direct neural generation.)*";
    }

    // Extract search grounding metadata if present
    let sources: any[] = [];
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    if (groundingChunks) {
      sources = groundingChunks
        .map((chunk: any) => {
          if (chunk.web) {
            return {
              title: chunk.web.title,
              uri: chunk.web.uri,
            };
          }
          return null;
        })
        .filter(Boolean);
    }

    res.json({
      content: aiResponseText,
      sources,
      limits: updatedLimitState,
      isReal: false,
    });
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    
    // Decrement count since request failed to generate content
    const stateToUndo = userLimits.get(clientId);
    if (stateToUndo && stateToUndo.count > 0) {
      stateToUndo.count -= 1;
    }

    let userFriendlyMessage = error.message || "An unexpected error occurred while communicating with the AI service.";
    if (userFriendlyMessage.includes("RESOURCE_EXHAUSTED") || userFriendlyMessage.includes("quota") || userFriendlyMessage.includes("429")) {
      userFriendlyMessage = "The standard Google Gemini API free rate-limits have been reached. Please wait a few seconds and try again, or add your custom keys in Settings.";
    }

    res.status(500).json({
      error: "AI Integration Error",
      message: userFriendlyMessage,
    });
  }
});

// Configure Vite middleware or serve static static files
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*all", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
