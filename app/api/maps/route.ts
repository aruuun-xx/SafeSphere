import { NextResponse } from "next/server";

// Hash-based deterministic geocoder helper
function geocodeLocation(locName: string) {
  const name = locName.toLowerCase();
  
  if (name.includes("miami")) {
    return { lat: 25.7781, lng: -80.2089 };
  }
  if (name.includes("canyon") || name.includes("california")) {
    return { lat: 34.1012, lng: -118.3245 };
  }
  if (name.includes("san francisco") || name.includes("downtown")) {
    return { lat: 37.7749, lng: -122.4194 };
  }
  
  // Deterministic hash coordinates centering in North America
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  
  const lat = 35.0 + (Math.abs(hash) % 120) / 15.0; // latitude between 35.0 and 43.0
  const lng = -98.0 - (Math.abs(hash >> 8) % 180) / 10.0; // longitude between -98.0 and -116.0
  
  return { lat, lng };
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const locationName = searchParams.get("location") || "Miami River District";

    // Geocode to find center
    const center = geocodeLocation(locationName);

    // Generate surrounding pins relative to the incident center
    const mapPins = [
      {
        id: "incident-core",
        title: `Disaster Epicenter - ${locationName}`,
        lat: center.lat,
        lng: center.lng,
        type: "incident",
        severity: "Critical",
        radius: 1500, // risk radius in meters
      },
      {
        id: "hospital-1",
        title: "Community Emergency Hospital",
        lat: center.lat + 0.008,
        lng: center.lng - 0.006,
        type: "hospital",
        severity: "None",
      },
      {
        id: "shelter-1",
        title: "Primary Public Relief Shelter",
        lat: center.lat - 0.012,
        lng: center.lng + 0.014,
        type: "shelter",
        severity: "None",
      },
      {
        id: "police-1",
        title: "Regional Police Command Node",
        lat: center.lat + 0.005,
        lng: center.lng + 0.007,
        type: "police",
        severity: "None",
      },
      {
        id: "fire-1",
        title: "Municipal Fire Dispatch Hub",
        lat: center.lat - 0.006,
        lng: center.lng - 0.009,
        type: "fire",
        severity: "None",
      }
    ];

    // Generate an evacuation route coordinate path leading out of the zone
    const evacuationRoute = [
      { lat: center.lat, lng: center.lng },
      { lat: center.lat + 0.004, lng: center.lng + 0.006 },
      { lat: center.lat + 0.012, lng: center.lng + 0.015 },
      { lat: center.lat + 0.025, lng: center.lng + 0.030 }, // Escape waypoint
    ];

    return NextResponse.json({
      center,
      pins: mapPins,
      route: evacuationRoute
    });
  } catch (error) {
    console.error("Maps API Error:", error);
    return NextResponse.json({ error: "Maps data fetch failed" }, { status: 500 });
  }
}
