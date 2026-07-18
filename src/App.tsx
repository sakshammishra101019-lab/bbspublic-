import React, { useState, useEffect, useRef } from "react";
import {
  Sparkles,
  Plus,
  Trash2,
  User,
  Globe,
  Paperclip,
  ArrowUp,
  ExternalLink,
  Code,
  PenTool,
  Clock,
  Menu,
  X,
  BookOpen,
  ChevronDown,
  Shield,
  RefreshCw,
  MoreVertical,
  Brain,
  Zap,
  Cpu,
  Compass,
  ArrowLeft,
  LogOut,
  LogIn,
  UserPlus,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Conversation, Message, LimitState } from "./types";
import { MarkdownRenderer } from "./components/MarkdownRenderer";
import { RateLimitWidget } from "./components/RateLimitWidget";
import { auth, googleProvider } from "./firebase";
import {
  onAuthStateChanged,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  User as FirebaseUser,
  sendSignInLinkToEmail,
  isSignInWithEmailLink,
  signInWithEmailLink,
} from "firebase/auth";

interface AIModelOption {
  id: string;
  name: string;
  icon: string;
  desc: string;
  badge: string;
}

const AI_MODELS: AIModelOption[] = [
  { id: "searchgpt", name: "SearchGPT", icon: "🤖", desc: "Search-grounded web intelligent assistant", badge: "Live" },
  { id: "gemini", name: "Gemini 3.5", icon: "✨", desc: "Google Gemini 3.5 Flash standard speed", badge: "Free" },
  { id: "gpt", name: "GPT-4o", icon: "⚡", desc: "Simulated OpenAI GPT-4o language style", badge: "Free" },
  { id: "claude", name: "Claude 3.5", icon: "🧠", desc: "Simulated Anthropic Claude 3.5 detailed style", badge: "Free" },
  { id: "deepseek", name: "DeepSeek-R1", icon: "🔮", desc: "Simulated DeepSeek reasoning logic engine", badge: "Think" },
  { id: "pollinations", name: "Pollination AI", icon: "🎨", desc: "Free Stable Diffusion Text-To-Image art generator", badge: "Image" },
];

const QUICK_PROMPTS = [
  {
    icon: <Code className="w-5 h-5 text-cyan-400" />,
    title: "Explain code concepts",
    desc: "How does a sliding window rate limiter work in Node.js?",
    prompt: "Can you explain how an in-memory sliding window rate limiter works? Provide a beautiful, fully-commented TypeScript Express example.",
  },
  {
    icon: <PenTool className="w-5 h-5 text-emerald-400" />,
    title: "Brainstorm creative copy",
    desc: "Write an announcement for a Robotics Lab",
    prompt: "Draft a modern, engaging email newsletter announcement for a new state-of-the-art Robotics and AI Laboratory.",
  },
  {
    icon: <Compass className="w-5 h-5 text-amber-400" />,
    title: "CBSE Physics Help",
    desc: "Explain Electrostatics in simple terms",
    prompt: "Can you explain Electrostatics (Class XII Physics syllabus) in clear, simple terms with 3 key formulas and real-life analogies?",
  },
  {
    icon: <BookOpen className="w-5 h-5 text-sky-400" />,
    title: "Plan curriculum study",
    desc: "CBSE board preparation strategies",
    prompt: "Give me a high-performance 30-day study strategy and revision timetable for scoring 95%+ in Senior Secondary Board exams.",
  },
];

