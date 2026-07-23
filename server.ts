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

    // --- CASE 1: POLLINATIONS (STABLE DIFFUSION TEXT-TO-IMAGE) ---
    if (selectedModel === "pollinations") {
      const ai = getGeminiClient();
      const model = "gemini-2.5-flash";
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

    // --- CASE 2: UNIFIED GEMINI API ENGINE (All models powered by Google Gemini 2.5 API) ---
    const ai = getGeminiClient();
    const modelName = "gemini-2.5-flash";
    let systemInstruction = "You are Indus AI, a helpful, intelligent, and accurate AI assistant powered by Google Gemini.";

    if (selectedModel === "gpt") {
      systemInstruction = "You are GPT-4o style AI, powered by Google Gemini. You give highly direct, structured, and organized responses with clear bullet points, professional tone, and concise style.";
    } else if (selectedModel === "claude") {
      systemInstruction = "You are Claude 3.5 Sonnet style AI, powered by Google Gemini. You are extremely detailed, highly polite, prioritize depth of explanation, use clear elegant formatting, and carefully structure your guidance.";
    } else if (selectedModel === "deepseek") {
      systemInstruction = `You are DeepSeek-R1 reasoning engine style AI, powered by Google Gemini.
CRITICAL MANDATE: You MUST first write your detailed, step-by-step thinking process inside a single <think> and </think> block at the very start of your response.
Example:
<think>
1. Identify user requirements.
2. Formulate step-by-step reasoning.
3. Verify edge cases.
</think>
[Your final comprehensive response goes here]`;
    } else if (selectedModel === "searchgpt" || useSearchGrounding) {
      systemInstruction = "You are SearchGPT, an intelligent web-grounded AI assistant powered by Google Gemini. Use up-to-date web facts to answer accurately.";
    }

    // Format messages into Gemini API content format (ensuring valid alternating roles)
    const rawContents = messages
      .filter((m: any) => m && m.role && m.content)
      .map((m: any) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: String(m.content) }],
      }));

    // Merge consecutive messages with same role for valid Gemini payload
    const contents: any[] = [];
    for (const item of rawContents) {
      if (contents.length > 0 && contents[contents.length - 1].role === item.role) {
        contents[contents.length - 1].parts[0].text += "\n\n" + item.parts[0].text;
      } else {
        contents.push(item);
      }
    }

    // Ensure contents starts with user role
    while (contents.length > 0 && contents[0].role !== "user") {
      contents.shift();
    }

    if (contents.length === 0) {
      contents.push({ role: "user", parts: [{ text: "Hello" }] });
    }

    const config: any = {
      temperature: selectedModel === "deepseek" ? 0.9 : 0.7,
      systemInstruction,
    };

    if (useSearchGrounding) {
      config.tools = [{ googleSearch: {} }];
    }

    let response;
    let fallbackToNoSearch = false;

    // Helper function to invoke generateContent with fallback models
    async function generateWithFallback(modelsToTry: string[], contentsPayload: any[], configPayload: any) {
      let lastErr: any = null;
      for (const mName of modelsToTry) {
        try {
          return await ai.models.generateContent({
            model: mName,
            contents: contentsPayload,
            config: configPayload,
          });
        } catch (e: any) {
          console.warn(`Attempt with model ${mName} failed:`, e.message);
          lastErr = e;
        }
      }
      throw lastErr || new Error("All Gemini models failed to generate response.");
    }

    const modelsList = ["gemini-2.5-flash", "gemini-2.0-flash", "gemini-1.5-flash", "gemini-1.5-pro"];

    try {
      response = await generateWithFallback(modelsList, contents, config);
    } catch (apiError: any) {
      if (useSearchGrounding) {
        console.warn("Search grounding failed, retrying without search grounding:", apiError.message);
        fallbackToNoSearch = true;
        const configNoSearch = { ...config };
        delete configNoSearch.tools;
        try {
          response = await generateWithFallback(modelsList, contents, configNoSearch);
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
