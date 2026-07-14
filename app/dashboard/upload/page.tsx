"use client";

import React, { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { useIncidents } from "@/context/IncidentContext";
import { motion, AnimatePresence } from "framer-motion";
import {
  UploadCloud, FileImage, Loader2, BrainCircuit,
  CheckCircle, AlertTriangle, X, Eye, Clock
} from "lucide-react";

const steps = [
  { id: "upload",   label: "Upload",   icon: UploadCloud },
  { id: "analyze",  label: "Analyze",  icon: BrainCircuit },
  { id: "complete", label: "Complete", icon: CheckCircle },
];

export default function UploadPage() {
  const router = useRouter();
  const { addIncident, incidents } = useIncidents();

  const [file, setFile]           = useState<File | null>(null);
  const [preview, setPreview]     = useState<string | null>(null);
  const [isDrag, setIsDrag]       = useState(false);
  const [step, setStep]           = useState<"idle" | "uploading" | "analyzing" | "done">("idle");
  const [progress, setProgress]   = useState(0);
  const [stepLabel, setStepLabel] = useState("");
  const [error, setError]         = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const recentUploads = incidents.slice(0, 4);

  const handleFile = (f: File) => {
    const valid = ["image/png", "image/jpeg", "image/jpg", "image/webp"];
    if (!valid.includes(f.type)) { setError("Please upload a PNG, JPG or WEBP image."); return; }
    if (f.size > 10 * 1024 * 1024) { setError("File must be under 10 MB."); return; }
    setError(null);
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault(); setIsDrag(false);
    if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
  };

  const handleSubmit = async () => {
    if (!file) return;
    setError(null);

    // ── Step 1: Upload ──────────────────────────────
    setStep("uploading"); setProgress(10);
    setStepLabel("Uploading image to secure storage…");

    const form = new FormData();
    form.append("file", file);

    let uploadData: any;
    try {
      for (let p = 10; p <= 70; p += 12) {
        await new Promise(r => setTimeout(r, 120));
        setProgress(p);
      }
      const uploadRes = await fetch("/api/upload", { method: "POST", body: form });
      const uploadJson = await uploadRes.json();
      if (!uploadRes.ok) throw new Error(uploadJson.error || "Upload failed");
      uploadData = uploadJson;
      setProgress(75);
    } catch (e: any) {
      setError(e.message); setStep("idle"); setProgress(0); return;
    }

    // ── Step 2: Analyze ────────────────────────────
    setStep("analyzing"); setProgress(80);
    setStepLabel("Gemini Vision is analyzing the disaster scene…");

    let analysisData: any;
    try {
      const steps2 = [
        "Classifying disaster type…",
        "Mapping hazard zones…",
        "Estimating resource requirements…",
        "Generating action plan…",
      ];
      let si = 0;
      const ticker = setInterval(() => {
        setStepLabel(steps2[si++ % steps2.length]);
      }, 900);

      const analyzeRes = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageUrl: uploadData.fileUrl, fileName: file.name }),
      });

      clearInterval(ticker);
      setProgress(95);

      if (!analyzeRes.ok) {
        let errMsg = "Analysis failed";
        try {
          const errJson = await analyzeRes.json();
          errMsg = errJson.error || errJson.details || errMsg;
        } catch {
          try { errMsg = await analyzeRes.text(); } catch {}
        }
        throw new Error(errMsg);
      }

      analysisData = await analyzeRes.json();
      console.log("[API Response] /api/analyze:", analysisData);
    } catch (e: any) {
      setError(e.message); setStep("idle"); setProgress(0); return;
    }

    // ── Step 3: Save & redirect ────────────────────
    setProgress(100); setStep("done"); setStepLabel("Analysis complete!");
    await new Promise(r => setTimeout(r, 600));

    const newIncident = addIncident({
      type:     analysisData.disasterType || "Unknown Disaster",
      severity: (["Critical","High","Medium","Low"].includes(analysisData.severity)) ? analysisData.severity : "Medium",
      confidence: analysisData.confidence || 0,
      location: analysisData.locationGuess || "Threat Sector Core",
      status:   "Active",
      summary:  analysisData.summary || "",
      hazards:  analysisData.hazards || [],
      actions:  analysisData.recommendedActions || [],
      resources: [
        { name: "Rescue Teams", quantity: analysisData.estimatedResources?.rescueTeams || 0 },
        { name: "Ambulances",   quantity: analysisData.estimatedResources?.ambulances   || 0 },
        { name: "Fire Trucks",  quantity: analysisData.estimatedResources?.fireTrucks   || 0 },
      ].filter(r => r.quantity > 0),
      affectedInfrastructure: analysisData.affectedInfrastructure || [],
      populationAffected: analysisData.severity === "Critical" ? 2800 : analysisData.severity === "High" ? 1400 : 650,
      imageUrl:     uploadData.fileUrl || preview || "",
      locationGuess: analysisData.locationGuess || "Awaiting GPS",
      roadStatus:   analysisData.roadStatus || "Unknown",
    });

    router.push(`/dashboard/incidents/${newIncident.id}`);
  };

  const currentStep = step === "idle" ? 0 : step === "uploading" ? 0 : step === "analyzing" ? 1 : 2;
  const busy = step === "uploading" || step === "analyzing";

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">AI Vision Scanner</h1>
        <p className="text-sm text-slate-500 mt-0.5">Upload a disaster image — Gemini AI will classify, assess, and generate a response plan.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* ── Main upload panel ──────────────────── */}
        <div className="lg:col-span-2 space-y-4">

          {/* Step indicator */}
          <div className="glass rounded-2xl p-4 flex items-center gap-2">
            {steps.map((s, i) => {
              const Icon = s.icon;
              const done = currentStep > i;
              const active = currentStep === i && step !== "idle";
              return (
                <React.Fragment key={s.id}>
                  <div className="flex items-center gap-2 flex-1">
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center border transition-all ${
                      done   ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-400" :
                      active ? "bg-blue-500/20 border-blue-500/40 text-blue-400" :
                               "bg-white/4 border-white/8 text-slate-600"
                    }`}>
                      {active && !done ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Icon className="w-3.5 h-3.5" />}
                    </div>
                    <span className={`text-xs font-semibold ${done || active ? "text-slate-200" : "text-slate-600"}`}>{s.label}</span>
                  </div>
                  {i < steps.length - 1 && <div className={`flex-1 h-px ${done ? "bg-emerald-500/30" : "bg-white/6"}`} />}
                </React.Fragment>
              );
            })}
          </div>

          {/* Drop zone */}
          <div
            onDragEnter={e => { e.preventDefault(); setIsDrag(true); }}
            onDragOver={e => { e.preventDefault(); setIsDrag(true); }}
            onDragLeave={() => setIsDrag(false)}
            onDrop={handleDrop}
            onClick={() => !file && !busy && fileRef.current?.click()}
            className={`glass rounded-2xl border-2 border-dashed transition-all cursor-pointer overflow-hidden
              ${isDrag ? "border-blue-500/50 bg-blue-500/5" : preview ? "border-white/10" : "border-white/10 hover:border-blue-500/30 hover:bg-blue-500/3"}
              ${busy ? "pointer-events-none opacity-70" : ""}`}
            style={{ minHeight: 260 }}
          >
            <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" className="hidden"
              onChange={e => e.target.files?.[0] && handleFile(e.target.files[0])} />

            {preview ? (
              <div className="relative">
                <img src={preview} alt="Preview" className="w-full max-h-72 object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                {!busy && (
                  <button
                    onClick={e => { e.stopPropagation(); setFile(null); setPreview(null); setStep("idle"); }}
                    className="absolute top-3 right-3 w-7 h-7 rounded-full bg-black/60 border border-white/10 flex items-center justify-center text-slate-300 hover:text-white transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
                <div className="absolute bottom-3 left-4 flex items-center gap-2">
                  <FileImage className="w-3.5 h-3.5 text-white/70" />
                  <span className="text-xs text-white/80 font-medium truncate max-w-48">{file?.name}</span>
                  <span className="text-[10px] text-white/50">{file ? `${(file.size / 1024 / 1024).toFixed(1)} MB` : ""}</span>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center gap-3 py-16 px-6 text-center">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center border transition-all ${isDrag ? "bg-blue-500/20 border-blue-500/40" : "bg-white/4 border-white/8"}`}>
                  <UploadCloud className={`w-7 h-7 ${isDrag ? "text-blue-400" : "text-slate-500"}`} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-300">Drop disaster image here</p>
                  <p className="text-xs text-slate-500 mt-1">or click to browse · PNG, JPG, WEBP · max 10 MB</p>
                </div>
              </div>
            )}
          </div>

          {/* Progress bar */}
          <AnimatePresence>
            {busy && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="glass rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-slate-300">{stepLabel}</p>
                  <span className="text-xs font-bold text-blue-400">{progress}%</span>
                </div>
                <div className="h-1.5 bg-white/6 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-blue-500 to-violet-500"
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.4, ease: "easeOut" }}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Error */}
          <AnimatePresence>
            {error && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="glass rounded-2xl p-4 border border-red-500/25 flex items-start gap-3"
                style={{ background: "rgba(239,68,68,0.06)" }}>
                <AlertTriangle className="w-4 h-4 text-red-400 mt-0.5 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-red-300">Analysis Error</p>
                  <p className="text-xs text-slate-400 mt-0.5 break-words">{error}</p>
                </div>
                <button onClick={() => setError(null)} className="text-slate-500 hover:text-slate-300">
                  <X className="w-4 h-4" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Submit button */}
          <button
            onClick={handleSubmit}
            disabled={!file || busy}
            className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 disabled:bg-white/6 disabled:text-slate-600 disabled:cursor-not-allowed text-white font-semibold py-3.5 rounded-2xl text-sm transition-all"
          >
            {busy ? <><Loader2 className="w-4 h-4 animate-spin" /> {step === "uploading" ? "Uploading…" : "Analyzing…"}</> :
              <><BrainCircuit className="w-4 h-4" /> Analyze with Gemini AI</>}
          </button>
        </div>

        {/* ── Sidebar ────────────────────────────── */}
        <div className="space-y-4">
          <div className="glass rounded-2xl p-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">How it works</h3>
            <ol className="space-y-3">
              {[
                ["Upload", "Drop a JPG, PNG, or WEBP image of the disaster scene."],
                ["Analyze", "Gemini Vision classifies the event and maps hazards."],
                ["Respond", "Get a full incident report, resource plan, and action checklist."],
              ].map(([title, desc], i) => (
                <li key={title} className="flex items-start gap-3">
                  <span className="w-5 h-5 rounded-full bg-blue-500/15 border border-blue-500/25 text-blue-400 text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">{i+1}</span>
                  <div>
                    <p className="text-xs font-semibold text-slate-300">{title}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">{desc}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          {/* Recent uploads */}
          {recentUploads.length > 0 && (
            <div className="glass rounded-2xl p-4">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Recent Incidents</h3>
              <div className="space-y-2">
                {recentUploads.map(inc => (
                  <button
                    key={inc.id}
                    onClick={() => router.push(`/dashboard/incidents/${inc.id}`)}
                    className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-white/5 transition-colors text-left"
                  >
                    {inc.imageUrl ? (
                      <img src={inc.imageUrl} alt="" className="w-9 h-9 rounded-lg object-cover border border-white/8 shrink-0" />
                    ) : (
                      <div className="w-9 h-9 rounded-lg bg-slate-800 border border-white/8 flex items-center justify-center shrink-0">
                        <FileImage className="w-4 h-4 text-slate-600" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-slate-200 truncate">{inc.type}</p>
                      <p className="text-[10px] text-slate-500 flex items-center gap-1 mt-0.5">
                        <Clock className="w-2.5 h-2.5" />{inc.time}
                      </p>
                    </div>
                    <Eye className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
