"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useIncidents } from "@/context/IncidentContext";
import {
  Shield, LayoutDashboard, UploadCloud, MessageSquare,
  BarChart3, Settings, Bell, User, Menu, X, AlertTriangle,
  ChevronRight, Activity
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const navItems = [
  { name: "Overview",       href: "/dashboard",           icon: LayoutDashboard },
  { name: "Upload Incident",href: "/dashboard/upload",     icon: UploadCloud },
  { name: "AI Copilot",     href: "/dashboard/copilot",    icon: MessageSquare },
  { name: "Analytics",      href: "/dashboard/analytics",  icon: BarChart3 },
  { name: "Settings",       href: "/dashboard/settings",   icon: Settings },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { incidents, currentIncident } = useIncidents();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notiOpen, setNotiOpen] = useState(false);

  const alerts = incidents.filter(
    (inc) => inc.status === "Active" && (inc.severity === "Critical" || inc.severity === "High")
  );

  const isActive = (href: string) =>
    href === "/dashboard" ? pathname === href : pathname.startsWith(href);

  return (
    <div className="min-h-screen bg-[#050a14] text-slate-100 flex relative">
      {/* Ambient background */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute top-0 right-[20%] w-[40%] h-[40%] bg-blue-600/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 left-[10%] w-[45%] h-[45%] bg-red-500/4 rounded-full blur-[140px]" />
      </div>

      {/* ── Sidebar ─────────────────────────────────── */}
      {/* Mobile overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-black/60 z-30 md:hidden"
          />
        )}
      </AnimatePresence>

      <aside
        className={`fixed top-0 left-0 h-full w-60 z-40 flex flex-col border-r border-white/5
          bg-[#070d1a]/95 backdrop-blur-xl transition-transform duration-300 ease-in-out
          md:translate-x-0 md:relative md:flex
          ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        {/* Logo */}
        <div className="px-5 py-5 border-b border-white/5 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center glow-blue">
              <Shield className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-base tracking-tight text-white">
              Safe<span className="text-blue-400">Sphere</span>
            </span>
          </Link>
          <button onClick={() => setSidebarOpen(false)} className="md:hidden text-slate-500 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Active incident pill */}
        <AnimatePresence>
          {currentIncident && (
            <motion.div
              initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
              className="mx-3 mt-3"
            >
              <Link href={`/dashboard/incidents/${currentIncident.id}`}>
                <div className="rounded-xl px-3 py-2.5 border border-red-500/20 bg-red-500/8 cursor-pointer hover:bg-red-500/12 transition-colors">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                    <span className="text-[10px] font-bold text-red-400 uppercase tracking-wider">Active Incident</span>
                  </div>
                  <p className="text-xs font-semibold text-slate-200 truncate">{currentIncident.type}</p>
                  <p className="text-[10px] text-slate-500 truncate">{currentIncident.severity} · {currentIncident.location}</p>
                </div>
              </Link>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-0.5">
          <p className="px-2 mb-2 text-[10px] font-bold text-slate-600 tracking-widest uppercase">Navigation</p>
          {navItems.map(({ name, href, icon: Icon }) => {
            const active = isActive(href);
            return (
              <Link key={name} href={href} onClick={() => setSidebarOpen(false)}>
                <div className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150
                  ${active
                    ? "bg-blue-600/12 text-white border border-blue-500/20"
                    : "text-slate-400 hover:text-slate-200 hover:bg-white/5 border border-transparent"}`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${active ? "text-blue-400" : ""}`} />
                  {name}
                  {active && <ChevronRight className="w-3 h-3 ml-auto text-blue-400/60" />}
                </div>
              </Link>
            );
          })}
        </nav>

        {/* Bottom profile */}
        <div className="px-3 py-4 border-t border-white/5">
          <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-white/3 border border-white/5">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center text-xs font-bold text-white shrink-0">
              CJ
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-200 truncate">Cmdr. Jackson</p>
              <p className="text-[10px] text-slate-500 truncate">Emergency Director · Region IV</p>
            </div>
          </div>
        </div>
      </aside>

      {/* ── Main area ────────────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0 relative z-10">

        {/* Topbar */}
        <header className="sticky top-0 z-20 flex items-center justify-between px-5 py-3.5 border-b border-white/5 bg-[#050a14]/80 backdrop-blur-xl">
          {/* Mobile hamburger */}
          <button
            onClick={() => setSidebarOpen(true)}
            className="md:hidden p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Mobile logo */}
          <div className="md:hidden flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center">
              <Shield className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-sm text-white">Safe<span className="text-blue-400">Sphere</span></span>
          </div>

          {/* Desktop page label area */}
          <div className="hidden md:flex items-center gap-3">
            {incidents.length > 0 && (
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <Activity className="w-3.5 h-3.5 text-emerald-400" />
                <span><span className="text-white font-semibold">{incidents.length}</span> incident{incidents.length !== 1 ? "s" : ""} logged</span>
              </div>
            )}
          </div>

          {/* Right: notifications + profile */}
          <div className="flex items-center gap-2">
            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => { setNotiOpen(!notiOpen); }}
                className="relative p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
              >
                <Bell className="w-4.5 h-4.5" />
                {alerts.length > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-red-500 rounded-full animate-ping" />
                )}
              </button>

              <AnimatePresence>
                {notiOpen && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: -8 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: -8 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 mt-2 w-76 glass rounded-2xl border border-white/8 shadow-2xl p-3 z-50"
                  >
                    <div className="flex items-center justify-between mb-2 px-1">
                      <span className="text-xs font-bold text-white">Active Alerts</span>
                      {alerts.length > 0 && (
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-red-500/15 text-red-400 border border-red-500/20">
                          {alerts.length} critical
                        </span>
                      )}
                    </div>
                    <div className="space-y-1 max-h-56 overflow-y-auto">
                      {alerts.length > 0 ? alerts.map((a) => (
                        <Link key={a.id} href={`/dashboard/incidents/${a.id}`} onClick={() => setNotiOpen(false)}>
                          <div className="flex items-start gap-2.5 px-2.5 py-2 rounded-xl hover:bg-white/5 transition-colors">
                            <AlertTriangle className="w-3.5 h-3.5 text-red-400 mt-0.5 shrink-0" />
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-slate-200 truncate">{a.type}</p>
                              <p className="text-[10px] text-slate-500 truncate">{a.location} · {a.severity}</p>
                            </div>
                          </div>
                        </Link>
                      )) : (
                        <p className="text-xs text-slate-500 text-center py-4">No critical alerts.</p>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Profile avatar */}
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center text-xs font-bold text-white cursor-pointer">
              CJ
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 p-5 md:p-7 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
