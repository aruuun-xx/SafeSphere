"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

export interface RescueResource {
  name: string;
  quantity: number;
}

export interface Incident {
  id: string;
  type: string;
  severity: "Low" | "Medium" | "High" | "Critical";
  confidence: number;
  location: string;
  status: "Active" | "Investigating" | "Resolved";
  time: string;
  summary: string;
  hazards: string[];
  actions: string[];
  resources: RescueResource[];
  affectedInfrastructure: string[];
  populationAffected: number;
  imageUrl: string;
  createdAt: string;
  locationGuess: string;
  roadStatus: string;
}

interface IncidentContextType {
  incidents: Incident[];
  currentIncident: Incident | null;
  setCurrentIncident: (incident: Incident | null) => void;
  addIncident: (incident: Omit<Incident, "id" | "createdAt" | "time">) => Incident;
  updateIncidentStatus: (id: string, status: Incident["status"]) => void;
  getIncidentById: (id: string) => Incident | undefined;
}

const IncidentContext = createContext<IncidentContextType | undefined>(undefined);

export const IncidentProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [currentIncident, setCurrentIncident] = useState<Incident | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const storedIncidents = localStorage.getItem("safesphere_incidents");
    const storedCurrent = localStorage.getItem("safesphere_current_incident");
    
    if (storedIncidents) {
      try {
        setIncidents(JSON.parse(storedIncidents));
      } catch (e) {
        setIncidents([]);
      }
    } else {
      setIncidents([]);
    }

    if (storedCurrent) {
      try {
        setCurrentIncident(JSON.parse(storedCurrent));
      } catch (e) {
        setCurrentIncident(null);
      }
    }
    
    setIsLoaded(true);
  }, []);

  const addIncident = (newInc: Omit<Incident, "id" | "createdAt" | "time">) => {
    const id = `inc-${Math.floor(100 + Math.random() * 900)}`;
    const createdIncident: Incident = {
      ...newInc,
      id,
      time: "Just now",
      createdAt: new Date().toISOString()
    };

    const updated = [createdIncident, ...incidents];
    setIncidents(updated);
    localStorage.setItem("safesphere_incidents", JSON.stringify(updated));

    // Update current active incident as the single source of truth
    setCurrentIncident(createdIncident);
    localStorage.setItem("safesphere_current_incident", JSON.stringify(createdIncident));

    console.log("[Incident Context] Current active incident updated to:", createdIncident);
    return createdIncident;
  };

  const updateIncidentStatus = (id: string, status: Incident["status"]) => {
    const updated = incidents.map((inc) =>
      inc.id === id ? { ...inc, status, time: "Updated just now" } : inc
    );
    setIncidents(updated);
    localStorage.setItem("safesphere_incidents", JSON.stringify(updated));

    // Keep active incident in sync if it is the one being updated
    if (currentIncident && currentIncident.id === id) {
      const updatedCurrent = { ...currentIncident, status, time: "Updated just now" };
      setCurrentIncident(updatedCurrent);
      localStorage.setItem("safesphere_current_incident", JSON.stringify(updatedCurrent));
    }
  };

  const getIncidentById = (id: string) => {
    return incidents.find((inc) => inc.id === id);
  };

  const handleSetCurrentIncident = (inc: Incident | null) => {
    setCurrentIncident(inc);
    if (inc) {
      localStorage.setItem("safesphere_current_incident", JSON.stringify(inc));
    } else {
      localStorage.removeItem("safesphere_current_incident");
    }
    console.log("[Incident Context] Active current incident changed to:", inc);
  };

  return (
    <IncidentContext.Provider
      value={{
        incidents,
        currentIncident,
        setCurrentIncident: handleSetCurrentIncident,
        addIncident,
        updateIncidentStatus,
        getIncidentById
      }}
    >
      {children}
    </IncidentContext.Provider>
  );
};

export const useIncidents = () => {
  const context = useContext(IncidentContext);
  if (!context) {
    throw new Error("useIncidents must be used within an IncidentProvider");
  }
  return context;
};
