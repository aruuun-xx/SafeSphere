"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Shield, Brain, Zap, Globe, BarChart3, Lock,
  ArrowRight, CheckCircle, Activity, Users, Clock, Star
} from "lucide-react";

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i = 0) => ({
    opacity: 1, y: 0,
    transition: { duration: 0.55, delay: i * 0.08, ease: "easeOut" as const },
  }),
};

const features = [
  {
    icon: Brain, color: "blue",
    title: "Gemini Vision AI",
    desc: "Upload any disaster image. Our AI instantly classifies the event, estimates severity, and maps infrastructure damage.",
  },
  {
    icon: Zap, color: "amber",
    title: "Instant Triage",
    desc: "Get resource dispatch recommendations in seconds — ambulances, fire teams, and rescue squads — tailored to the scene.",
  },
  {
    icon: Globe, color: "emerald",
    title: "Live GIS Mapping",
    desc: "Overlay incident zones, evacuation corridors, and shelter capacity on interactive operational maps.",
  },
  {
    icon: BarChart3, color: "purple",
    title: "Analytics Command",
    desc: "Track incident trends, fleet utilisation and response time benchmarks across all active operations.",
  },
  {
    icon: Shield, color: "red",
    title: "Emergency Protocols",
    desc: "Auto-generated SOPs for every disaster type, from flood evacuation routes to wildfire containment corridors.",
  },
  {
    icon: Lock, color: "slate",
    title: "Secure & Auditable",
    desc: "Every analysis and dispatch decision is logged, timestamped, and exportable as PDF for compliance reporting.",
  },
];

const stats = [
  { value: "2.4s", label: "Avg. Analysis Time" },
  { value: "97%", label: "Classification Accuracy" },
  { value: "50+", label: "Disaster Types Detected" },
  { value: "24/7", label: "Operational Uptime" },
];

const colorMap: Record<string, string> = {
  blue:   "bg-blue-500/10 border-blue-500/20 text-blue-400",
  amber:  "bg-amber-500/10 border-amber-500/20 text-amber-400",
  emerald:"bg-emerald-500/10 border-emerald-500/20 text-emerald-400",
  purple: "bg-purple-500/10 border-purple-500/20 text-purple-400",
  red:    "bg-red-500/10 border-red-500/20 text-red-400",
  slate:  "bg-slate-500/10 border-slate-500/20 text-slate-400",
};

