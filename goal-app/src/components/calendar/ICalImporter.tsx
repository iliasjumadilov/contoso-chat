"use client";
import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, CheckCircle } from "lucide-react";
import { CalendarEvent } from "@/types";
import { parseICalText } from "@/lib/ical-parser";
import { useAppStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export function ICalImporter() {
  const [isDragging, setIsDragging] = useState(false);
  const [preview, setPreview] = useState<CalendarEvent[] | null>(null);
  const [imported, setImported] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const importEvents = useAppStore((s) => s.importEvents);

  const handleFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const parsed = parseICalText(text);
      setPreview(parsed);
    };
    reader.readAsText(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file?.name.endsWith(".ics")) handleFile(file);
  };

  const handleImport = async () => {
    if (!preview) return;
    const res = await fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(preview),
    });
    const saved = await res.json();
    importEvents(saved);
    setPreview(null);
    setImported(true);
    setTimeout(() => setImported(false), 3000);
  };

  return (
    <div className="px-3 py-3 border-t border-zinc-800/60">
      <p className="text-[10px] text-zinc-600 uppercase tracking-wider mb-2">Import Calendar</p>

      <AnimatePresence mode="wait">
        {imported ? (
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="flex items-center gap-2 text-emerald-400 text-xs py-2"
          >
            <CheckCircle size={14} />
            Calendar imported!
          </motion.div>
        ) : preview ? (
          <motion.div
            key="preview"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="space-y-2"
          >
            <p className="text-xs text-zinc-400">{preview.length} events found</p>
            <div className="flex gap-2">
              <button
                onClick={() => setPreview(null)}
                className="flex-1 text-xs text-zinc-500 bg-zinc-800 hover:bg-zinc-700 py-1.5 rounded-lg transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleImport}
                className="flex-1 text-xs text-white bg-violet-600 hover:bg-violet-500 py-1.5 rounded-lg transition-all"
              >
                Import All
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="dropzone"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileRef.current?.click()}
            className={cn(
              "border border-dashed rounded-xl py-3 px-4 flex items-center gap-2 cursor-pointer transition-all",
              isDragging
                ? "border-violet-500 bg-violet-500/10 text-violet-400"
                : "border-zinc-800 hover:border-zinc-700 text-zinc-600 hover:text-zinc-500"
            )}
          >
            <Upload size={13} />
            <span className="text-xs">Drop .ics file or click to browse</span>
            <input
              ref={fileRef}
              type="file"
              accept=".ics"
              className="hidden"
              onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
