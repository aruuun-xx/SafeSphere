"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useIncidents } from "@/context/IncidentContext";
import {
  Send, Brain, User, AlertTriangle, MapPin, Users,
  Paperclip, X, Copy, Check, UploadCloud, RefreshCw,
  Zap, FileText, Shield, Activity
} from "lucide-react";
import Link from "next/link";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  attachment?: { name: string; url: string };
  createdAt: string;
}

const CHIPS = [
  { label: "Evacuation Plan",    text: "Generate a step-by-step citizen evacuation plan for this emergency." },
  { label: "Resource Estimate",  text: "Estimate the emergency vehicles and crews needed to respond." },
  { label: "Medical Supplies",   text: "What medical supplies and staging locations are recommended?" },
  { label: "Incident Report",    text: "Draft an official incident report for command review." },
  { label: "Weather Impact",     text: "Analyze how current weather conditions affect this disaster." },
  { label: "Road Safety",        text: "What are the road closures and safe evacuation corridors?" },
];

/** Render markdown-lite text with bold and line breaks */
function renderText(content: string) {
  return content.split("\n").map((line, i) => {
    const parts = line.split(/\*\*(.*?)\*\*/g);
    return (
      <React.Fragment key={i}>
        {parts.map((p, j) =>
          j % 2 === 1 ? <strong key={j} className="font-semibold text-white">{p}</strong> : <span key={j}>{p}</span>
        )}
        {i < content.split("\n").length - 1 && <br />}
      </React.Fragment>
    );
  });
}

