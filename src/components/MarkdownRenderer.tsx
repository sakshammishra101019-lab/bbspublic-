import React, { useState } from "react";
import { Copy, Check, Terminal, Download, BrainCircuit, ChevronDown, ChevronUp, Image as ImageIcon } from "lucide-react";

interface MarkdownRendererProps {
  content: string;
}

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content }) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isThinkingExpanded, setIsThinkingExpanded] = useState<boolean>(true);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDownload = (text: string, language: string) => {
    const extensions: { [key: string]: string } = {
      javascript: "js",
      typescript: "ts",
      jsx: "jsx",
      tsx: "tsx",
      html: "html",
      css: "css",
      python: "py",
      java: "java",
      cpp: "cpp",
      c: "c",
      bash: "sh",
      json: "json",
      markdown: "md",
      sql: "sql",
    };
    const ext = extensions[language.toLowerCase()] || "txt";
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `code-snippet-${Date.now()}.${ext}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleDownloadImage = async (url: string, filename: string) => {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = filename || "downloaded-image.png";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);
    } catch (e) {
      // Fallback: open in new tab if cors restriction occurs
      window.open(url, "_blank");
    }
  };

  if (!content) return null;

  // Extract DeepSeek-style thinking block
  const thinkRegex = /<think>([\s\S]*?)<\/think>/;
  const thinkMatch = content.match(thinkRegex);
  let thinkingText = "";
  let mainContent = content;

  if (thinkMatch) {
    thinkingText = thinkMatch[1].trim();
    mainContent = content.replace(thinkRegex, "").trim();
  }

  // Split remaining mainContent by code blocks
  const parts = mainContent.split(/(```[\s\S]*?```)/g);

  return (
    <div className="space-y-4 text-slate-200 font-sans leading-relaxed text-sm">
      {/* DeepSeek Collapsible Thinking Block */}
      {thinkingText && (
        <div className="my-3 rounded-2xl border border-slate-800/80 bg-slate-900/10 overflow-hidden shadow-sm transition-all">
          <button
            onClick={() => setIsThinkingExpanded(!isThinkingExpanded)}
            className="w-full flex items-center justify-between px-4 py-2.5 bg-slate-900/40 text-xs font-mono text-cyan-400/90 hover:bg-slate-900/60 transition-colors cursor-pointer select-none"
          >
            <div className="flex items-center gap-2">
              <BrainCircuit className="w-4 h-4 text-cyan-400 animate-pulse" />
              <span className="font-bold tracking-wider uppercase">
                DeepSeek Reasoning Process
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-slate-500">
              <span className="text-[10px] uppercase tracking-widest">
                {isThinkingExpanded ? "Hide" : "Expand"}
              </span>
              {isThinkingExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </div>
          </button>
          
          {isThinkingExpanded && (
            <div className="p-4 border-t border-slate-900 bg-slate-950/20 text-xs font-mono text-slate-400 leading-normal border-l-2 border-l-cyan-500/50 whitespace-pre-wrap max-h-60 overflow-y-auto selection:bg-cyan-500/10">
              {thinkingText}
            </div>
          )}
        </div>
      )}

      {parts.map((part, index) => {
        if (part.startsWith("```")) {
          // It's a code block
          const lines = part.split("\n");
          const langLine = lines[0].slice(3).trim();
          const language = langLine || "code";
          const codeLines = lines.slice(1, -1);
          const codeText = codeLines.join("\n");
          const blockId = `code-block-${index}`;

          return (
            <div
              key={blockId}
              className="my-4 rounded-xl border border-slate-800/85 bg-[#070b13] overflow-hidden shadow-2xl transition-all"
            >
              {/* Header block with Copy & Download Button */}
              <div className="flex items-center justify-between px-4 py-2.5 bg-[#0a0f1c] border-b border-slate-800/80 text-xs font-mono text-slate-400">
                <div className="flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-cyan-400" />
                  <span className="uppercase tracking-widest font-semibold text-[10px]">
                    {language}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => handleCopy(codeText, blockId)}
                    className="flex items-center gap-1.5 px-2 py-1 rounded hover:bg-slate-800 hover:text-slate-200 transition-colors cursor-pointer"
                  >
                    {copiedId === blockId ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-cyan-400" />
                        <span className="text-cyan-400 font-medium">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                  <button
                    onClick={() => handleDownload(codeText, language)}
                    className="flex items-center gap-1.5 px-2 py-1 rounded hover:bg-slate-800 hover:text-slate-200 transition-colors cursor-pointer text-slate-400 hover:text-cyan-400"
                    title="Download code file"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download</span>
                  </button>
                </div>
              </div>
              {/* Code text content */}
              <pre className="p-4 overflow-x-auto text-xs font-mono text-slate-300 leading-normal selection:bg-cyan-500/20">
                <code>{codeText}</code>
              </pre>
            </div>
          );
        } else {
          // It's normal text, format paragraphs, bolding, inline code, links, images and lists
          const paragraphs = part.split("\n\n");
          return paragraphs.map((para, pIdx) => {
            const trimmed = para.trim();
            if (!trimmed) return null;

            // Handle unordered list lines
            if (trimmed.startsWith("- ") || trimmed.startsWith("* ") || trimmed.startsWith("• ")) {
              const listLines = trimmed.split("\n");
              return (
                <ul key={pIdx} className="list-disc pl-5 my-2 space-y-1.5 text-slate-300">
                  {listLines.map((line, lIdx) => {
                    const itemText = line.replace(/^[-*•]\s+/, "");
                    return <li key={lIdx}>{renderTextWithFormatting(itemText, handleDownloadImage)}</li>;
                  })}
                </ul>
              );
            }

            // Handle ordered list lines
            if (/^\d+\.\s+/.test(trimmed)) {
              const listLines = trimmed.split("\n");
              return (
                <ol key={pIdx} className="list-decimal pl-5 my-2 space-y-1.5 text-slate-300">
                  {listLines.map((line, lIdx) => {
                    const itemText = line.replace(/^\d+\.\s+/, "");
                    return <li key={lIdx}>{renderTextWithFormatting(itemText, handleDownloadImage)}</li>;
                  })}
                </ol>
              );
            }

            // Normal paragraph
            return (
              <p key={pIdx} className="text-slate-300 font-normal leading-relaxed">
                {renderTextWithFormatting(trimmed, handleDownloadImage)}
              </p>
            );
          });
        }
      })}
    </div>
  );
};

