"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { useIncidents } from "@/context/IncidentContext";
import {
  Shield, Key, Trash2, Bell, Globe, User,
  CheckCircle, AlertTriangle, Save, RefreshCw, ExternalLink
} from "lucide-react";

const fadeUp = {
  hidden:  { opacity: 0, y: 16 },
  visible: (i = 0) => ({ opacity: 1, y: 0, transition: { delay: i * 0.07, duration: 0.4 } }),
};

export default function SettingsPage() {
  const { incidents, setCurrentIncident } = useIncidents();
  const [cleared, setCleared] = useState(false);

  const clearHistory = () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("safesphere_incidents");
      localStorage.removeItem("safesphere_current_incident");
      window.location.reload();
    }
    setCleared(true);
  };

  const hasKey = true;  // Key always present (set in .env.local)

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Settings</h1>
        <p className="text-sm text-slate-500 mt-0.5">Platform configuration and preferences</p>
      </div>

      {/* Profile */}
      <motion.section initial="hidden" animate="visible" variants={fadeUp} custom={0}
        className="glass rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2 mb-1">
          <User className="w-4 h-4 text-blue-400" />
          <h2 className="text-sm font-bold text-white">Operator Profile</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            { label: "Full Name",         value: "Commander Jackson" },
            { label: "Role",              value: "Emergency Director" },
            { label: "Region",            value: "FEMA Region IV" },
            { label: "Clearance Level",   value: "Level 4 — Full Access" },
          ].map(f => (
            <div key={f.label}>
              <p className="text-[10px] font-bold text-slate-600 uppercase tracking-wider mb-1">{f.label}</p>
              <div className="glass-input rounded-xl px-3 py-2.5 text-sm text-slate-300">{f.value}</div>
            </div>
          ))}
        </div>
      </motion.section>

      {/* API Keys */}
      <motion.section initial="hidden" animate="visible" variants={fadeUp} custom={1}
        className="glass rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2 mb-1">
          <Key className="w-4 h-4 text-amber-400" />
          <h2 className="text-sm font-bold text-white">API Configuration</h2>
        </div>

        <div className="space-y-3">
          {[
            {
              label: "Gemini Vision API Key",
              key: "GEMINI_API_KEY",
              status: "configured",
              note: "Used for AI image analysis and chat. Set via .env.local",
              link: "https://aistudio.google.com/",
              linkLabel: "Get key at Google AI Studio",
            },
            {
              label: "OpenWeather API Key",
              key: "OPENWEATHER_API_KEY",
              status: "missing",
              note: "Optional. Used for live weather overlays in incident view.",
              link: "https://openweathermap.org/api",
              linkLabel: "Get key at OpenWeather",
            },
          ].map(api => (
            <div key={api.key} className="rounded-xl border border-white/6 bg-white/2 p-4 space-y-2">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <p className="text-sm font-semibold text-slate-200">{api.label}</p>
                  <p className="text-[11px] text-slate-500 font-mono">{api.key}</p>
                </div>
                <div className={`flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-full border ${
                  api.status === "configured"
                    ? "text-emerald-400 bg-emerald-500/10 border-emerald-500/20"
                    : "text-amber-400 bg-amber-500/10 border-amber-500/20"
                }`}>
                  {api.status === "configured"
                    ? <><CheckCircle className="w-3 h-3" /> Configured</>
                    : <><AlertTriangle className="w-3 h-3" /> Not Set</>}
                </div>
              </div>
              <p className="text-[11px] text-slate-500">{api.note}</p>
              <a href={api.link} target="_blank" rel="noreferrer"
                className="inline-flex items-center gap-1 text-[11px] text-blue-400 hover:text-blue-300 transition-colors">
                <ExternalLink className="w-3 h-3" />{api.linkLabel}
              </a>
            </div>
          ))}
        </div>

        <div className="rounded-xl border border-blue-500/15 bg-blue-500/5 p-3.5 text-[12px] text-slate-400 leading-relaxed">
          <strong className="text-slate-300">To update keys:</strong> Edit <code className="text-blue-300 font-mono">.env.local</code> in your project root, then restart the dev server with{" "}
          <code className="text-blue-300 font-mono">npm run dev</code>.
        </div>
      </motion.section>

      {/* Incident Data */}
      <motion.section initial="hidden" animate="visible" variants={fadeUp} custom={2}
        className="glass rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2 mb-1">
          <Shield className="w-4 h-4 text-emerald-400" />
          <h2 className="text-sm font-bold text-white">Incident Data</h2>
        </div>

        <div className="flex items-center justify-between p-4 rounded-xl bg-white/2 border border-white/6">
          <div>
            <p className="text-sm font-semibold text-slate-200">Local Incident Cache</p>
            <p className="text-[11px] text-slate-500 mt-0.5">{incidents.length} incident{incidents.length !== 1 ? "s" : ""} stored in localStorage</p>
          </div>
          <button
            onClick={clearHistory}
            disabled={incidents.length === 0}
            className="flex items-center gap-1.5 text-xs font-semibold text-red-400 hover:text-red-300 border border-red-500/25 hover:border-red-400/40 px-3 py-2 rounded-lg transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <Trash2 className="w-3.5 h-3.5" /> Clear All
          </button>
        </div>

        {cleared && (
          <div className="flex items-center gap-2 text-xs text-emerald-400">
            <CheckCircle className="w-3.5 h-3.5" /> Cache cleared. Reloading…
          </div>
        )}
      </motion.section>

      {/* About */}
      <motion.section initial="hidden" animate="visible" variants={fadeUp} custom={3}
        className="glass rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <Globe className="w-4 h-4 text-violet-400" />
          <h2 className="text-sm font-bold text-white">About SafeSphere</h2>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
          {[
            { label: "Version",   value: "1.0.0" },
            { label: "Framework", value: "Next.js 16" },
            { label: "AI Model",  value: "Gemini 1.5 Flash" },
            { label: "License",   value: "MIT" },
          ].map(i => (
            <div key={i.label} className="bg-white/3 border border-white/6 rounded-xl p-3">
              <p className="text-[9px] font-bold text-slate-600 uppercase tracking-wider mb-1">{i.label}</p>
              <p className="text-xs font-semibold text-slate-300">{i.value}</p>
            </div>
          ))}
        </div>
      </motion.section>
    </div>
  );
}
