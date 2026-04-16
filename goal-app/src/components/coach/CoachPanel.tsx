"use client";
import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Mic, Sparkles, Zap } from "lucide-react";
import { CoachMessage, AISuggestion } from "@/types";
import { useAppStore } from "@/lib/store";
import { nanoid } from "nanoid";
import { cn } from "@/lib/utils";
import { GOAL_COLOR_MAP } from "@/lib/goal-colors";

function parseActions(text: string): { content: string; suggestions: AISuggestion[] } {
  const match = text.match(/<actions>([\s\S]*?)<\/actions>/);
  if (!match) return { content: text, suggestions: [] };
  const content = text.replace(/<actions>[\s\S]*?<\/actions>/, "").trim();
  try {
    const suggestions = JSON.parse(match[1].trim()) as AISuggestion[];
    return { content, suggestions };
  } catch {
    return { content, suggestions: [] };
  }
}

export function CoachPanel() {
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const messages = useAppStore((s) => s.messages);
  const goals = useAppStore((s) => s.goals);
  const activeGoalId = useAppStore((s) => s.activeGoalId);
  const addMessage = useAppStore((s) => s.addMessage);
  const appendToLastMessage = useAppStore((s) => s.appendToLastMessage);
  const addTask = useAppStore((s) => s.addTask);
  const updateGoal = useAppStore((s) => s.updateGoal);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (text: string) => {
    if (!text.trim() || isStreaming) return;
    setInput("");

    const userMsg: CoachMessage = {
      id: nanoid(),
      role: "user",
      content: text,
      createdAt: new Date().toISOString(),
      attachedGoalId: activeGoalId ?? undefined,
    };
    addMessage(userMsg);

    const assistantMsg: CoachMessage = {
      id: nanoid(),
      role: "assistant",
      content: "",
      createdAt: new Date().toISOString(),
    };
    addMessage(assistantMsg);
    setIsStreaming(true);

    try {
      const apiMessages = [...messages, userMsg].map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const res = await fetch("/api/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: apiMessages }),
      });

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      let fullText = "";

      while (reader) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value);
        fullText += chunk;
        appendToLastMessage(chunk);
      }

      // parse actions from complete text
      const { suggestions } = parseActions(fullText);
      if (suggestions.length > 0) {
        appendToLastMessage("", suggestions);
      }
    } catch {
      appendToLastMessage("\n\n_Error connecting to coach. Check your API key._");
    } finally {
      setIsStreaming(false);
    }
  };

  const handleApplySuggestion = async (suggestion: AISuggestion) => {
    if (suggestion.type === "create_task") {
      const p = suggestion.payload as {
        goalId: string; title: string; durationMinutes: number;
        scheduledDate?: string; scheduledStartTime?: string;
      };
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...p, aiGenerated: true }),
      });
      const task = await res.json();
      addTask(task);
    } else if (suggestion.type === "update_goal") {
      const p = suggestion.payload as { goalId: string; [k: string]: unknown };
      const { goalId, ...patch } = p;
      await fetch(`/api/goals/${goalId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      updateGoal(goalId, patch as Partial<typeof goals[0]>);
    }
  };

  const handleMic = () => {
    const w = window as unknown as Record<string, unknown>;
    if (!("webkitSpeechRecognition" in window || "SpeechRecognition" in window)) return;
    const SR = (w["webkitSpeechRecognition"] ?? w["SpeechRecognition"]) as new () => { continuous: boolean; interimResults: boolean; onresult: (e: { results: { [i: number]: { [j: number]: { transcript: string } } } }) => void; start: () => void };
    const recognition = new SR();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.onresult = (e) => {
      const transcript = e.results[0][0].transcript;
      setInput((prev) => prev + transcript);
    };
    recognition.start();
  };

  const activeGoal = goals.find((g) => g.id === activeGoalId);

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center gap-2 px-4 py-3 border-b border-zinc-800/60">
        <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500 to-violet-700 flex items-center justify-center">
          <Sparkles size={13} className="text-white" />
        </div>
        <div>
          <p className="text-xs font-semibold text-white">AI Coach</p>
          {activeGoal && (
            <p className="text-[10px]" style={{ color: GOAL_COLOR_MAP[activeGoal.color].ring }}>
              {activeGoal.title}
            </p>
          )}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {messages.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center py-8 text-center"
          >
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-500/20 to-violet-900/20 border border-violet-500/20 flex items-center justify-center mb-3">
              <Sparkles size={20} className="text-violet-400" />
            </div>
            <p className="text-sm text-zinc-400 font-medium">Your AI Coach</p>
            <p className="text-xs text-zinc-600 mt-1 max-w-[200px]">
              Ask me to refine your goals, plan tasks, or connect events to your objectives.
            </p>
            <div className="mt-4 space-y-2 w-full max-w-[240px]">
              {[
                "Help me break down my goal",
                "When should I work on this?",
                "Connect my calendar events to goals",
              ].map((prompt) => (
                <button
                  key={prompt}
                  onClick={() => sendMessage(prompt)}
                  className="w-full text-left text-xs text-zinc-500 hover:text-zinc-300 bg-zinc-800/50 hover:bg-zinc-800 px-3 py-2 rounded-lg transition-all"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </motion.div>
        )}

        <AnimatePresence>
          {messages.map((msg) => {
            const { content, suggestions } = parseActions(msg.content);
            const isUser = msg.role === "user";

            return (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className={cn("flex", isUser ? "justify-end" : "justify-start")}
              >
                <div
                  className={cn(
                    "max-w-[85%] rounded-2xl px-3 py-2.5 text-sm",
                    isUser
                      ? "bg-white text-zinc-900 rounded-br-sm"
                      : "bg-zinc-800/70 text-zinc-200 rounded-bl-sm"
                  )}
                >
                  <p className="whitespace-pre-wrap leading-relaxed text-xs">{content}</p>

                  {suggestions && suggestions.length > 0 && (
                    <div className="mt-2 space-y-1.5">
                      {suggestions.map((s, i) => (
                        <button
                          key={i}
                          onClick={() => handleApplySuggestion(s)}
                          className="w-full flex items-center gap-2 bg-violet-500/20 hover:bg-violet-500/30 text-violet-300 text-xs px-3 py-2 rounded-lg transition-all text-left"
                        >
                          <Zap size={11} className="flex-shrink-0" />
                          {s.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {isStreaming && (
          <div className="flex justify-start">
            <div className="bg-zinc-800/70 rounded-2xl rounded-bl-sm px-3 py-2.5">
              <div className="flex gap-1">
                {[0, 1, 2].map((i) => (
                  <motion.div
                    key={i}
                    className="w-1.5 h-1.5 rounded-full bg-zinc-500"
                    animate={{ opacity: [0.3, 1, 0.3] }}
                    transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }}
                  />
                ))}
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-3 border-t border-zinc-800/60">
        <div className="flex items-end gap-2 bg-zinc-800 rounded-xl px-3 py-2">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                sendMessage(input);
              }
            }}
            placeholder={activeGoal ? `Ask about "${activeGoal.title}"…` : "Ask your coach…"}
            rows={1}
            className="flex-1 bg-transparent text-white placeholder-zinc-600 text-xs resize-none focus:outline-none min-h-[20px] max-h-24 leading-5"
            style={{ overflow: "hidden" }}
            onInput={(e) => {
              const el = e.currentTarget;
              el.style.height = "auto";
              el.style.height = `${el.scrollHeight}px`;
            }}
          />
          <div className="flex gap-1 flex-shrink-0">
            <button
              onClick={handleMic}
              className="w-7 h-7 rounded-lg text-zinc-500 hover:text-zinc-300 hover:bg-zinc-700 flex items-center justify-center transition-all"
            >
              <Mic size={13} />
            </button>
            <button
              onClick={() => sendMessage(input)}
              disabled={!input.trim() || isStreaming}
              className="w-7 h-7 rounded-lg bg-white disabled:opacity-30 flex items-center justify-center transition-all hover:bg-zinc-100"
            >
              <Send size={12} className="text-zinc-900" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