export default function App() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConvId, setActiveConvId] = useState<string>("");
  const [input, setInput] = useState<string>("");
  const [selectedModel, setSelectedModel] = useState<string>("searchgpt");
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [limits, setLimits] = useState<LimitState | null>(null);
  const [showLimitModal, setShowLimitModal] = useState<boolean>(false);
  const [showModelDropdown, setShowModelDropdown] = useState<boolean>(false);
  const [showDetailsDropdown, setShowDetailsDropdown] = useState<boolean>(false);
  const [clientId, setClientId] = useState<string>("");
  const [apiConfig, setApiConfig] = useState<{
    hasOpenAI: boolean;
    hasAnthropic: boolean;
    hasDeepSeek: boolean;
    hasGemini: boolean;
  } | null>(null);

  // Authentication State
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [authMode, setAuthMode] = useState<"login" | "signup" | "passwordless">("passwordless");
  const [authEmail, setAuthEmail] = useState<string>("");
  const [authPassword, setAuthPassword] = useState<string>("");
  const [authError, setAuthError] = useState<string>("");
  const [authSubmitting, setAuthSubmitting] = useState<boolean>(false);

  // Password-less State
  const [magicLinkSent, setMagicLinkSent] = useState<boolean>(false);
  const [verifyingLink, setVerifyingLink] = useState<boolean>(false);
  const [promptEmailForCompletion, setPromptEmailForCompletion] = useState<boolean>(false);
  const [completionEmail, setCompletionEmail] = useState<string>("");

  // Attachment references (simulated)
  const [attachment, setAttachment] = useState<{ name: string; type: string; base64?: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const fetchApiConfig = async () => {
    try {
      const res = await fetch("/api/config");
      if (res.ok) {
        const data = await res.json();
        setApiConfig(data);
      }
    } catch (e) {
      console.error("Failed to fetch API config:", e);
    }
  };

  // Firebase auth state observer
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthLoading(false);
      if (firebaseUser) {
        setClientId(firebaseUser.uid);
      }
    });
    return () => unsubscribe();
  }, []);

  // Handle password-less email link login upon redirection
  useEffect(() => {
    const checkEmailLink = async () => {
      if (isSignInWithEmailLink(auth, window.location.href)) {
        setVerifyingLink(true);
        const storedEmail = window.localStorage.getItem("emailForSignIn");
        if (storedEmail) {
          try {
            await signInWithEmailLink(auth, storedEmail, window.location.href);
            window.localStorage.removeItem("emailForSignIn");
            // Clean up url
            window.history.replaceState({}, document.title, window.location.pathname);
          } catch (err: any) {
            console.error("Error signing in with email link:", err);
            setAuthError(err.message || "Failed to complete email link sign-in. Link may be expired or already used.");
          } finally {
            setVerifyingLink(false);
          }
        } else {
          // No email in local storage. Prompt the user for email
          setPromptEmailForCompletion(true);
          setVerifyingLink(false);
        }
      }
    };
    checkEmailLink();
  }, []);

  // Initialize Client ID and Load Conversations based on authenticated user
  useEffect(() => {
    if (user) {
      const storedConv = localStorage.getItem(`gemini_conversations_${user.uid}`);
      if (storedConv) {
        try {
          const parsed = JSON.parse(storedConv);
          setConversations(parsed);
          if (parsed.length > 0) {
            setActiveConvId(parsed[0].id);
          } else {
            setActiveConvId("");
          }
        } catch (e) {
          console.error("Failed to parse conversations", e);
        }
      } else {
        setConversations([]);
        setActiveConvId("");
      }
      fetchLimits(user.uid);
    }
    fetchApiConfig();
  }, [user]);

  // Sync Conversations to LocalStorage
  useEffect(() => {
    if (user) {
      if (conversations.length > 0) {
        localStorage.setItem(`gemini_conversations_${user.uid}`, JSON.stringify(conversations));
      } else {
        localStorage.removeItem(`gemini_conversations_${user.uid}`);
      }
    }
  }, [conversations, user]);

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [conversations, activeConvId, isLoading]);

  const hasKey = (modelId: string) => {
    if (!apiConfig) return false;
    if (modelId === "gpt") return apiConfig.hasOpenAI;
    if (modelId === "claude") return apiConfig.hasAnthropic;
    if (modelId === "deepseek") return apiConfig.hasDeepSeek;
    if (modelId === "gemini") return apiConfig.hasGemini;
    if (modelId === "searchgpt") return apiConfig.hasGemini;
    return false;
  };

  const getDynamicDesc = (model: AIModelOption) => {
    if (model.id === "gpt") {
      return "OpenAI GPT-4o style engine";
    }
    if (model.id === "claude") {
      return "Anthropic Claude 3.5 style engine";
    }
    if (model.id === "deepseek") {
      return "DeepSeek-R1 reasoning engine";
    }
    if (model.id === "gemini") {
      return "Google Gemini 3.5 Flash engine";
    }
    if (model.id === "searchgpt") {
      return "Web-grounded search assistant";
    }
    return model.desc;
  };

  // Auth Handlers
  const handleGoogleSignIn = async () => {
    setAuthSubmitting(true);
    setAuthError("");
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: any) {
      console.error(err);
      let errMsg = err.message || "Google sign-in failed. Please try again.";
      if (err.code === "auth/operation-not-allowed") {
        errMsg = "Google Sign-In is not enabled in your Firebase project. Please go to Firebase Console > Authentication > Sign-in method and enable Google provider.";
      } else if (err.code === "auth/invalid-credential") {
        errMsg = "Invalid or restricted credentials. Please verify that Google Sign-In is properly enabled and configured (e.g. Authorized Domains, OAuth client credentials, SHA certificates) in your Firebase Console.";
      }
      setAuthError(errMsg);
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handlePasswordlessAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authEmail.trim()) {
      setAuthError("Please enter your email address.");
      return;
    }
    setAuthSubmitting(true);
    setAuthError("");
    setMagicLinkSent(false);
    try {
      const actionCodeSettings = {
        url: window.location.href, // Redirect back to this exact page
        handleCodeInApp: true,
      };
      await sendSignInLinkToEmail(auth, authEmail, actionCodeSettings);
      window.localStorage.setItem("emailForSignIn", authEmail);
      setMagicLinkSent(true);
    } catch (err: any) {
      console.error(err);
      let errMsg = err.message || "Failed to send sign-in link.";
      if (err.code === "auth/operation-not-allowed") {
        errMsg = "Email link (Passwordless) sign-in is not enabled in your Firebase project. Please go to Firebase Console > Authentication > Sign-in method and enable 'Email link (passwordless sign-in)' under Email/Password provider.";
      }
      setAuthError(errMsg);
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleCompleteEmailLinkSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!completionEmail.trim()) {
      setAuthError("Please enter your email address to verify.");
      return;
    }
    setAuthSubmitting(true);
    setAuthError("");
    try {
      await signInWithEmailLink(auth, completionEmail, window.location.href);
      window.localStorage.removeItem("emailForSignIn");
      setPromptEmailForCompletion(false);
      // Clean up url
      window.history.replaceState({}, document.title, window.location.pathname);
    } catch (err: any) {
      console.error(err);
      setAuthError(err.message || "Failed to complete email link sign-in. Make sure it matches the email where the link was sent.");
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authEmail.trim() || !authPassword.trim()) {
      setAuthError("Please fill in all fields.");
      return;
    }
    setAuthSubmitting(true);
    setAuthError("");
    try {
      if (authMode === "login") {
        await signInWithEmailAndPassword(auth, authEmail, authPassword);
      } else {
        await createUserWithEmailAndPassword(auth, authEmail, authPassword);
      }
    } catch (err: any) {
      console.error(err);
      let errMsg = "Authentication failed.";
      if (err.code === "auth/user-not-found" || err.code === "auth/wrong-password") {
        errMsg = "Invalid email or password.";
      } else if (err.code === "auth/invalid-credential") {
        errMsg = authMode === "login" 
          ? "Invalid email or password, or your Firebase project's API key is restricted / invalid."
          : "Could not create account. This usually indicates that the Firebase API key in your configuration is restricted, or the auth method is blocked.";
      } else if (err.code === "auth/email-already-in-use") {
        errMsg = "This email is already registered.";
      } else if (err.code === "auth/weak-password") {
        errMsg = "Password should be at least 6 characters.";
      } else if (err.code === "auth/invalid-email") {
        errMsg = "Invalid email address format.";
      } else if (err.code === "auth/operation-not-allowed") {
        errMsg = "Email/Password sign-in is not enabled in your Firebase project. Please go to Firebase Console > Authentication > Sign-in method and enable Email/Password provider.";
      } else if (err.message) {
        errMsg = err.message;
      }
      setAuthError(errMsg);
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      setConversations([]);
      setActiveConvId("");
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  // Fetch Rate Limits
  const fetchLimits = async (cId?: string) => {
    const idToUse = cId || clientId;
    if (!idToUse) return;

    try {
      const res = await fetch("/api/limits", {
        headers: {
          "X-Client-ID": idToUse,
        },
      });
      if (res.ok) {
        const data = await res.json();
        setLimits(data);
      }
    } catch (e) {
      console.error("Failed to fetch limits", e);
    }
  };

  // Reset limits for testing/demo
  const resetLimits = async () => {
    if (!clientId) return;
    try {
      const res = await fetch("/api/limits/reset", {
        method: "POST",
        headers: {
          "X-Client-ID": clientId,
        },
      });
      if (res.ok) {
        const data = await res.json();
        setLimits(data);
        setShowLimitModal(false);
      }
    } catch (e) {
      console.error("Failed to reset limits", e);
    }
  };

  const getActiveConversation = (): Conversation | undefined => {
    return conversations.find((c) => c.id === activeConvId);
  };

  const createNewConversation = () => {
    const newConv: Conversation = {
      id: "conv_" + Date.now(),
      title: "New Chat",
      messages: [],
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      useSearchGrounding: selectedModel === "searchgpt",
    };

    setConversations((prev) => [newConv, ...prev]);
    setActiveConvId(newConv.id);
    setIsSidebarOpen(false);
  };

  const deleteConversation = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = conversations.filter((c) => c.id !== id);
    setConversations(updated);

    if (activeConvId === id) {
      if (updated.length > 0) {
        setActiveConvId(updated[0].id);
      } else {
        setActiveConvId("");
      }
    }
  };

  const handleQuickPromptClick = (promptText: string) => {
    setInput(promptText);
  };

  const handleAttachmentClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      setAttachment({
        name: file.name,
        type: file.type,
        base64: reader.result as string,
      });
    };
    reader.readAsDataURL(file);
  };

  const handleSendMessage = async (textToSend?: string) => {
    const messageContent = (textToSend || input).trim();
    if (!messageContent && !attachment) return;

    setInput("");
    const currentAttachment = attachment;
    setAttachment(null);

    let currentConv = getActiveConversation();
    let updatedConversations = [...conversations];

    if (!currentConv) {
      currentConv = {
        id: "conv_" + Date.now(),
        title: messageContent.slice(0, 30) || "Attachment Analysis",
        messages: [],
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        useSearchGrounding: selectedModel === "searchgpt",
      };
      updatedConversations = [currentConv, ...updatedConversations];
      setActiveConvId(currentConv.id);
    }

    const userMsg: Message = {
      id: "msg_user_" + Date.now(),
      role: "user",
      content: currentAttachment 
        ? `[Attachment: ${currentAttachment.name}]\n\n${messageContent}`
        : messageContent,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    const nextMessages = [...currentConv.messages, userMsg];
    currentConv.messages = nextMessages;

    if (currentConv.title === "New Chat" && messageContent) {
      currentConv.title = messageContent.slice(0, 32) + (messageContent.length > 32 ? "..." : "");
    }

    setConversations(updatedConversations);
    setIsLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Client-ID": clientId,
        },
        body: JSON.stringify({
          messages: nextMessages.map((m) => ({
            role: m.role,
            content: m.content,
          })),
          useSearchGrounding: selectedModel === "searchgpt",
          selectedModel,
        }),
      });

      if (res.status === 429) {
        const data = await res.json();
        setLimits({
          limit: data.limit || 15,
          remaining: 0,
          resetAt: Date.now() + (data.resetInMs || 3600000),
          resetInMs: data.resetInMs || 3600000,
          count: data.limit || 15,
        });
        setShowLimitModal(true);
        currentConv.messages = currentConv.messages.filter((m) => m.id !== userMsg.id);
        setConversations([...updatedConversations]);
        setIsLoading(false);
        return;
      }

      if (!res.ok) {
        let errorMsgText = "Could not complete the API stream safely. Please try again.";
        try {
          const errData = await res.json();
          if (errData && errData.message) {
            errorMsgText = errData.message;
          } else if (errData && errData.error) {
            errorMsgText = errData.error;
          }
        } catch (_) {
          // ignore parsing error
        }
        throw new Error(errorMsgText);
      }

      const data = await res.json();

      const botMsg: Message = {
        id: "msg_bot_" + Date.now(),
        role: "assistant",
        content: data.content,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        sources: data.sources,
        isReal: data.isReal,
      };

      currentConv.messages = [...nextMessages, botMsg];
      setConversations([...updatedConversations]);

      if (data.limits) {
        setLimits(data.limits);
      }
    } catch (e: any) {
      console.error(e);
      const errorMsg: Message = {
        id: "msg_err_" + Date.now(),
        role: "assistant",
        content: `⚠️ **Connection Error**: ${e.message || "Could not complete the API stream safely. Please try again."}`,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      currentConv.messages = [...nextMessages, errorMsg];
      setConversations([...updatedConversations]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const activeConv = getActiveConversation();
  const currentModelObj = AI_MODELS.find((m) => m.id === selectedModel) || AI_MODELS[0];

  if (authLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#030712] text-slate-100 relative overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-cyan-950/15 filter blur-[150px] rounded-full pointer-events-none -z-10" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-indigo-950/20 filter blur-[150px] rounded-full pointer-events-none -z-10" />
        
        <div className="flex flex-col items-center gap-4 animate-pulse">
          <div className="bg-gradient-to-tr from-cyan-500 to-indigo-600 p-4 rounded-3xl shadow-xl shadow-cyan-500/10">
            <Cpu className="w-8 h-8 text-white animate-spin" style={{ animationDuration: '3s' }} />
          </div>
          <h2 className="text-xs font-extrabold text-slate-400 tracking-widest font-mono uppercase">
            Establishing Secure Gateway...
          </h2>
        </div>
      </div>
    );
  }

  if (verifyingLink) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#030712] text-slate-100 relative overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-cyan-950/15 filter blur-[150px] rounded-full pointer-events-none -z-10" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-indigo-950/20 filter blur-[150px] rounded-full pointer-events-none -z-10" />
        
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="bg-gradient-to-tr from-cyan-500 to-indigo-600 p-4 rounded-3xl shadow-xl shadow-cyan-500/10">
            <RefreshCw className="w-8 h-8 text-white animate-spin" />
          </div>
          <h2 className="text-sm font-extrabold text-slate-200 tracking-wider font-mono uppercase">
            Verifying secure sign-in link...
          </h2>
          <p className="text-xs text-slate-500 max-w-[280px]">
            Please wait a moment while we process your request. Do not close this tab.
          </p>
        </div>
      </div>
    );
  }

  if (promptEmailForCompletion) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#030712] text-slate-100 relative p-4 overflow-hidden select-none">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-cyan-950/15 filter blur-[150px] rounded-full pointer-events-none -z-10" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-indigo-950/20 filter blur-[150px] rounded-full pointer-events-none -z-10" />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full p-8 rounded-3xl border border-slate-800/80 bg-[#070b16]/90 backdrop-blur-2xl shadow-2xl relative text-center flex flex-col items-center gap-6"
        >
          <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-500 to-transparent opacity-50" />

          <div className="flex flex-col items-center gap-2">
            <div className="bg-gradient-to-tr from-cyan-500 to-indigo-600 p-3.5 rounded-2xl shadow-lg shadow-cyan-500/10">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <h1 className="font-display font-black text-2xl text-slate-100 mt-2 tracking-tight">
              Verify Your Email
            </h1>
            <p className="text-[11px] font-bold text-cyan-400 font-mono tracking-widest uppercase">
              Security Link Verification
            </p>
          </div>

          <p className="text-xs text-slate-400 max-w-[280px] leading-relaxed">
            Please enter the email address where the secure login link was sent to complete your sign-in.
          </p>

          <form onSubmit={handleCompleteEmailLinkSignIn} className="w-full space-y-4">
            <div className="space-y-1.5 text-left">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Email Address
              </label>
              <input
                type="email"
                value={completionEmail}
                onChange={(e) => setCompletionEmail(e.target.value)}
                placeholder="you@domain.com"
                required
                className="w-full py-3 px-4 rounded-xl bg-[#0b0f1a] border border-slate-800/80 text-slate-200 text-xs placeholder-slate-600 outline-none focus:border-cyan-500/40 transition-all font-mono"
              />
            </div>

            {authError && (
              <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-semibold text-center font-mono">
                {authError}
              </div>
            )}

            <button
              type="submit"
              disabled={authSubmitting}
              className="w-full py-3 rounded-xl bg-gradient-to-tr from-cyan-600 to-indigo-600 hover:scale-[1.01] active:scale-95 text-white font-extrabold text-xs cursor-pointer shadow-lg shadow-cyan-600/10 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {authSubmitting ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <LogIn className="w-4 h-4" />
              )}
              <span>Verify & Sign In</span>
            </button>
          </form>

          <button
            onClick={() => {
              setPromptEmailForCompletion(false);
              setAuthError("");
              window.history.replaceState({}, document.title, window.location.pathname);
            }}
            className="text-xs font-bold text-slate-500 hover:text-slate-400 transition-colors cursor-pointer"
          >
            Cancel and Return
          </button>
        </motion.div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#030712] text-slate-100 relative p-4 overflow-hidden select-none">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-cyan-950/15 filter blur-[150px] rounded-full pointer-events-none -z-10" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-indigo-950/20 filter blur-[150px] rounded-full pointer-events-none -z-10" />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full p-8 rounded-3xl border border-slate-800/80 bg-[#070b16]/90 backdrop-blur-2xl shadow-2xl relative text-center flex flex-col items-center gap-6"
        >
          {/* Decorative Top Glow */}
          <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-500 to-transparent opacity-50" />

          {/* Logo / Title */}
          <div className="flex flex-col items-center gap-2">
            <div className="bg-gradient-to-tr from-cyan-500 to-indigo-600 p-3.5 rounded-2xl shadow-lg shadow-cyan-500/10">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <h1 className="font-display font-black text-2xl text-slate-100 mt-2 tracking-tight">
              Indus AI Hub
            </h1>
            <p className="text-[11px] font-bold text-cyan-400 font-mono tracking-widest uppercase">
              V1.02 Secure Terminal
            </p>
          </div>

          {/* Auth Tab Selector */}
          <div className="flex w-full bg-[#0b0f1a] p-1 rounded-xl border border-slate-800/60">
            <button
              type="button"
              onClick={() => {
                setAuthMode("passwordless");
                setAuthError("");
                setMagicLinkSent(false);
              }}
              className={`flex-1 py-1.5 rounded-lg text-[10px] uppercase tracking-wider font-extrabold transition-all cursor-pointer ${
                authMode === "passwordless"
                  ? "bg-gradient-to-r from-cyan-600 to-indigo-600 text-white shadow"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              Password-less
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode("login");
                setAuthError("");
              }}
              className={`flex-1 py-1.5 rounded-lg text-[10px] uppercase tracking-wider font-extrabold transition-all cursor-pointer ${
                authMode === "login"
                  ? "bg-gradient-to-r from-cyan-600 to-indigo-600 text-white shadow"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode("signup");
                setAuthError("");
              }}
              className={`flex-1 py-1.5 rounded-lg text-[10px] uppercase tracking-wider font-extrabold transition-all cursor-pointer ${
                authMode === "signup"
                  ? "bg-gradient-to-r from-cyan-600 to-indigo-600 text-white shadow"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              Sign Up
            </button>
          </div>

          {/* Subtext describing chosen flow */}
          {authMode === "passwordless" && !magicLinkSent && (
            <p className="text-xs text-slate-400 max-w-[280px] leading-relaxed">
              No passwords needed. We'll send a secure login link to your inbox.
            </p>
          )}
          {(authMode === "login" || authMode === "signup") && (
            <p className="text-xs text-slate-400 max-w-[280px] leading-relaxed">
              Please log in with your credentials or connect with Google below.
            </p>
          )}

          {/* Form Content */}
          {authMode === "passwordless" && magicLinkSent ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="w-full space-y-4 py-2"
            >
              <div className="mx-auto bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 w-12 h-12 rounded-full flex items-center justify-center animate-pulse">
                <Sparkles className="w-6 h-6 text-emerald-400" />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-slate-200">Magic Link Sent!</h3>
                <p className="text-xs text-slate-400 leading-relaxed px-4">
                  We sent a secure sign-in link to <strong className="text-cyan-400 font-mono">{authEmail}</strong>. 
                  Please check your inbox & spam folder, and click the link to sign in.
                </p>
              </div>
              <button
                onClick={() => setMagicLinkSent(false)}
                className="text-xs font-bold text-cyan-400 hover:text-cyan-300 transition-colors cursor-pointer mt-2 block mx-auto underline"
              >
                Use a different email
              </button>
            </motion.div>
          ) : (
            <form 
              onSubmit={authMode === "passwordless" ? handlePasswordlessAuth : handleEmailAuth} 
              className="w-full space-y-4"
            >
              <div className="space-y-1.5 text-left">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Email Address
                </label>
                <input
                  type="email"
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  placeholder="you@domain.com"
                  required
                  className="w-full py-3 px-4 rounded-xl bg-[#0b0f1a] border border-slate-800/80 text-slate-200 text-xs placeholder-slate-600 outline-none focus:border-cyan-500/40 transition-all font-mono"
                />
              </div>

              {authMode !== "passwordless" && (
                <div className="space-y-1.5 text-left">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Password
                  </label>
                  <input
                    type="password"
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    className="w-full py-3 px-4 rounded-xl bg-[#0b0f1a] border border-slate-800/80 text-slate-200 text-xs placeholder-slate-600 outline-none focus:border-cyan-500/40 transition-all font-mono"
                  />
                </div>
              )}

              {authError && (
                <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-semibold text-center font-mono">
                  {authError}
                </div>
              )}

              <button
                type="submit"
                disabled={authSubmitting}
                className="w-full py-3 rounded-xl bg-gradient-to-tr from-cyan-600 to-indigo-600 hover:scale-[1.01] active:scale-95 text-white font-extrabold text-xs cursor-pointer shadow-lg shadow-cyan-600/10 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {authSubmitting ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : authMode === "passwordless" ? (
                  <Sparkles className="w-4 h-4" />
                ) : authMode === "login" ? (
                  <LogIn className="w-4 h-4" />
                ) : (
                  <UserPlus className="w-4 h-4" />
                )}
                <span>
                  {authMode === "passwordless"
                    ? "Send Magic Link"
                    : authMode === "login"
                    ? "Sign In"
                    : "Create Account"}
                </span>
              </button>
            </form>
          )}

          {/* Divider */}
          <div className="w-full flex items-center gap-3">
            <div className="flex-1 h-[1px] bg-slate-900" />
            <span className="text-[9px] font-bold text-slate-600 uppercase tracking-widest">
              or connect with
            </span>
            <div className="flex-1 h-[1px] bg-slate-900" />
          </div>

          {/* Google Popup Auth */}
          <button
            onClick={handleGoogleSignIn}
            disabled={authSubmitting}
            className="w-full py-3 px-4 rounded-xl border border-slate-800 bg-[#090d16] hover:bg-slate-900 text-slate-300 font-bold text-xs flex items-center justify-center gap-2.5 cursor-pointer transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
          >
            <svg className="w-4.5 h-4.5" viewBox="0 0 24 24" fill="none">
              <path
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                fill="#4285F4"
              />
              <path
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.56-2.77c-.98.66-2.23 1.06-3.72 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                fill="#34A853"
              />
              <path
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22-.03-.63z"
                fill="#FBBC05"
              />
              <path
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                fill="#EA4335"
              />
            </svg>
            <span>Continue with Google</span>
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-[#030712] text-slate-100 font-sans overflow-hidden select-none relative">
      
      {/* GLOW BACKGROUND EFFECT */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-cyan-950/15 filter blur-[150px] rounded-full pointer-events-none -z-10" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-indigo-950/20 filter blur-[150px] rounded-full pointer-events-none -z-10" />

      {/* --- SIDEBAR PANEL (DRAWER ON MOBILE, STATIC ON DESKTOP) --- */}
      <AnimatePresence initial={false}>
        {isSidebarOpen && (
          <motion.div
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", stiffness: 350, damping: 30 }}
            className="fixed inset-y-0 left-0 w-80 bg-[#070b16] border-r border-slate-900 flex flex-col justify-between shrink-0 z-50 shadow-2xl"
          >
            {/* Sidebar Header */}
            <div className="p-4 border-b border-slate-900/60 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="bg-gradient-to-tr from-cyan-500 to-indigo-600 p-2 rounded-xl shadow-md">
                  <Cpu className="w-5 h-5 text-white animate-spin-slow" />
                </div>
                <div>
                  <h2 className="font-display font-extrabold text-sm text-white tracking-tight uppercase">
                    Indus AI Hub
                  </h2>
                  <p className="text-[10px] text-cyan-400 font-mono font-bold tracking-widest uppercase">
                    v1.02 Active
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsSidebarOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-900 text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            {/* Conversation History */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 scrollbar-none">
              <button
                onClick={createNewConversation}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-2xl border border-dashed border-slate-800 bg-slate-900/10 hover:bg-slate-900/40 hover:border-slate-700 transition-all text-xs font-bold text-slate-300 group cursor-pointer"
              >
                <Plus className="w-4 h-4 text-cyan-400 group-hover:rotate-90 transition-transform duration-300" />
                <span>New Conversation</span>
              </button>

              <div className="pt-4 pb-1.5 text-[10px] font-bold text-slate-500 uppercase tracking-widest px-1">
                Recent Chats
              </div>

              <div className="space-y-1">
                {conversations.length === 0 ? (
                  <p className="text-xs text-slate-600 text-center py-4 italic">
                    No conversation history.
                  </p>
                ) : (
                  conversations.map((conv) => (
                    <div
                      key={conv.id}
                      onClick={() => {
                        setActiveConvId(conv.id);
                        setIsSidebarOpen(false);
                      }}
                      className={`flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-medium cursor-pointer transition-all select-none group ${
                        activeConvId === conv.id
                          ? "bg-slate-900 border border-slate-800/60 text-cyan-400"
                          : "text-slate-400 hover:bg-slate-900/35 hover:text-slate-200"
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate pr-2">
                        <Brain className={`w-3.5 h-3.5 shrink-0 ${activeConvId === conv.id ? "text-cyan-400" : "text-slate-500"}`} />
                        <span className="truncate">{conv.title}</span>
                      </div>
                      <button
                        onClick={(e) => deleteConversation(conv.id, e)}
                        className="p-1 rounded opacity-0 group-hover:opacity-100 hover:bg-slate-800 text-slate-500 hover:text-rose-400 transition-all cursor-pointer"
                        title="Delete Chat"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Sidebar Footer with Account info & Logout */}
            <div className="p-4 border-t border-slate-900 bg-[#050811] space-y-3 shrink-0">
              <div className="flex items-center gap-2.5 p-2 bg-slate-950/80 rounded-xl border border-slate-900">
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-cyan-500 to-indigo-600 flex items-center justify-center text-white text-xs font-bold font-mono shadow-md">
                  {user?.email?.[0]?.toUpperCase() || "U"}
                </div>
                <div className="flex-1 min-w-0 text-left">
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider leading-none">
                    Signed In As
                  </p>
                  <p className="text-xs font-semibold text-slate-300 truncate leading-tight mt-1" title={user?.email || ""}>
                    {user?.email || "Authenticated User"}
                  </p>
                </div>
              </div>
              <button
                onClick={handleSignOut}
                className="w-full py-2 px-3 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 hover:border-rose-500/30 text-rose-400 text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-[0.98]"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out Account</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* OVERLAY FOR SIDEBAR ON MOBILE */}
      {isSidebarOpen && (
        <div
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs z-40"
        />
      )}

      {/* --- MAIN CORE PANEL --- */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden relative">
        
        {/* TOP INTERACTIVE HEADER (Matches Image exactly!) */}
        <header className="h-16 border-b border-slate-900 bg-[#030712]/80 backdrop-blur-md px-4 flex items-center justify-between z-30 shrink-0">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 rounded-xl hover:bg-slate-900 text-slate-300 hover:text-white transition-colors cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center">
              <h1 className="text-base font-extrabold text-slate-100 tracking-tight flex items-center">
                Indus AI
              </h1>
              <span className="text-[9px] font-black tracking-wider text-cyan-400 border border-cyan-500/20 bg-cyan-500/10 rounded-md px-1.5 py-0.5 ml-2.5 uppercase select-none">
                V1.02
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 relative">
            <button
              onClick={() => setShowDetailsDropdown(!showDetailsDropdown)}
              className="p-2.5 rounded-full hover:bg-slate-900 text-slate-400 hover:text-slate-100 transition-colors cursor-pointer"
            >
              <MoreVertical className="w-5 h-5" />
            </button>

            {/* Quick Details Dropdown */}
            <AnimatePresence>
              {showDetailsDropdown && (
                <>
                  <div className="fixed inset-0 z-20" onClick={() => setShowDetailsDropdown(false)} />
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute right-0 top-full mt-2 w-72 p-4 rounded-2xl border border-slate-800 bg-[#090d16] shadow-2xl backdrop-blur-xl text-left z-30 space-y-3.5"
                  >
                    <div className="border-b border-slate-900 pb-2">
                      <p className="text-xs font-bold text-slate-200">Session Connections</p>
                      <p className="text-[10px] text-slate-500 mt-0.5">Secure Google AI Studio backend container connection</p>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs text-slate-400">
                        <span>API Server:</span>
                        <span className="font-mono text-cyan-400 font-bold">Secure Server-Side</span>
                      </div>
                      <div className="flex items-center justify-between text-xs text-slate-400">
                        <span>Account Email:</span>
                        <span className="font-mono text-slate-300 truncate max-w-[140px]" title={user?.email || ""}>{user?.email || "Anonymous"}</span>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-900 flex flex-col gap-2">
                      <button
                        onClick={() => {
                          if (user) {
                            localStorage.removeItem(`gemini_conversations_${user.uid}`);
                          }
                          setConversations([]);
                          setActiveConvId("");
                          setShowDetailsDropdown(false);
                        }}
                        className="w-full py-2 px-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-rose-500/20 transition-all cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Clear All Conversations</span>
                      </button>
                      <button
                        onClick={() => {
                          handleSignOut();
                          setShowDetailsDropdown(false);
                        }}
                        className="w-full py-2 px-3 rounded-xl bg-slate-800 border border-slate-700 text-slate-300 text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-slate-700 transition-all cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>
        </header>

        {/* --- MAIN CHAT VIEW (Supports super smooth scrolling & zero lag) --- */}
        <main className="flex-1 overflow-y-auto px-4 py-8 md:px-8 space-y-6 scrollbar-none">
          <div className="max-w-4xl mx-auto w-full h-full flex flex-col justify-between">
            
            {!activeConv || activeConv.messages.length === 0 ? (
              
              // SPLASH STATE (Matches photo exactly!)
              <div className="flex-1 flex flex-col items-center justify-center text-center space-y-12 my-auto">
                
                {/* Active Neural Matrix glowing logo */}
                <div className="space-y-6 flex flex-col items-center">
                  <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                    className="relative w-18 h-18 flex items-center justify-center rounded-[22px] bg-slate-950 border border-cyan-500/35 shadow-[0_0_30px_rgba(6,182,212,0.18)]"
                  >
                    {/* Inner glowing symbol */}
                    <div className="absolute inset-0.5 rounded-[20px] bg-gradient-to-br from-cyan-500/10 to-indigo-600/10 pointer-events-none" />
                    <Compass className="w-8 h-8 text-cyan-400" />
                  </motion.div>

                  <div className="space-y-2">
                    <motion.h2
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.1, duration: 0.4 }}
                      className="text-xl md:text-2xl font-bold text-slate-100 tracking-tight"
                    >
                      Active Neural Matrix
                    </motion.h2>
                    <motion.p
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2, duration: 0.4 }}
                      className="text-xs text-slate-500 leading-normal max-w-sm mx-auto"
                    >
                      Runs directly in-browser. Zero tracking. Instant execution.
                    </motion.p>
                  </div>
                </div>

                {/* SUGGESTIONS BENTO BOX CARDS */}
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3, duration: 0.5 }}
                  className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 w-full max-w-2xl"
                >
                  {QUICK_PROMPTS.map((item, idx) => (
                    <div
                      key={idx}
                      onClick={() => handleQuickPromptClick(item.prompt)}
                      className="p-4 rounded-2xl border border-slate-900/80 bg-[#070a13]/30 hover:bg-[#070a13]/60 hover:border-slate-800 transition-all cursor-pointer text-left group hover:-translate-y-0.5"
                    >
                      <div className="flex items-center gap-3 mb-1.5">
                        <div className="p-1.5 bg-[#0a0f1d] rounded-lg border border-slate-800">
                          {item.icon}
                        </div>
                        <span className="text-xs font-bold text-slate-300">
                          {item.title}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 group-hover:text-slate-400 transition-colors">
                        {item.desc}
                      </p>
                    </div>
                  ))}
                </motion.div>
              </div>

            ) : (

              // CONVERSATION THREAD
              <div className="space-y-6 pb-28">
                {activeConv.messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex gap-3.5 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                  >
                    {msg.role !== "user" && (
                      <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500 via-indigo-600 to-pink-500 flex items-center justify-center shadow-lg shrink-0">
                        <Sparkles className="w-5 h-5 text-white" />
                      </div>
                    )}

                    <div className="flex flex-col max-w-[85%] space-y-1 text-left">
                      <div
                        className={`rounded-2xl p-4 text-sm shadow-sm ${
                          msg.role === "user"
                            ? "bg-indigo-600/10 border border-indigo-500/25 text-slate-100 rounded-tr-none self-end shadow-indigo-600/5"
                            : "bg-[#090d16]/90 border border-slate-900/60 rounded-tl-none text-slate-200"
                        }`}
                      >
                        {msg.role === "user" ? (
                          <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                        ) : (
                          <MarkdownRenderer content={msg.content} />
                        )}
                      </div>

                      {/* Grounding Sources block */}
                      {msg.sources && msg.sources.length > 0 && (
                        <div className="mt-2 p-3 rounded-xl bg-slate-950/60 border border-slate-900 flex flex-col gap-2">
                          <div className="flex items-center gap-1.5 text-[9px] font-bold text-slate-500 uppercase tracking-wider">
                            <Globe className="w-3.5 h-3.5 text-cyan-400" />
                            <span>Web References Found</span>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {msg.sources.map((src, sIdx) => (
                              <a
                                key={sIdx}
                                href={src.uri}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-1 px-2 py-0.5 rounded-lg bg-slate-900 border border-slate-800 text-[10px] text-slate-300 hover:text-cyan-400 hover:border-slate-700 transition-all cursor-pointer"
                              >
                                <ExternalLink className="w-2.5 h-2.5" />
                                <span className="max-w-[120px] truncate">{src.title}</span>
                              </a>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="flex items-center justify-end mt-1 px-1 w-full text-[9px] font-mono text-slate-600">
                        <span className="shrink-0">{msg.timestamp}</span>
                      </div>
                    </div>

                    {msg.role === "user" && (
                      <div className="w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-300 shrink-0">
                        <User className="w-5 h-5" />
                      </div>
                    )}
                  </div>
                ))}

                {/* Simulated loader bar */}
                {isLoading && (
                  <div className="flex gap-4 justify-start">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500 via-indigo-600 to-pink-500 flex items-center justify-center shadow-lg shrink-0 animate-pulse">
                      <Sparkles className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex flex-col space-y-2">
                      <div className="flex items-center gap-2 px-4 py-3 rounded-2xl bg-[#090d16] border border-slate-900 text-slate-400 text-xs font-semibold">
                        <RefreshCw className="w-3.5 h-3.5 text-cyan-400 animate-spin" />
                        <span>Thinking...</span>
                      </div>
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>
            )}
          </div>
        </main>

        {/* --- BOTTOM FLOATING COMPACT CHAT CONTROLS (Floating capsule style) --- */}
        <div className="absolute bottom-0 inset-x-0 p-4 bg-gradient-to-t from-[#030712] via-[#030712]/95 to-transparent z-40">
          <div className="max-w-3xl mx-auto w-full space-y-3">
            
            {/* Display Attached Simulated Attachment */}
            {attachment && (
              <div className="flex items-center justify-between p-2 rounded-xl bg-[#090d16] border border-cyan-500/20 text-xs max-w-sm mx-auto shadow-xl">
                <div className="flex items-center gap-2">
                  <Paperclip className="w-4 h-4 text-cyan-400" />
                  <span className="text-slate-300 font-medium truncate max-w-[150px]">
                    {attachment.name}
                  </span>
                </div>
                <button
                  onClick={() => setAttachment(null)}
                  className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-slate-100 transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Input Floating Capsule Pill Block (Exactly matches screenshot styling!) */}
            <div className="relative rounded-full bg-[#080c15] border border-slate-800/80 p-2.5 shadow-2xl flex items-center gap-2.5 px-4 focus-within:border-cyan-500/40">
              
              {/* Dynamic Model Option dropdown selector pill */}
              <div className="relative">
                <button
                  onClick={() => setShowModelDropdown(!showModelDropdown)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#111624] border border-slate-800 hover:border-slate-700 text-xs font-bold text-slate-200 cursor-pointer select-none whitespace-nowrap active:scale-95 transition-all"
                >
                  <span>{currentModelObj.icon}</span>
                  <span className="text-[11px] font-semibold flex items-center gap-1">
                    {currentModelObj.name}
                  </span>
                  <ChevronDown className="w-3 h-3 text-slate-500" />
                </button>

                <AnimatePresence>
                  {showModelDropdown && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => setShowModelDropdown(false)} />
                      <motion.div
                        initial={{ opacity: 0, y: -15, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -15, scale: 0.95 }}
                        transition={{ duration: 0.15 }}
                        className="absolute bottom-full left-0 mb-3 w-72 p-2 rounded-2xl border border-slate-800 bg-[#090d16]/95 backdrop-blur-xl shadow-2xl text-left z-50"
                      >
                        <div className="px-3 py-2 text-[9px] font-black text-slate-500 uppercase tracking-widest border-b border-slate-900 mb-1">
                          <span>Select Neural Engine</span>
                        </div>
                        <div className="space-y-0.5 max-h-80 overflow-y-auto scrollbar-none">
                          {AI_MODELS.map((model) => {
                            const descText = getDynamicDesc(model);
                            return (
                              <button
                                key={model.id}
                                onClick={() => {
                                  setSelectedModel(model.id);
                                  setShowModelDropdown(false);
                                }}
                                className={`w-full text-left p-2 rounded-xl flex items-start gap-2.5 transition-colors cursor-pointer ${
                                  selectedModel === model.id
                                    ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/10"
                                    : "hover:bg-slate-900/60 text-slate-400 hover:text-slate-200"
                                }`}
                              >
                                <span className="text-base mt-0.5">{model.icon}</span>
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center justify-between gap-1">
                                    <p className="text-xs font-bold leading-tight flex items-center gap-1">
                                      {model.name}
                                    </p>
                                  </div>
                                  <p className="text-[10px] text-slate-500 mt-0.5 leading-normal truncate">
                                    {descText}
                                  </p>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </div>

              {/* Text Input area (Initiate response...) */}
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyPress}
                placeholder="Initiate response..."
                rows={1}
                className="flex-1 bg-transparent outline-none border-none text-slate-200 text-xs py-1.5 px-1 placeholder-slate-600 resize-none overflow-y-auto max-h-20 scrollbar-none text-left"
              />

              <div className="flex items-center gap-2">
                <button
                  onClick={handleAttachmentClick}
                  className="p-1.5 rounded-full hover:bg-slate-900 text-slate-500 hover:text-slate-200 transition-colors cursor-pointer"
                  title="Attach analysis document or image"
                >
                  <Paperclip className="w-4.5 h-4.5" />
                </button>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  className="hidden"
                  accept="image/*,.pdf,.txt"
                />

                {/* Circular Send Arrow button */}
                <button
                  onClick={() => handleSendMessage()}
                  disabled={!input.trim() && !attachment}
                  className={`p-2.5 rounded-full transition-all flex items-center justify-center ${
                    input.trim() || attachment
                      ? "bg-[#14b8a6] hover:bg-[#0d9488] text-white cursor-pointer shadow-lg shadow-teal-500/10 active:scale-95"
                      : "bg-[#0c101d] text-slate-700 cursor-not-allowed"
                  }`}
                >
                  <ArrowUp className="w-4 h-4 font-black" />
                </button>
              </div>
            </div>

            {/* Footnote text */}
            <div className="text-center text-[10px] text-slate-600 font-medium">
              Free AI Multi-Model Preview • Secure Server-Side Integration
            </div>
          </div>
        </div>

      </div>

      {/* --- CLAUDE-STYLE LIMITS ERROR DIALOG MODAL --- */}
      <AnimatePresence>
        {showLimitModal && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="max-w-md w-full p-6 rounded-3xl border border-rose-500/30 bg-[#090d16] text-center shadow-2xl relative"
            >
              <div className="absolute top-4 right-4">
                <button
                  onClick={() => setShowLimitModal(false)}
                  className="p-1.5 rounded-xl hover:bg-slate-900 text-slate-500 hover:text-slate-200 transition-colors cursor-pointer"
                >
                  <X className="w-4.5 h-4.5" />
                </button>
              </div>

              <div className="w-14 h-14 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-500 flex items-center justify-center mx-auto mb-4">
                <Shield className="w-7 h-7" />
              </div>

              <h3 className="font-display font-black text-lg text-slate-100 tracking-tight">
                AI Capacity Threshold Reached
              </h3>
              <p className="text-xs text-rose-400 font-semibold font-mono mt-1 uppercase tracking-widest">
                Shield Active
              </p>

              <p className="text-sm text-slate-400 leading-relaxed mt-3">
                {limits
                  ? `You've used all of your ${limits.limit} free requests for this window. Our servers implement rate quotas to keep this application free and secure for all users.`
                  : "You've temporarily reached your usage threshold. To preserve resources and ensure free usage, limits resets periodically."}
              </p>

              {limits && (
                <div className="mt-5 p-4 bg-slate-950 border border-slate-900 rounded-2xl flex flex-col items-center gap-1.5">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    Limit Reset Countdown
                  </span>
                  <span className="text-lg font-mono font-black text-rose-400 flex items-center gap-1.5">
                    <Clock className="w-4.5 h-4.5 animate-pulse" />
                    {Math.ceil(limits.resetInMs / 60000)} minutes remaining
                  </span>
                </div>
              )}

              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => setShowLimitModal(false)}
                  className="flex-1 py-3 px-4 rounded-xl border border-slate-800 hover:bg-slate-900 text-slate-300 font-bold text-xs cursor-pointer transition-colors"
                >
                  Close Window
                </button>
                <button
                  onClick={() => {
                    fetchLimits(clientId);
                    setShowLimitModal(false);
                  }}
                  className="flex-1 py-3 px-4 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-lg shadow-cyan-600/25 transition-all"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Check Balance</span>
                </button>
              </div>

              {/* Reset Quota bypass option */}
              <div className="mt-4 pt-4 border-t border-slate-900/60">
                <button
                  onClick={resetLimits}
                  className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-tr from-cyan-600 to-indigo-600 hover:scale-[1.01] active:scale-95 text-white font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-lg transition-all"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Instant Reset Quota (Bypass)</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
