"use client";

import React, { useEffect, useRef, useState } from "react";
import { Loader2, MapPin, Building, Shield, Info } from "lucide-react";

interface MapPinData {
  id: string;
  title: string;
  lat: number;
  lng: number;
  type: string;
  severity: string;
  radius?: number;
}

interface MapComponentProps {
  locationName: string;
}

export default function MapComponent({ locationName }: MapComponentProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);
  const [mapData, setMapData] = useState<{ center: { lat: number; lng: number }; pins: MapPinData[]; route: { lat: number; lng: number }[] } | null>(null);
  const mapInstanceRef = useRef<any>(null);

  // Fetch coordinates and pins from API
  useEffect(() => {
    setLoading(true);
    fetch(`/api/maps?location=${encodeURIComponent(locationName)}`)
      .then((res) => res.json())
      .then((data) => {
        setMapData(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to load map points:", err);
        setLoading(false);
      });
  }, [locationName]);

  // Load Leaflet dynamically on mount
  useEffect(() => {
    if (loading || !mapData || !mapContainerRef.current) return;

    let isMounted = true;
    let mapInstance: any = null;

    const initLeafletMap = () => {
      const L = (window as any).L;
      if (!L) return;

      // Clean up previous map instance if any
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }

      // Initialize map centered at epicenter
      const { center, pins, route } = mapData;
      mapInstance = L.map(mapContainerRef.current).setView([center.lat, center.lng], 14);
      mapInstanceRef.current = mapInstance;

      // Add dark tile layer (using CartoDB Dark Matter tiles to match the premium dark theme!)
      L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
        subdomains: "abcd",
        maxZoom: 20
      }).addTo(mapInstance);

      // Custom marker icon functions depending on asset types
      const createCustomIcon = (type: string) => {
        let color = "#2563eb"; // blue
        if (type === "incident") color = "#ef4444"; // red
        if (type === "hospital") color = "#e11d48"; // rose
        if (type === "shelter") color = "#10b981"; // emerald
        if (type === "fire" || type === "police") color = "#f59e0b"; // amber

        return L.divIcon({
          html: `<div style="background-color: ${color}; width: 14px; height: 14px; border-radius: 50%; border: 2px solid white; box-shadow: 0 0 10px rgba(0,0,0,0.5);"></div>`,
          className: "custom-leaflet-marker",
          iconSize: [14, 14],
          iconAnchor: [7, 7]
        });
      };

      // Plot markers
      pins.forEach((pin) => {
        const marker = L.marker([pin.lat, pin.lng], { icon: createCustomIcon(pin.type) }).addTo(mapInstance);
        
        const popupContent = `
          <div style="color: black; font-family: sans-serif; font-size: 11px; padding: 2px;">
            <strong style="display: block; font-size: 12px; margin-bottom: 2px;">${pin.title}</strong>
            <span style="text-transform: capitalize; color: #475569; font-weight: bold;">Type: ${pin.type}</span>
          </div>
        `;
        marker.bindPopup(popupContent);

        // Draw danger boundary circle for incident epicenter
        if (pin.type === "incident" && pin.radius) {
          L.circle([pin.lat, pin.lng], {
            color: "#ef4444",
            fillColor: "#ef4444",
            fillOpacity: 0.12,
            radius: pin.radius
          }).addTo(mapInstance);
        }
      });

      // Draw Evacuation Route polyline
      const pathCoords = route.map((pt) => [pt.lat, pt.lng]);
      L.polyline(pathCoords, {
        color: "#3b82f6",
        weight: 4,
        opacity: 0.8,
        dashArray: "8, 6" // animated dash effect
      }).addTo(mapInstance);
    };

    // Load Leaflet CSS and JS if not already loaded
    if (!(window as any).L) {
      // Stylesheet
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
      document.head.appendChild(link);

      // Script
      const script = document.createElement("script");
      script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
      script.async = true;
      script.onload = () => {
        if (isMounted) initLeafletMap();
      };
      document.body.appendChild(script);
    } else {
      initLeafletMap();
    }

    return () => {
      isMounted = false;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [loading, mapData]);

  if (loading) {
    return (
      <div className="w-full h-full bg-slate-900/50 backdrop-blur-md border border-white/5 rounded-xl flex items-center justify-center flex-col gap-3 min-h-[300px]">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
        <span className="text-xs text-slate-400 font-medium">Resolving threat zone telemetry...</span>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full rounded-xl overflow-hidden border border-white/10 shadow-2xl min-h-[350px]">
      <div ref={mapContainerRef} className="w-full h-full min-h-[350px] z-0" />
      
      {/* Legend overlays */}
      <div className="absolute bottom-3 left-3 bg-slate-950/80 backdrop-blur-md p-3 border border-white/10 rounded-lg z-10 text-[9px] font-semibold space-y-1.5 max-w-[150px]">
        <span className="text-white block font-bold uppercase tracking-wider text-[8px] mb-1">Telemetry Map Mapnik</span>
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-red-500 border border-white/20 shrink-0" />
          <span className="text-slate-300">Epicenter</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-rose-500 border border-white/20 shrink-0" />
          <span className="text-slate-300">Hospital</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 border border-white/20 shrink-0" />
          <span className="text-slate-300">Shelter</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-amber-500 border border-white/20 shrink-0" />
          <span className="text-slate-300">Fire/Police Station</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-5 h-0.5 border-t-2 border-dashed border-blue-400 shrink-0" />
          <span className="text-slate-300">Evacuation Escape</span>
        </div>
      </div>
    </div>
  );
}
