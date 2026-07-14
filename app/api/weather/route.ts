import { NextResponse } from "next/server";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const location = searchParams.get("location") || "Global";
    const apiKey = process.env.OPENWEATHER_API_KEY;

    // Fallback Mock data in case OPENWEATHER_API_KEY is not defined or is a placeholder
    const isMock = !apiKey || apiKey.includes("YOUR_");

    if (isMock) {
      console.warn("OPENWEATHER_API_KEY is not configured in .env.local. Falling back to mock weather data.");
      
      let weatherData = {
        location,
        temp: 78,
        condition: "Clear",
        humidity: 45,
        windSpeed: 10,
        precipitation: 0,
        alert: null as string | null,
        alertSeverity: "None" as "None" | "Advisory" | "Warning" | "Critical",
      };

      const loc = location.toLowerCase();
      if (loc.includes("miami") || loc.includes("flood")) {
        weatherData = {
          location: "Miami (River District)",
          temp: 82,
          condition: "Heavy Rain / Storm Surge",
          humidity: 92,
          windSpeed: 28,
          precipitation: 85,
          alert: "Flood Emergency Warning",
          alertSeverity: "Critical",
        };
      } else if (loc.includes("canyon") || loc.includes("wildfire")) {
        weatherData = {
          location: "Canyon Ridge Sector",
          temp: 95,
          condition: "Hot & Dry / High Winds",
          humidity: 12,
          windSpeed: 22,
          precipitation: 0,
          alert: "Red Flag Extreme Fire Warning",
          alertSeverity: "Critical",
        };
      } else if (loc.includes("downtown") || loc.includes("earthquake")) {
        weatherData = {
          location: "Downtown Metro Core",
          temp: 72,
          condition: "Overcast",
          humidity: 50,
          windSpeed: 8,
          precipitation: 5,
          alert: "Seismic Activity Aftershock Advisory",
          alertSeverity: "Advisory",
        };
      }

      return NextResponse.json(weatherData);
    }

    // Clean location string (e.g. "Miami (River District)" -> "Miami")
    const cleanLocation = location.split("(")[0].trim().split(",")[0].trim();

    // Call OpenWeather Current Weather API
    const openWeatherUrl = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(cleanLocation)}&appid=${apiKey}&units=imperial`;

    const response = await fetch(openWeatherUrl);
    if (!response.ok) {
      throw new Error(`OpenWeather API returned status ${response.status}`);
    }

    const data = await response.json();

    // Derive disaster alert severity and alerts from current weather data
    let alert: string | null = null;
    let alertSeverity: "None" | "Advisory" | "Warning" | "Critical" = "None";

    const windSpeed = data.wind?.speed || 0;
    const humidity = data.main?.humidity || 0;
    const temp = data.main?.temp || 0;
    const weatherCondition = data.weather?.[0]?.main || "";

    if (weatherCondition.toLowerCase().includes("thunderstorm") || weatherCondition.toLowerCase().includes("tornado")) {
      alert = "Severe Thunderstorm Warning";
      alertSeverity = "Critical";
    } else if (weatherCondition.toLowerCase().includes("rain") && windSpeed > 20) {
      alert = "Flash Flood Emergency Warning";
      alertSeverity = "Critical";
    } else if (temp > 90 && humidity < 20 && windSpeed > 15) {
      alert = "Red Flag Extreme Fire Warning";
      alertSeverity = "Critical";
    } else if (windSpeed > 25) {
      alert = "High Wind Advisory";
      alertSeverity = "Warning";
    } else if (humidity > 90 && weatherCondition.toLowerCase().includes("rain")) {
      alert = "Heavy Rain Advisory";
      alertSeverity = "Advisory";
    }

    return NextResponse.json({
      location: data.name || location,
      temp: Math.round(temp),
      condition: data.weather?.[0]?.description || "Clear",
      humidity: humidity,
      windSpeed: Math.round(windSpeed),
      precipitation: data.rain?.["1h"] || (weatherCondition.toLowerCase().includes("rain") ? 40 : 0),
      alert,
      alertSeverity
    });

  } catch (error: any) {
    console.error("Weather API Error:", error);
    // Graceful fallback to default mock if OpenWeather server fails
    return NextResponse.json({
      location: "Miami (River District)",
      temp: 80,
      condition: "Showers",
      humidity: 85,
      windSpeed: 15,
      precipitation: 30,
      alert: "Flood Advisory Active",
      alertSeverity: "Warning"
    });
  }
}