export default function CopilotPage() {
  const { incidents } = useIncidents();
  const latestIncident = incidents[0] ?? null;

  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput]       = useState("");
  const [typing, setTyping]     = useState(false);
  const [typingLabel, setTypingLabel] = useState("Thinking…");
  const [copied, setCopied]     = useState<string | null>(null);
  const [attachment, setAttachment] = useState<{ name: string; url: string } | null>(null);
  const attachRef  = useRef<HTMLInputElement>(null);
  const bottomRef  = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Seed briefing when incident changes
  useEffect(() => {
    if (!latestIncident) { setMessages([]); return; }
    setMessages([{
      id: "briefing",
      role: "assistant",
      content: `🚨 **INCIDENT ANALYSIS COMPLETE**

**Disaster Type:** ${latestIncident.type}
**Severity:** ${latestIncident.severity}
**Confidence:** ${latestIncident.confidence}% match
**Location:** ${latestIncident.locationGuess || latestIncident.location}
**Population at Risk:** ${latestIncident.populationAffected.toLocaleString()} citizens
**Road Status:** ${latestIncident.roadStatus || "Unknown"}

**Summary:** ${latestIncident.summary}

You can ask me to generate evacuation plans, recommend resources, draft official reports, analyze weather impact, or anything else related to this incident.`,
      createdAt: new Date().toISOString(),
    }]);
  }, [latestIncident?.id]);

  // Auto-scroll
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing]);

  // Typing label rotation
  useEffect(() => {
    if (!typing) return;
    const labels = ["Analyzing incident data…", "Formulating response plan…", "Thinking…", "Consulting SOPs…"];
    let i = 0;
    const t = setInterval(() => { i = (i + 1) % labels.length; setTypingLabel(labels[i]); }, 900);
    return () => clearInterval(t);
  }, [typing]);

  // Auto-resize textarea
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 140) + "px";
  }, [input]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed && !attachment) return;

    const userMsg: Message = {
      id:   `u-${Date.now()}`,
      role: "user",
      content: trimmed,
      attachment: attachment ?? undefined,
      createdAt: new Date().toISOString(),
    };

    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setAttachment(null);
    setTyping(true);

    try {
      const history = [...messages, userMsg].map(m => ({
        role:       m.role,
        content:    m.content,
        attachment: m.attachment,
      }));

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history, incident: latestIncident }),
      });

      let replyContent = "Sorry, I couldn't connect to the response system. Please check your API key configuration.";
      if (res.ok) {
        const data = await res.json();
        if (data.content) replyContent = data.content;
        else if (data.error) replyContent = `⚠️ Error: ${data.error}`;
      } else {
        try {
          const errData = await res.json();
          replyContent = `⚠️ ${errData.error || "Request failed with status " + res.status}`;
        } catch {}
      }

      setMessages(prev => [...prev, {
        id:   `a-${Date.now()}`,
        role: "assistant",
        content: replyContent,
        createdAt: new Date().toISOString(),
      }]);
    } catch (e: any) {
      setMessages(prev => [...prev, {
        id:   `e-${Date.now()}`,
        role: "assistant",
        content: `⚠️ Network error: ${e.message}`,
        createdAt: new Date().toISOString(),
      }]);
    } finally {
      setTyping(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(input); }
  };

  const copyMsg = (content: string, id: string) => {
    navigator.clipboard.writeText(content);
    setCopied(id);
    setTimeout(() => setCopied(null), 1800);
  };

  const regen = () => {
    const last = [...messages].reverse().find(m => m.role === "user");
    if (last) sendMessage(last.content);
  };

  return (
    <div className="max-w-6xl mx-auto h-[calc(100vh-7rem)] flex gap-5">

      {/* ── Left: Context Panel ─────────────────────── */}
      <aside className="hidden lg:flex flex-col w-72 shrink-0 space-y-4">
        {/* Incident card */}
        <div className={`glass rounded-2xl p-4 flex-none ${latestIncident ? "border border-red-500/15" : ""}`}
          style={latestIncident ? { background: "linear-gradient(135deg,rgba(239,68,68,0.06),transparent)" } : {}}>
          <div className="flex items-center gap-2 mb-3">
            <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${latestIncident ? "bg-red-500/15 border border-red-500/20" : "bg-white/4 border border-white/8"}`}>
              <AlertTriangle className={`w-3.5 h-3.5 ${latestIncident ? "text-red-400" : "text-slate-600"}`} />
            </div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Active Incident</span>
          </div>

          {latestIncident ? (
            <div className="space-y-2.5">
              <div>
                <p className="text-sm font-bold text-white">{latestIncident.type}</p>
                <p className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-1">
                  <MapPin className="w-2.5 h-2.5" />{latestIncident.location}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { label: "Severity",    val: latestIncident.severity },
                  { label: "Confidence",  val: `${latestIncident.confidence}%` },
                  { label: "Population",  val: latestIncident.populationAffected.toLocaleString() },
                  { label: "Roads",       val: latestIncident.roadStatus || "Unknown" },
                ].map(({ label, val }) => (
                  <div key={label} className="bg-white/4 rounded-xl px-2.5 py-2">
                    <p className="text-[9px] text-slate-600 font-bold uppercase tracking-wider">{label}</p>
                    <p className="text-[11px] font-bold text-slate-200 mt-0.5 truncate">{val}</p>
                  </div>
                ))}
              </div>
              {latestIncident.hazards.length > 0 && (
                <div>
                  <p className="text-[9px] text-slate-600 font-bold uppercase tracking-wider mb-1.5">Hazards</p>
                  <div className="flex flex-wrap gap-1">
                    {latestIncident.hazards.slice(0, 4).map(h => (
                      <span key={h} className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400">{h}</span>
                    ))}
                  </div>
                </div>
              )}
              <Link href={`/dashboard/incidents/${latestIncident.id}`}>
                <button className="w-full text-[11px] font-semibold text-blue-400 hover:text-blue-300 border border-blue-500/20 hover:border-blue-400/30 py-1.5 rounded-lg transition-colors">
                  View Full Report
                </button>
              </Link>
            </div>
          ) : (
            <div className="text-center py-4">
              <p className="text-xs text-slate-500">No incident loaded.</p>
              <Link href="/dashboard/upload">
                <button className="mt-3 text-xs font-semibold text-blue-400 hover:text-blue-300 flex items-center gap-1 mx-auto">
                  <UploadCloud className="w-3 h-3" /> Upload Image
                </button>
              </Link>
            </div>
          )}
        </div>

        {/* Quick prompts */}
        <div className="glass rounded-2xl p-4 flex-none">
          <p className="text-[10px] font-bold text-slate-600 uppercase tracking-wider mb-3">Quick Prompts</p>
          <div className="space-y-1.5">
            {CHIPS.map(c => (
              <button key={c.label} onClick={() => sendMessage(c.text)} disabled={typing}
                className="w-full text-left px-3 py-2 rounded-xl text-xs text-slate-400 hover:text-slate-200 hover:bg-white/6 border border-transparent hover:border-white/8 transition-all disabled:opacity-40">
                <Zap className="w-3 h-3 inline mr-1.5 text-blue-400" />{c.label}
              </button>
            ))}
          </div>
        </div>
      </aside>

      {/* ── Right: Chat panel ───────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0 glass rounded-2xl overflow-hidden">

        {/* Chat header */}
        <div className="px-5 py-4 border-b border-white/6 flex items-center gap-3 shrink-0">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center">
            <Brain className="w-4 h-4 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-white">SafeSphere AI Copilot</p>
            <p className="text-[11px] text-slate-500">Emergency Operations Assistant</p>
          </div>
          {latestIncident && (
            <div className="flex items-center gap-1.5 text-[10px] font-semibold text-red-400 bg-red-500/10 border border-red-500/20 px-2.5 py-1 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
              {latestIncident.type} Active
            </div>
          )}
          {messages.length > 1 && (
            <button onClick={regen} disabled={typing}
              className="p-2 rounded-lg text-slate-500 hover:text-slate-300 hover:bg-white/5 transition-colors disabled:opacity-40">
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Messages area */}
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
          {messages.length === 0 && !latestIncident && (
            <div className="flex flex-col items-center justify-center h-full text-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
                <Brain className="w-8 h-8 text-blue-400" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-300">No incident context loaded</p>
                <p className="text-xs text-slate-500 mt-1.5 max-w-xs leading-relaxed">
                  Upload a disaster image first to give the AI Copilot full incident context.
                </p>
              </div>
              <Link href="/dashboard/upload">
                <button className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition-colors">
                  <UploadCloud className="w-3.5 h-3.5" /> Upload Incident Image
                </button>
              </Link>
            </div>
          )}

          <AnimatePresence initial={false}>
            {messages.map(msg => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, ease: "easeOut" }}
                className={`flex gap-3 group ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}
              >
                {/* Avatar */}
                <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                  msg.role === "assistant"
                    ? "bg-gradient-to-br from-blue-500 to-violet-600"
                    : "bg-slate-700 border border-white/10"
                }`}>
                  {msg.role === "assistant"
                    ? <Brain className="w-3.5 h-3.5 text-white" />
                    : <User  className="w-3.5 h-3.5 text-slate-300" />}
                </div>

                {/* Bubble */}
                <div className={`flex flex-col gap-1.5 max-w-[80%] ${msg.role === "user" ? "items-end" : "items-start"}`}>
                  {msg.attachment && (
                    <img src={msg.attachment.url} alt={msg.attachment.name}
                      className="w-40 h-28 object-cover rounded-xl border border-white/10 mb-1" />
                  )}
                  <div className={`rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    msg.role === "user"
                      ? "bg-blue-600/90 text-white rounded-tr-sm"
                      : "bg-white/5 border border-white/8 text-slate-300 rounded-tl-sm"
                  }`}>
                    {renderText(msg.content)}
                  </div>
                  <div className={`flex items-center gap-2 ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}>
                    <span className="text-[10px] text-slate-600">
                      {new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </span>
                    <button
                      onClick={() => copyMsg(msg.content, msg.id)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded text-slate-600 hover:text-slate-400"
                    >
                      {copied === msg.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Typing indicator */}
          <AnimatePresence>
            {typing && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="flex gap-3 items-start">
                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center shrink-0">
                  <Brain className="w-3.5 h-3.5 text-white" />
                </div>
                <div className="bg-white/5 border border-white/8 rounded-2xl rounded-tl-sm px-4 py-3 flex items-center gap-3">
                  <span className="flex gap-1">
                    <span className="typing-dot" /><span className="typing-dot" /><span className="typing-dot" />
                  </span>
                  <span className="text-xs text-slate-500">{typingLabel}</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div ref={bottomRef} />
        </div>

        {/* Attachment preview bar */}
        <AnimatePresence>
          {attachment && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
              className="px-5 py-2 border-t border-white/6 flex items-center gap-3 bg-white/2">
              <img src={attachment.url} alt="" className="w-10 h-10 rounded-lg object-cover border border-white/10" />
              <p className="text-xs text-slate-400 flex-1 truncate">{attachment.name}</p>
              <button onClick={() => setAttachment(null)} className="text-slate-500 hover:text-slate-300">
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Input area */}
        <div className="px-5 py-4 border-t border-white/6 shrink-0">
          {/* Mobile quick chips */}
          <div className="lg:hidden flex gap-2 mb-3 overflow-x-auto pb-1">
            {CHIPS.slice(0, 4).map(c => (
              <button key={c.label} onClick={() => sendMessage(c.text)} disabled={typing}
                className="shrink-0 text-[11px] font-medium text-slate-400 border border-white/8 hover:border-blue-500/30 hover:text-blue-400 px-3 py-1.5 rounded-full whitespace-nowrap transition-colors disabled:opacity-40">
                {c.label}
              </button>
            ))}
          </div>

          <div className="flex items-end gap-3">
            <input ref={attachRef} type="file" accept="image/*" className="hidden"
              onChange={e => {
                const f = e.target.files?.[0]; if (!f) return;
                const reader = new FileReader();
                reader.onloadend = () => setAttachment({ name: f.name, url: reader.result as string });
                reader.readAsDataURL(f);
              }}
            />
            <button onClick={() => attachRef.current?.click()} disabled={typing}
              className="p-2.5 rounded-xl text-slate-500 hover:text-slate-300 hover:bg-white/5 border border-white/6 transition-colors shrink-0 disabled:opacity-40">
              <Paperclip className="w-4 h-4" />
            </button>

            <div className="flex-1 relative">
              <textarea
                ref={textareaRef}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={latestIncident ? `Ask about the ${latestIncident.type} incident…` : "Ask the AI Copilot anything…"}
                disabled={typing}
                rows={1}
                className="w-full glass-input rounded-xl px-4 py-3 pr-12 text-sm text-slate-200 placeholder-slate-600 resize-none disabled:opacity-50 bg-white/4 border border-white/8 focus:border-blue-500/50 focus:outline-none transition-colors"
                style={{ maxHeight: 140 }}
              />
            </div>

            <button
              onClick={() => sendMessage(input)}
              disabled={typing || (!input.trim() && !attachment)}
              className="p-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:bg-white/5 disabled:text-slate-600 text-white transition-all shrink-0 disabled:cursor-not-allowed"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
          <p className="text-[10px] text-slate-700 mt-2 text-center">Enter to send · Shift+Enter for new line · Ctrl+R to regenerate</p>
        </div>
      </div>
    </div>
  );
}
