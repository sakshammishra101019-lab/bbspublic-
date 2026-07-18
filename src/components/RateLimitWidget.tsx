import React, { useState, useEffect } from "react";
import { Shield, Zap, AlertTriangle, RefreshCw } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { LimitState } from "../types";

interface RateLimitWidgetProps {
  limits: LimitState | null;
  onRefresh?: () => void;
}

export const RateLimitWidget: React.FC<RateLimitWidgetProps> = ({ limits, onRefresh }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [timeLeftStr, setTimeLeftStr] = useState<string>("");

  useEffect(() => {
    if (!limits) return;

    const updateTimer = () => {
      const now = Date.now();
      const diff = limits.resetAt - now;

      if (diff <= 0) {
        setTimeLeftStr("Refreshing now...");
        if (onRefresh) onRefresh();
        return;
      }

      const minutes = Math.floor(diff / 60000);
      const seconds = Math.floor((diff % 60000) / 1000);
      setTimeLeftStr(`${minutes}m ${seconds}s`);
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);

    return () => clearInterval(interval);
  }, [limits, onRefresh]);

  if (!limits) return null;

  const percentage = (limits.remaining / limits.limit) * 100;
  const isLow = limits.remaining <= 3;

  return (
    <div className="relative z-40">
      <div
        onClick={() => setIsExpanded(!isExpanded)}
        className={`flex items-center gap-3 px-4 py-2.5 rounded-xl border cursor-pointer select-none transition-all shadow-lg backdrop-blur-md ${
          isLow
            ? "bg-rose-500/10 border-rose-500/30 hover:bg-rose-500/20"
            : "bg-slate-900/85 border-slate-800/80 hover:bg-slate-900"
        }`}
      >
        <div className="relative flex items-center justify-center">
          {/* Circular progress track */}
          <svg className="w-6 h-6 transform -rotate-90">
            <circle
              cx="12"
              cy="12"
              r="9"
              className="stroke-slate-800"
              strokeWidth="2.5"
              fill="transparent"
            />
            <motion.circle
              cx="12"
              cy="12"
              r="9"
              className={isLow ? "stroke-rose-500" : "stroke-emerald-400"}
              strokeWidth="2.5"
              fill="transparent"
              strokeDasharray={2 * Math.PI * 9}
              initial={{ strokeDashoffset: 2 * Math.PI * 9 }}
              animate={{ strokeDashoffset: (2 * Math.PI * 9) * (1 - percentage / 100) }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            />
          </svg>
          <Zap className={`w-3.5 h-3.5 absolute ${isLow ? "text-rose-400" : "text-emerald-400 animate-pulse"}`} />
        </div>

        <div className="flex flex-col text-left">
          <div className="flex items-center gap-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              AI Capacity
            </span>
          </div>
          <span className="text-xs font-mono font-bold text-slate-200">
            {limits.remaining} / {limits.limit} remaining
          </span>
        </div>
      </div>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="absolute bottom-full right-0 mb-3 w-80 p-5 rounded-2xl border border-slate-800 bg-slate-950/95 shadow-2xl backdrop-blur-xl text-left"
          >
            <div className="flex items-start justify-between border-b border-slate-800/80 pb-3 mb-3">
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-emerald-400" />
                <span className="font-display font-extrabold text-sm text-slate-100">
                  Claude-Style Limit Shield
                </span>
              </div>
              {onRefresh && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onRefresh();
                  }}
                  className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <p className="text-xs text-slate-400 leading-relaxed mb-4">
              To keep our advanced AI models free and sustainable for all users, requests are protected by a rolling sliding window rate limiter.
            </p>

            <div className="space-y-3.5">
              <div className="flex justify-between items-center bg-slate-900/50 rounded-xl p-3 border border-slate-900">
                <span className="text-xs font-medium text-slate-400">Hourly Quota</span>
                <span className="text-xs font-mono font-bold text-slate-200">
                  {limits.limit} messages
                </span>
              </div>

              <div className="flex justify-between items-center bg-slate-900/50 rounded-xl p-3 border border-slate-900">
                <span className="text-xs font-medium text-slate-400">Reset Timer</span>
                <span className="text-xs font-mono font-bold text-emerald-400 flex items-center gap-1">
                  <RefreshCw className="w-3 h-3 animate-spin-slow" />
                  {timeLeftStr || `${Math.ceil(limits.resetInMs / 60000)}m`}
                </span>
              </div>
            </div>

            {isLow && (
              <div className="mt-4 flex gap-2 p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-[11px] text-rose-300">
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <span>
                  Quota running low! Your messages will be throttled once remaining falls to 0. Please wait for reset.
                </span>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