// Helper function to format bold, italic, inline code and beautiful responsive images in a string
function renderTextWithFormatting(
  text: string,
  onDownloadImage: (url: string, name: string) => void
): React.ReactNode[] {
  // Catch images ! [alt](url) , bold **bold**, code `code` and link [text](url)
  const regex = /(\*\*.*?\*\*|`.*?`|!\[.*?\]\(.*?\)|\[.*?\]\(.*?\))/g;
  const tokens = text.split(regex);

  return tokens.map((token, i) => {
    if (token.startsWith("**") && token.endsWith("**")) {
      return (
        <strong key={i} className="font-extrabold text-white">
          {token.slice(2, -2)}
        </strong>
      );
    }
    if (token.startsWith("`") && token.endsWith("`")) {
      return (
        <code
          key={i}
          className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800/80 text-cyan-400 font-mono text-xs font-semibold"
        >
          {token.slice(1, -1)}
        </code>
      );
    }

    // Handle Markdown Images: ![alt](url)
    if (token.startsWith("![") && token.includes("](")) {
      const imageMatch = token.match(/!\[(.*?)\]\((.*?)\)/);
      if (imageMatch) {
        const [, alt, url] = imageMatch;
        return (
          <span key={i} className="block my-5 rounded-2xl overflow-hidden border border-slate-800 bg-[#090d16] p-2 max-w-lg shadow-2xl relative group">
            <img
              src={url}
              alt={alt}
              className="w-full h-auto rounded-xl object-cover hover:scale-[1.01] transition-transform duration-300"
              referrerPolicy="no-referrer"
              loading="lazy"
            />
            
            {/* Download/Action Overlay */}
            <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <button
                onClick={() => onDownloadImage(url, `${alt.replace(/\s+/g, "-") || "ai-art"}.png`)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-950/95 border border-slate-800 text-xs font-bold text-slate-200 hover:text-cyan-400 hover:border-cyan-500/50 transition-colors shadow-lg cursor-pointer"
                title="Download generated art image"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Save Artwork</span>
              </button>
            </div>

            <span className="flex items-center gap-1.5 mt-2 px-2 text-[10px] font-mono text-slate-500">
              <ImageIcon className="w-3 h-3 text-cyan-400" />
              <span className="truncate max-w-[350px]">{alt || "Generated Output"}</span>
            </span>
          </span>
        );
      }
    }

    // Handle Markdown Links: [title](url)
    const linkMatch = token.match(/\[(.*?)\]\((.*?)\)/);
    if (linkMatch) {
      const [, label, url] = linkMatch;
      return (
        <a
          key={i}
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-cyan-400 hover:text-cyan-300 underline font-medium cursor-pointer"
        >
          {label}
        </a>
      );
    }
    return token;
  });
}
