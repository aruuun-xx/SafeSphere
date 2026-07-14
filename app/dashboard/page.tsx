"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useIncidents } from "@/context/IncidentContext";
import {
  AlertTriangle, Users, Truck, Clock, UploadCloud,
  ArrowRight, Eye, TrendingUp, Shield, Activity, MapPin
} from "lucide-react";
import {
  AreaChart, Area, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid
} from "recharts";

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  visible: (i = 0) => ({ opacity: 1, y: 0, transition: { delay: i * 0.07, duration: 0.45, ease: "easeOut" as const } }),
};

const severityBadge: Record<string, string> = {
  Critical: "bg-red-500/10 text-red-400 border border-red-500/20",
  High:     "bg-orange-500/10 text-orange-400 border border-orange-500/20",
  Medium:   "bg-amber-500/10 text-amber-400 border border-amber-500/20",
  Low:      "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20",
};

const CHART_DATA = [
  { t: "6h ago", Incidents: 0, Resources: 0 },
  { t: "5h",     Incidents: 0, Resources: 0 },
  { t: "4h",     Incidents: 0, Resources: 0 },
  { t: "3h",     Incidents: 0, Resources: 0 },
  { t: "2h",     Incidents: 0, Resources: 0 },
  { t: "1h",     Incidents: 0, Resources: 0 },
  { t: "Now",    Incidents: 0, Resources: 0 },
];

