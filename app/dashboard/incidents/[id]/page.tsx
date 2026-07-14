"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useIncidents, Incident } from "@/context/IncidentContext";
import {
  ArrowLeft,
  Download,
  AlertTriangle,
  Activity,
  Heart,
  Truck,
  Building,
  CheckSquare,
  Square,
  ShieldAlert,
  Loader2,
  CheckCircle,
  Eye,
  MapPin,
  Map as MapIcon
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import MapComponent from "@/components/ui/map-component";
import { jsPDF } from "jspdf";

// Helper to load image URL and convert it to Base64 (needed for jsPDF embedding)
const getBase64ImageFromUrl = (url: string): Promise<string> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.setAttribute("crossOrigin", "anonymous");
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d");
      ctx?.drawImage(img, 0, 0);
      const dataURL = canvas.toDataURL("image/jpeg");
      resolve(dataURL);
    };
    img.onerror = (error) => {
      reject(error);
    };
    img.src = url;
  });
};

export default function IncidentDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const { getIncidentById, updateIncidentStatus } = useIncidents();
  
  const id = params.id as string;
  const [incident, setIncident] = useState<Incident | null>(null);
  
  const [completedActions, setCompletedActions] = useState<Record<string, boolean>>({});
  const [isDownloading, setIsDownloading] = useState(false);
  const [statusUpdateLoading, setStatusUpdateLoading] = useState(false);

  useEffect(() => {
    const inc = getIncidentById(id);
    if (inc) {
      setIncident(inc);
      const initialActions: Record<string, boolean> = {};
      inc.actions.forEach((act) => {
        initialActions[act] = false;
      });
      setCompletedActions(initialActions);
    }
  }, [id, getIncidentById]);

  if (!incident) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500 mb-4" />
        <p className="text-slate-400 text-sm">Searching telemetry database for incident {id}...</p>
        <Button variant="ghost" onClick={() => router.push("/dashboard")} className="mt-4">
          <ArrowLeft className="w-4 h-4 mr-1.5" />
          Back to Overview
        </Button>
      </div>
    );
  }

  const toggleAction = (act: string) => {
    setCompletedActions((prev) => ({
      ...prev,
      [act]: !prev[act],
    }));
  };

  const handleStatusChange = async (newStatus: Incident["status"]) => {
    setStatusUpdateLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 600));
    updateIncidentStatus(incident.id, newStatus);
    setIncident((prev) => prev ? { ...prev, status: newStatus } : null);
    setStatusUpdateLoading(false);
  };

  // Compile PDF document using jsPDF
  const handleDownload = async () => {
    setIsDownloading(true);
    try {
      const doc = new jsPDF();
      let currentY = 15;

      // 1. Branding Header
      doc.setFillColor(15, 23, 42); // slate-900 Background for Title banner
      doc.rect(0, 0, 210, 38, "F");
      
      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(22);
      doc.text("SAFESPHERE OPERATIONS", 15, 18);
      
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.setTextColor(156, 163, 175);
      doc.text("AI-POWERED EMERGENCY MANAGEMENT PLATFORM", 15, 25);
      
      doc.setFont("helvetica", "bold");
      doc.setTextColor(37, 99, 235); // brand blue color
      doc.text("OFFICIAL DISASTER REPORT", 15, 32);

      // Timestamp at top right
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(156, 163, 175);
      doc.text(`Generated: ${new Date().toLocaleString()}`, 140, 18);
      doc.text(`Incident ID: ${incident.id}`, 140, 24);

      currentY = 48;

      // 2. Incident Image Telemetry
      if (incident.imageUrl) {
        try {
          // Resolve base64 string
          const base64Img = incident.imageUrl.startsWith("data:")
            ? incident.imageUrl
            : await getBase64ImageFromUrl(incident.imageUrl);
            
          // Draw image (centered with w=180, h=85)
          doc.addImage(base64Img, "JPEG", 15, currentY, 180, 85);
          currentY += 92;
        } catch (imgError) {
          console.warn("Failed to embed image in PDF:", imgError);
          // Fallback rect outline
          doc.setDrawColor(226, 232, 240);
          doc.rect(15, currentY, 180, 25);
          doc.setFontSize(9.5);
          doc.setTextColor(100, 116, 139);
          doc.text("[Visual telemetry photo unavailable in print layout]", 60, currentY + 14);
          currentY += 32;
        }
      }

      // 3. Telemetry parameters card
      doc.setFillColor(248, 250, 252);
      doc.rect(15, currentY, 180, 28, "F");
      doc.setDrawColor(226, 232, 240);
      doc.rect(15, currentY, 180, 28);

      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.setTextColor(15, 23, 42);
      
      // Row parameters Column 1
      doc.text("Disaster Type:", 20, currentY + 8);
      doc.setFont("helvetica", "normal");
      doc.text(incident.type, 55, currentY + 8);

      doc.setFont("helvetica", "bold");
      doc.text("Severity Rating:", 20, currentY + 16);
      doc.setFont("helvetica", "normal");
      doc.text(incident.severity, 55, currentY + 16);
      
      doc.setFont("helvetica", "bold");
      doc.text("Road Status:", 20, currentY + 23);
      doc.setFont("helvetica", "normal");
      doc.text(incident.roadStatus || "Clear", 55, currentY + 23);

      // Row parameters Column 2
      doc.setFont("helvetica", "bold");
      doc.text("Epicenter Sector:", 110, currentY + 8);
      doc.setFont("helvetica", "normal");
      doc.text(incident.locationGuess || incident.location, 145, currentY + 8);

      doc.setFont("helvetica", "bold");
      doc.text("Vision Confidence:", 110, currentY + 16);
      doc.setFont("helvetica", "normal");
      doc.text(`${incident.confidence}% Match`, 145, currentY + 16);

      doc.setFont("helvetica", "bold");
      doc.text("Impact Estimate:", 110, currentY + 23);
      doc.setFont("helvetica", "normal");
      doc.text(`${incident.populationAffected.toLocaleString()} citizens`, 145, currentY + 23);

      currentY += 36;

      // 4. Executive Summary
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor(37, 99, 235);
      doc.text("EXECUTIVE TRIAGE SUMMARY", 15, currentY);
      doc.line(15, currentY + 2, 195, currentY + 2);
      currentY += 8;

      doc.setFont("helvetica", "normal");
      doc.setFontSize(9.5);
      doc.setTextColor(51, 65, 85);
      
      const summaryLines = doc.splitTextToSize(incident.summary, 180);
      doc.text(summaryLines, 15, currentY);
      currentY += summaryLines.length * 5 + 4;

      // 5. Hazards & Resources grid
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor(15, 23, 42);
      doc.text("NEURAL THREAT DETECTIONS", 15, currentY);
      doc.text("DISPATCHED LOGISTICS FLEET", 110, currentY);
      doc.line(15, currentY + 2, 95, currentY + 2);
      doc.line(110, currentY + 2, 195, currentY + 2);
      currentY += 8;

      doc.setFont("helvetica", "normal");
      doc.setFontSize(9.5);
      
      // Column A
      let colAY = currentY;
      doc.setFont("helvetica", "bold");
      doc.text("Hazards Identified:", 15, colAY);
      colAY += 5;
      doc.setFont("helvetica", "normal");
      incident.hazards.forEach(h => {
        doc.text(`- ${h}`, 15, colAY);
        colAY += 5;
      });

      colAY += 2;
      doc.setFont("helvetica", "bold");
      doc.text("Infrastructure Damaged:", 15, colAY);
      colAY += 5;
      doc.setFont("helvetica", "normal");
      incident.affectedInfrastructure.forEach(inf => {
        doc.text(`- ${inf}`, 15, colAY);
        colAY += 5;
      });

      // Column B
      let colBY = currentY;
      doc.setFont("helvetica", "bold");
      doc.text("Asset Dispatch Logs:", 110, colBY);
      colBY += 5;
      doc.setFont("helvetica", "normal");
      incident.resources.forEach(r => {
        doc.text(`- x${r.quantity} ${r.name}`, 110, colBY);
        colBY += 5;
      });

      currentY = Math.max(colAY, colBY) + 8;

      // 6. Action checklist
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor(37, 99, 235);
      doc.text("DEPLOYMENT ACTION PROTOCOLS", 15, currentY);
      doc.line(15, currentY + 2, 195, currentY + 2);
      currentY += 8;

      doc.setFont("helvetica", "normal");
      doc.setFontSize(9.5);
      doc.setTextColor(51, 65, 85);
      
      incident.actions.forEach(action => {
        const isDone = completedActions[action] || false;
        doc.rect(15, currentY - 3.5, 4, 4); // box outline
        if (isDone) {
          doc.setFont("helvetica", "bold");
          doc.setTextColor(16, 185, 129); // green
          doc.text("Y", 16.2, currentY - 0.5); // checkmark
          doc.setTextColor(51, 65, 85);
          doc.setFont("helvetica", "normal");
        }
        doc.text(action, 23, currentY);
        currentY += 6;
      });

      doc.save(`SafeSphere-Official-Report-${incident.id}.pdf`);
    } catch (err) {
      console.error("PDF Generation Error:", err);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Top action header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/5 pb-4">
        <Button variant="ghost" onClick={() => router.push("/dashboard")} className="text-slate-400 hover:text-white">
          <ArrowLeft className="w-4 h-4 mr-1.5" />
          Back to Command Center
        </Button>
        <div className="flex gap-3">
          <Button
            onClick={handleDownload}
            disabled={isDownloading}
            className="bg-blue-600 hover:bg-blue-500 text-white font-medium"
          >
            {isDownloading ? (
              <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />
            ) : (
              <Download className="w-4 h-4 mr-1.5" />
            )}
            Generate Official Disaster Report
          </Button>
        </div>
      </div>

      {/* Main Details Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left main: Image preview, AI Summary, and Leaflet Map */}
        <div className="lg:col-span-2 space-y-6">
          {/* Disaster Image Card */}
          <Card className="glass-panel overflow-hidden">
            <div className="relative aspect-video w-full bg-slate-900 border-b border-white/5 flex items-center justify-center">
              {incident.imageUrl ? (
                <img
                  src={incident.imageUrl}
                  alt={incident.type}
                  className="object-contain w-full max-h-[400px]"
                />
              ) : (
                <ShieldAlert className="w-16 h-16 text-slate-700 animate-pulse" />
              )}
            </div>
            <CardContent className="p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <h1 className="text-2.5xl font-extrabold text-white tracking-tight">{incident.type} Report</h1>
                  <Badge
                    variant={
                      incident.severity === "Critical"
                        ? "critical"
                        : incident.severity === "High"
                        ? "destructive"
                        : incident.severity === "Medium"
                        ? "warning"
                        : "secondary"
                    }
                  >
                    {incident.severity}
                  </Badge>
                </div>
                <div className="flex items-center gap-1 bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs px-2.5 py-1 rounded-full font-bold">
                  <Activity className="w-3.5 h-3.5" />
                  {incident.confidence}% Match
                </div>
              </div>
              <p className="text-slate-300 text-sm leading-relaxed">{incident.summary}</p>
            </CardContent>
          </Card>

          {/* Dynamic Map Component */}
          <Card className="glass-panel overflow-hidden">
            <CardHeader className="border-b border-white/5">
              <div className="flex items-center gap-2">
                <MapIcon className="w-5 h-5 text-blue-400" />
                <div>
                  <CardTitle>Tactical GIS Command Map</CardTitle>
                  <CardDescription>Evacuation escape corridors and surrounding public safety assets</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0 h-[380px]">
              <MapComponent locationName={incident.locationGuess || incident.location} />
            </CardContent>
          </Card>

          {/* Interactive Action Protocols checklist */}
          <Card className="glass-panel">
            <CardHeader>
              <CardTitle>AI Action Protocols checklist</CardTitle>
              <CardDescription>Follow designated routines to mitigate further disaster hazards</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {incident.actions.map((act) => {
                const isDone = completedActions[act] || false;
                return (
                  <div
                    key={act}
                    onClick={() => toggleAction(act)}
                    className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-all duration-200 select-none ${
                      isDone
                        ? "bg-emerald-500/5 border-emerald-500/30 text-emerald-400"
                        : "bg-white/2 border-white/5 text-slate-300 hover:bg-white/5 hover:border-white/10"
                    }`}
                  >
                    {isDone ? (
                      <CheckSquare className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                    ) : (
                      <Square className="w-5 h-5 text-slate-500 shrink-0 mt-0.5" />
                    )}
                    <span className="text-xs font-semibold">{act}</span>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </div>

        {/* Right sidebar: status toggles, infrastructure list, resource dispatch */}
        <div className="space-y-6">
          {/* Command Status Toggles */}
          <Card className="glass-panel">
            <CardHeader>
              <CardTitle>Dispatch Controls</CardTitle>
              <CardDescription>Adjust operations tracking state</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                {(["Active", "Investigating", "Resolved"] as Incident["status"][]).map((st) => {
                  const isActive = incident.status === st;
                  return (
                    <Button
                      key={st}
                      onClick={() => handleStatusChange(st)}
                      disabled={statusUpdateLoading}
                      size="sm"
                      variant={isActive ? "default" : "outline"}
                      className={`flex-1 text-[11px] font-semibold py-1.5 ${
                        isActive
                          ? st === "Active"
                            ? "bg-red-600 hover:bg-red-500 text-white border-transparent"
                            : st === "Investigating"
                            ? "bg-amber-600 hover:bg-amber-500 text-white border-transparent"
                            : "bg-emerald-600 hover:bg-emerald-500 text-white border-transparent"
                          : "border-white/10"
                      }`}
                    >
                      {statusUpdateLoading && incident.status !== st && isActive ? (
                        <Loader2 className="w-3 h-3 animate-spin mr-1" />
                      ) : null}
                      {st}
                    </Button>
                  );
                })}
              </div>

              <div className="pt-2 border-t border-white/5 space-y-2 text-xs">
                <div className="flex justify-between text-slate-500 font-medium">
                  <span>Location Coordinate</span>
                  <span className="text-slate-300 font-bold">{incident.location}</span>
                </div>
                <div className="flex justify-between text-slate-500 font-medium">
                  <span>Location Guess</span>
                  <span className="text-slate-300 font-bold truncate max-w-40">{incident.locationGuess || incident.location}</span>
                </div>
                <div className="flex justify-between text-slate-500 font-medium">
                  <span>Road Status</span>
                  <span className={`font-bold ${
                    incident.roadStatus === "Blocked"
                      ? "text-red-400"
                      : incident.roadStatus === "Partially Blocked"
                      ? "text-amber-400"
                      : "text-emerald-400"
                  }`}>{incident.roadStatus || "Clear"}</span>
                </div>
                <div className="flex justify-between text-slate-500 font-medium">
                  <span>Vulnerable Population</span>
                  <span className="text-slate-300 font-bold">{incident.populationAffected.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-slate-500 font-medium">
                  <span>Disaster Logged</span>
                  <span className="text-slate-300 font-bold">{new Date(incident.createdAt).toLocaleTimeString()}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Damaged Infrastructure */}
          <Card className="glass-panel">
            <CardHeader>
              <CardTitle>Neural Infrastructure Scan</CardTitle>
              <CardDescription>Tagged bridges, substations, or assets at risk</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {incident.affectedInfrastructure && incident.affectedInfrastructure.length > 0 ? (
                incident.affectedInfrastructure.map((inf) => (
                  <div
                    key={inf}
                    className="flex items-center gap-3 p-3 rounded-lg bg-white/2 border border-white/5 text-xs text-slate-300 font-medium"
                  >
                    <Building className="w-4 h-4 text-blue-400" />
                    {inf}
                  </div>
                ))
              ) : (
                <div className="text-xs text-slate-500 italic p-2">No critical municipal infrastructure issues identified.</div>
              )}
            </CardContent>
          </Card>

          {/* Assigned resources */}
          <Card className="glass-panel">
            <CardHeader>
              <CardTitle>AI Logistics Dispatches</CardTitle>
              <CardDescription>Targeted asset dispatches for this incident</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {incident.resources && incident.resources.length > 0 ? (
                incident.resources.map((res) => (
                  <div
                    key={res.name}
                    className="flex items-center justify-between p-3 rounded-lg bg-white/2 border border-white/5 text-xs"
                  >
                    <div className="flex items-center gap-3">
                      <Truck className="w-4 h-4 text-emerald-400" />
                      <span className="text-slate-200 font-medium">{res.name}</span>
                    </div>
                    <span className="font-extrabold text-white text-sm bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded">
                      x{res.quantity}
                    </span>
                  </div>
                ))
              ) : (
                <div className="text-xs text-slate-500 italic p-2">No heavy dispatches queued.</div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
