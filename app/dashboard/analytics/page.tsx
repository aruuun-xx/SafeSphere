"use client";

import React from "react";
import { motion } from "framer-motion";
import { useIncidents } from "@/context/IncidentContext";
import { TrendingUp, BarChart3, PieChart, Activity } from "lucide-react";
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip,
  CartesianGrid, BarChart, Bar, Legend, PieChart as RePieChart,
  Pie, Cell
} from "recharts";

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  visible: (i = 0) => ({ opacity: 1, y: 0, transition: { delay: i * 0.07, duration: 0.45, ease: "easeOut" as const } }),
};

const TYPE_COLORS: Record<string, string> = {
  Flood:      "#3b82f6",
  Wildfire:   "#ef4444",
  Earthquake: "#f59e0b",
  Storm:      "#10b981",
  Hurricane:  "#8b5cf6",
  Landslide:  "#f97316",
  Other:      "#64748b",
};

const CHART_MONTHS = ["Jan","Feb","Mar","Apr","May","Jun"];

export default function AnalyticsPage() {
  const { incidents } = useIncidents();

  const active   = incidents.filter(i => i.status !== "Resolved");
  const resolved = incidents.filter(i => i.status === "Resolved");
  const affected = active.reduce((s, i) => s + i.populationAffected, 0);

  // Incident type breakdown
  const typeCounts: Record<string, number> = {};
  incidents.forEach(i => { typeCounts[i.type] = (typeCounts[i.type] || 0) + 1; });
  const breakdown = Object.entries(typeCounts).map(([name, value]) => ({
    name, value, color: TYPE_COLORS[name] || TYPE_COLORS.Other,
  }));
  const hasBreakdown = breakdown.length > 0;

  // Asset allocation
  const assetTotals: Record<string, number> = { "Rescue Teams": 0, "Ambulances": 0, "Fire Trucks": 0 };
  incidents.forEach(i => i.resources.forEach(r => {
    const k = Object.keys(assetTotals).find(k => r.name.toLowerCase().includes(k.toLowerCase().split(" ")[0]));
    if (k) assetTotals[k] += r.quantity;
  }));
  const assetData = Object.entries(assetTotals).map(([name, Dispatched]) => ({
    name, Dispatched, Available: name === "Rescue Teams" ? 30 : name === "Ambulances" ? 20 : 18,
  }));

  // Monthly trend — inject current month total
  const monthlyData = CHART_MONTHS.map((m, idx) =>
    idx === CHART_MONTHS.length - 1
      ? { month: m, Incidents: incidents.length, Resolved: resolved.length }
      : { month: m, Incidents: 0, Resolved: 0 }
  );

  const summaryCards = [
    { label: "Total Incidents",     value: incidents.length,           color: "blue" },
    { label: "Active",              value: active.length,              color: "red"  },
    { label: "Resolved",            value: resolved.length,            color: "emerald" },
    { label: "Population Affected", value: affected.toLocaleString(),  color: "amber" },
  ];

  const colorCls: Record<string, string> = {
    blue:    "text-blue-400 bg-blue-500/10 border-blue-500/20",
    red:     "text-red-400 bg-red-500/10 border-red-500/20",
    emerald: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
    amber:   "text-amber-400 bg-amber-500/10 border-amber-500/20",
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Analytics</h1>
        <p className="text-sm text-slate-500 mt-0.5">Incident trends, resource workloads, and response performance</p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {summaryCards.map((c, i) => (
          <motion.div key={c.label} initial="hidden" animate="visible" variants={fadeUp} custom={i}
            className="glass glass-hover rounded-2xl p-5">
            <p className="text-xs font-semibold text-slate-500 mb-2">{c.label}</p>
            <p className={`text-3xl font-black ${colorCls[c.color].split(" ")[0]}`}>{c.value}</p>
          </motion.div>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">

        {/* Monthly trend */}
        <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={4}
          className="glass rounded-2xl p-5 lg:col-span-3">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold text-white">Monthly Trends</h2>
              <p className="text-xs text-slate-500">Incidents vs. Resolutions</p>
            </div>
            <TrendingUp className="w-4 h-4 text-blue-400" />
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={monthlyData} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
              <defs>
                <linearGradient id="gI" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#3b82f6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gR" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#10b981" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="month" tick={{ fill: "#475569", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#475569", fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip contentStyle={{ background: "#0f172a", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 10, fontSize: 11, color: "#f1f5f9" }} cursor={{ stroke: "rgba(255,255,255,0.06)" }} />
              <Legend wrapperStyle={{ fontSize: 11, color: "#94a3b8" }} />
              <Area type="monotone" dataKey="Incidents" stroke="#3b82f6" strokeWidth={2} fill="url(#gI)" dot={false} />
              <Area type="monotone" dataKey="Resolved"  stroke="#10b981" strokeWidth={2} fill="url(#gR)" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Type breakdown pie */}
        <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={5}
          className="glass rounded-2xl p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold text-white">Incident Types</h2>
              <p className="text-xs text-slate-500">By category</p>
            </div>
            <Activity className="w-4 h-4 text-amber-400" />
          </div>
          {hasBreakdown ? (
            <>
              <ResponsiveContainer width="100%" height={160}>
                <RePieChart>
                  <Pie data={breakdown} cx="50%" cy="50%" innerRadius={45} outerRadius={70}
                    dataKey="value" strokeWidth={2} stroke="rgba(0,0,0,0.3)">
                    {breakdown.map((e, i) => <Cell key={i} fill={e.color} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: "#0f172a", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 10, fontSize: 11, color: "#f1f5f9" }} />
                </RePieChart>
              </ResponsiveContainer>
              <div className="flex flex-wrap gap-x-4 gap-y-1.5 mt-2">
                {breakdown.map(e => (
                  <span key={e.name} className="flex items-center gap-1.5 text-[11px] text-slate-400">
                    <span className="w-2 h-2 rounded-full" style={{ background: e.color }} />
                    {e.name} ({e.value})
                  </span>
                ))}
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center h-40 text-center">
              <Activity className="w-8 h-8 text-slate-700 mb-2" />
              <p className="text-xs text-slate-500">No incidents yet.</p>
              <p className="text-[11px] text-slate-600 mt-1">Upload an image to see breakdown.</p>
            </div>
          )}
        </motion.div>
      </div>

      {/* Asset allocation bar */}
      <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={6}
        className="glass rounded-2xl p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-sm font-bold text-white">Asset Allocation</h2>
            <p className="text-xs text-slate-500">Dispatched vs. Available fleet</p>
          </div>
          <BarChart3 className="w-4 h-4 text-violet-400" />
        </div>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={assetData} margin={{ top: 4, right: 4, left: -24, bottom: 0 }} barGap={4}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
            <XAxis dataKey="name" tick={{ fill: "#475569", fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: "#475569", fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
            <Tooltip contentStyle={{ background: "#0f172a", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 10, fontSize: 11, color: "#f1f5f9" }} cursor={{ fill: "rgba(255,255,255,0.03)" }} />
            <Legend wrapperStyle={{ fontSize: 11, color: "#94a3b8" }} />
            <Bar dataKey="Dispatched" fill="#ef4444" radius={[4,4,0,0]} opacity={0.85} />
            <Bar dataKey="Available"  fill="#3b82f6" radius={[4,4,0,0]} opacity={0.5}  />
          </BarChart>
        </ResponsiveContainer>
      </motion.div>
    </div>
  );
}