export default function DashboardPage() {
  const { incidents, currentIncident } = useIncidents();

  const active   = incidents.filter((i) => i.status !== "Resolved");
  const affected = active.reduce((s, i) => s + i.populationAffected, 0);
  const resources= active.reduce((s, i) => s + i.resources.reduce((r, res) => r + res.quantity, 0), 0);
  const latest   = incidents[0] ?? null;

  // Build live chart — inject real count in last bucket
  const chartData = CHART_DATA.map((d, idx) =>
    idx === CHART_DATA.length - 1
      ? { ...d, Incidents: incidents.length, Resources: resources }
      : d
  );

  const kpis = [
    {
      label: "Active Incidents", value: active.length.toString(), icon: AlertTriangle,
      color: "red", sub: active.length > 0 ? `${active.length} requiring attention` : "No active incidents",
    },
    {
      label: "Population at Risk", value: affected > 0 ? affected.toLocaleString() : "—", icon: Users,
      color: "amber", sub: affected > 0 ? "Citizens in affected zones" : "Upload an incident to track",
    },
    {
      label: "Resources Deployed", value: resources > 0 ? resources.toString() : "—", icon: Truck,
      color: "blue", sub: resources > 0 ? "Units across all incidents" : "No resources dispatched",
    },
    {
      label: "Response Grade",
      value: latest ? (latest.severity === "Critical" ? "P1" : latest.severity === "High" ? "P2" : "P3") : "—",
      icon: Shield,
      color: latest?.severity === "Critical" ? "red" : latest?.severity === "High" ? "amber" : "emerald",
      sub: latest ? `${latest.severity} severity active` : "No incident analyzed",
    },
  ];

  const colorMap: Record<string, { icon: string; ring: string; glow: string }> = {
    red:    { icon: "text-red-400",     ring: "bg-red-500/10 border-red-500/20",     glow: "" },
    amber:  { icon: "text-amber-400",   ring: "bg-amber-500/10 border-amber-500/20", glow: "" },
    blue:   { icon: "text-blue-400",    ring: "bg-blue-500/10 border-blue-500/20",   glow: "" },
    emerald:{ icon: "text-emerald-400", ring: "bg-emerald-500/10 border-emerald-500/20", glow: "" },
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">

      {/* Page heading */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Command Overview</h1>
          <p className="text-sm text-slate-500 mt-0.5">Real-time situational awareness dashboard</p>
        </div>
        <Link href="/dashboard/upload">
          <button className="hidden md:flex items-center gap-2 bg-blue-600 hover:bg-blue-500 transition-colors text-white text-sm font-semibold px-4 py-2.5 rounded-xl">
            <UploadCloud className="w-4 h-4" /> Scan Incident
          </button>
        </Link>
      </div>

      {/* Active incident banner */}
      {currentIncident && (
        <motion.div
          initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
          className="glass rounded-2xl border border-red-500/20 p-4 flex flex-col sm:flex-row sm:items-center gap-4"
          style={{ background: "linear-gradient(135deg, rgba(239,68,68,0.07), rgba(5,10,20,0))" }}
        >
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-red-500/15 border border-red-500/25 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-4.5 h-4.5 text-red-400" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-bold text-white">{currentIncident.type}</span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${severityBadge[currentIncident.severity] ?? ""}`}>
                  {currentIncident.severity}
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full status-active font-semibold">ACTIVE</span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5 truncate">
                <MapPin className="w-3 h-3 inline mr-1" />{currentIncident.location}
                {" · "}{currentIncident.confidence}% confidence
              </p>
            </div>
          </div>
          <Link href={`/dashboard/incidents/${currentIncident.id}`}>
            <button className="shrink-0 text-xs font-semibold text-red-400 hover:text-red-300 border border-red-500/25 hover:border-red-400/40 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5">
              View Details <ArrowRight className="w-3 h-3" />
            </button>
          </Link>
        </motion.div>
      )}

      {/* KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((k, i) => {
          const Icon = k.icon;
          const c = colorMap[k.color] ?? colorMap.blue;
          return (
            <motion.div
              key={k.label}
              initial="hidden" animate="visible" variants={fadeUp} custom={i}
              className="glass glass-hover rounded-2xl p-5"
            >
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-semibold text-slate-500">{k.label}</p>
                <div className={`w-8 h-8 rounded-xl border flex items-center justify-center ${c.ring}`}>
                  <Icon className={`w-4 h-4 ${c.icon}`} />
                </div>
              </div>
              <p className="text-2xl font-black text-white">{k.value}</p>
              <p className="text-[11px] text-slate-500 mt-1">{k.sub}</p>
            </motion.div>
          );
        })}
      </div>

      {/* Activity chart + incident list */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">

        {/* Chart */}
        <motion.div
          initial="hidden" animate="visible" variants={fadeUp} custom={4}
          className="glass rounded-2xl p-5 lg:col-span-2"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold text-white">Activity Monitor</h2>
              <p className="text-xs text-slate-500 mt-0.5">Last 6 hours</p>
            </div>
            <TrendingUp className="w-4 h-4 text-blue-400" />
          </div>
          <ResponsiveContainer width="100%" height={160}>
            <AreaChart data={chartData} margin={{ top: 0, right: 0, left: -28, bottom: 0 }}>
              <defs>
                <linearGradient id="gInc" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#3b82f6" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gRes" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#10b981" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="t" tick={{ fill: "#475569", fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#475569", fontSize: 10 }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip
                contentStyle={{ background: "#0f172a", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 10, fontSize: 11, color: "#f1f5f9" }}
                cursor={{ stroke: "rgba(255,255,255,0.08)" }}
              />
              <Area type="monotone" dataKey="Incidents" stroke="#3b82f6" strokeWidth={2} fill="url(#gInc)" dot={false} />
              <Area type="monotone" dataKey="Resources" stroke="#10b981" strokeWidth={2} fill="url(#gRes)" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
          <div className="flex items-center gap-4 mt-3 pt-3 border-t border-white/5">
            <span className="flex items-center gap-1.5 text-[11px] text-slate-500"><span className="w-2 h-2 rounded-full bg-blue-500" />Incidents</span>
            <span className="flex items-center gap-1.5 text-[11px] text-slate-500"><span className="w-2 h-2 rounded-full bg-emerald-500" />Resources</span>
          </div>
        </motion.div>

        {/* Incident table */}
        <motion.div
          initial="hidden" animate="visible" variants={fadeUp} custom={5}
          className="glass rounded-2xl lg:col-span-3 overflow-hidden"
        >
          <div className="flex items-center justify-between p-5 border-b border-white/5">
            <div>
              <h2 className="text-sm font-bold text-white">Incident Log</h2>
              <p className="text-xs text-slate-500 mt-0.5">{incidents.length} total recorded</p>
            </div>
            {incidents.length > 0 && (
              <Link href="/dashboard/analytics">
                <button className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1 transition-colors">
                  Analytics <ArrowRight className="w-3 h-3" />
                </button>
              </Link>
            )}
          </div>

          {incidents.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
              <div className="w-14 h-14 rounded-2xl bg-slate-800/60 border border-white/5 flex items-center justify-center mb-4">
                <Shield className="w-7 h-7 text-slate-600" />
              </div>
              <p className="text-sm font-semibold text-slate-400">No incidents analyzed yet</p>
              <p className="text-xs text-slate-600 mt-1 max-w-xs">
                Upload a disaster image to generate your first AI-powered incident report.
              </p>
              <Link href="/dashboard/upload" className="mt-5">
                <button className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition-colors">
                  <UploadCloud className="w-3.5 h-3.5" /> Upload First Incident
                </button>
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/5">
                    {["Type", "Location", "Severity", "Status", ""].map((h) => (
                      <th key={h} className="text-left px-4 py-3 text-[10px] font-bold text-slate-600 uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {incidents.slice(0, 6).map((inc) => (
                    <tr key={inc.id} className="border-b border-white/4 hover:bg-white/3 transition-colors group">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${inc.status === "Active" ? "bg-red-500 animate-pulse" : inc.status === "Resolved" ? "bg-emerald-500" : "bg-amber-500"}`} />
                          <span className="text-sm font-semibold text-white">{inc.type}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-400 max-w-[120px] truncate">{inc.location}</td>
                      <td className="px-4 py-3">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${severityBadge[inc.severity] ?? ""}`}>
                          {inc.severity}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                          inc.status === "Active" ? "status-active" : inc.status === "Resolved" ? "status-resolved" : "status-investigating"
                        }`}>
                          {inc.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Link href={`/dashboard/incidents/${inc.id}`}>
                          <button className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 text-[11px] text-blue-400 hover:text-blue-300 font-medium">
                            <Eye className="w-3 h-3" /> View
                          </button>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </motion.div>
      </div>

      {/* Quick actions */}
      <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={6}>
        <p className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-3">Quick Actions</p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { href: "/dashboard/upload",    icon: UploadCloud, label: "Scan Image",     color: "blue" },
            { href: "/dashboard/copilot",   icon: Activity,    label: "AI Copilot",     color: "violet" },
            { href: "/dashboard/analytics", icon: TrendingUp,  label: "Analytics",      color: "emerald" },
            { href: "/dashboard/settings",  icon: Shield,      label: "Settings",       color: "slate" },
          ].map(({ href, icon: Icon, label, color }) => (
            <Link key={label} href={href}>
              <div className="glass glass-hover rounded-xl p-4 flex items-center gap-3 cursor-pointer">
                <Icon className={`w-4 h-4 ${color === "blue" ? "text-blue-400" : color === "violet" ? "text-violet-400" : color === "emerald" ? "text-emerald-400" : "text-slate-400"}`} />
                <span className="text-sm font-medium text-slate-300">{label}</span>
              </div>
            </Link>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