export default function LandingPage() {
  return (
    <div className="relative min-h-screen bg-[#050a14] text-slate-100 overflow-hidden flex flex-col">

      {/* Background blobs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute top-[-15%] left-[-10%] w-[55%] h-[55%] bg-blue-600/8 rounded-full blur-[140px] animate-blob" />
        <div className="absolute bottom-[10%] right-[-8%]  w-[60%] h-[60%] bg-emerald-500/5 rounded-full blur-[160px] animate-blob animation-delay-2000" />
        <div className="absolute top-[50%]  left-[35%]   w-[40%] h-[40%] bg-violet-500/5 rounded-full blur-[120px] animate-blob animation-delay-4000" />
        {/* Grid overlay */}
        <div
          className="absolute inset-0 opacity-[0.025]"
          style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.5) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.5) 1px,transparent 1px)", backgroundSize: "64px 64px" }}
        />
      </div>

      {/* ── Header ────────────────────────────────────── */}
      <header className="relative z-10 w-full max-w-7xl mx-auto px-6 py-5 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center glow-blue">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight text-white">
            Safe<span className="text-blue-400">Sphere</span>
          </span>
        </div>

        <nav className="hidden md:flex items-center gap-8 text-sm text-slate-400 font-medium">
          <a href="#features" className="hover:text-white transition-colors">Features</a>
          <a href="#stats"    className="hover:text-white transition-colors">Performance</a>
        </nav>

        <Link href="/dashboard">
          <button className="hidden md:flex items-center gap-2 bg-blue-600 hover:bg-blue-500 transition-colors text-white text-sm font-semibold px-4 py-2 rounded-lg">
            Launch Dashboard <ArrowRight className="w-4 h-4" />
          </button>
        </Link>
      </header>

      {/* ── Hero ──────────────────────────────────────── */}
      <section className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-6 pt-20 pb-24">
        <motion.div
          initial="hidden" animate="visible" variants={fadeUp} custom={0}
          className="inline-flex items-center gap-2 glass rounded-full px-4 py-1.5 text-xs font-medium text-blue-300 border border-blue-500/20 mb-8"
        >
          <Activity className="w-3.5 h-3.5 text-blue-400 animate-pulse" />
          Powered by Google Gemini Vision AI
        </motion.div>

        <motion.h1
          initial="hidden" animate="visible" variants={fadeUp} custom={1}
          className="text-5xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight leading-tight max-w-4xl"
        >
          Disaster Response,{" "}
          <span className="text-gradient">Reimagined by AI</span>
        </motion.h1>

        <motion.p
          initial="hidden" animate="visible" variants={fadeUp} custom={2}
          className="mt-6 text-lg text-slate-400 max-w-2xl leading-relaxed"
        >
          SafeSphere gives emergency commanders AI-powered incident analysis, real-time resource dispatch, and
          context-aware operational guidance — all from a single command interface.
        </motion.p>

        <motion.div
          initial="hidden" animate="visible" variants={fadeUp} custom={3}
          className="mt-10 flex flex-col sm:flex-row gap-4"
        >
          <Link href="/dashboard">
            <button className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 transition-all text-white font-semibold px-7 py-3.5 rounded-xl text-sm shadow-lg shadow-blue-600/25 hover:shadow-blue-500/35 hover:-translate-y-0.5">
              Launch Dashboard <ArrowRight className="w-4 h-4" />
            </button>
          </Link>
          <Link href="/dashboard/upload">
            <button className="flex items-center gap-2 glass glass-hover border border-white/10 text-slate-200 font-semibold px-7 py-3.5 rounded-xl text-sm">
              Upload Incident Image
            </button>
          </Link>
        </motion.div>

        {/* Trust badges */}
        <motion.div
          initial="hidden" animate="visible" variants={fadeUp} custom={4}
          className="mt-12 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-500"
        >
          {["FEMA Compatible", "SOC 2 Ready", "Zero Data Retention", "Open Source Ready"].map((b) => (
            <span key={b} className="flex items-center gap-1.5">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />{b}
            </span>
          ))}
        </motion.div>
      </section>

      {/* ── Stats ─────────────────────────────────────── */}
      <section id="stats" className="relative z-10 w-full max-w-5xl mx-auto px-6 pb-20">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={i}
              className="glass rounded-2xl p-6 text-center glass-hover"
            >
              <p className="text-3xl font-black text-white">{s.value}</p>
              <p className="text-xs text-slate-500 mt-1 font-medium">{s.label}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── Features ──────────────────────────────────── */}
      <section id="features" className="relative z-10 w-full max-w-7xl mx-auto px-6 pb-28">
        <motion.div
          initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
          className="text-center mb-12"
        >
          <p className="text-xs font-bold tracking-widest uppercase text-blue-400 mb-3">Platform Capabilities</p>
          <h2 className="text-3xl sm:text-4xl font-bold text-white">Everything commanders need</h2>
          <p className="mt-3 text-slate-400 max-w-lg mx-auto text-sm leading-relaxed">
            From first upload to final report, SafeSphere handles every phase of emergency response.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((f, i) => {
            const Icon = f.icon;
            const cls = colorMap[f.color];
            return (
              <motion.div
                key={f.title}
                initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={i * 0.5}
                className="glass glass-hover rounded-2xl p-6"
              >
                <div className={`w-10 h-10 rounded-xl border flex items-center justify-center mb-4 ${cls}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-white mb-2">{f.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{f.desc}</p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* ── CTA Banner ────────────────────────────────── */}
      <section className="relative z-10 w-full max-w-4xl mx-auto px-6 pb-28">
        <motion.div
          initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
          className="glass rounded-3xl p-10 text-center border border-blue-500/15 shadow-2xl"
          style={{ background: "linear-gradient(135deg, rgba(37,99,235,0.08), rgba(16,185,129,0.06))" }}
        >
          <div className="w-14 h-14 rounded-2xl bg-blue-600/15 border border-blue-500/25 flex items-center justify-center mx-auto mb-6">
            <Shield className="w-7 h-7 text-blue-400" />
          </div>
          <h2 className="text-3xl font-extrabold text-white mb-3">Ready to protect your community?</h2>
          <p className="text-slate-400 text-sm max-w-md mx-auto mb-8">
            Upload your first disaster image and let SafeSphere AI generate a complete emergency response plan in under 3 seconds.
          </p>
          <Link href="/dashboard">
            <button className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold px-8 py-3.5 rounded-xl text-sm transition-all hover:-translate-y-0.5 shadow-lg shadow-blue-600/25">
              Start Command Operations <ArrowRight className="w-4 h-4" />
            </button>
          </Link>
        </motion.div>
      </section>

      {/* ── Footer ────────────────────────────────────── */}
      <footer className="relative z-10 border-t border-white/5 py-8 px-6 text-center">
        <div className="flex items-center justify-center gap-2 mb-3">
          <div className="w-6 h-6 rounded-lg bg-blue-600 flex items-center justify-center">
            <Shield className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="font-bold text-sm text-white">Safe<span className="text-blue-400">Sphere</span></span>
        </div>
        <p className="text-xs text-slate-600">© 2025 SafeSphere. AI-Powered Emergency Response Platform.</p>
      </footer>
    </div>
  );
}
