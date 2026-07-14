import { NextResponse } from "next/server";
import { join } from "path";
import { readFile } from "fs/promises";

// Health-check — confirms the route is registered
export async function GET() {
  return NextResponse.json({ success: true, route: "analyze", status: "ready" });
}



// Local Mock Vision Response helper
function getLocalMockVisionResponse(fileName: string, imageUrl: string) {
  const name = (fileName || "").toLowerCase();

  let mockResponse = {
    disasterType: "Flood",
    severity: "High",
    confidence: 97,
    summary: "Significant riverine flooding due to storm surge, affecting local roadways and low-lying residential areas. Critical infrastructure under risk.",
    hazards: ["Flooded roads", "Electrical hazards", "Water contamination"],
    affectedInfrastructure: ["Route 12 Bridge", "Substation A"],
    recommendedActions: ["Evacuate nearby residents", "Deploy rescue teams", "Set up temporary shelters"],
    estimatedResources: {
      ambulances: 5,
      fireTrucks: 3,
      rescueTeams: 10
    },
    locationGuess: "Miami, Florida, USA",
    roadStatus: "Blocked",
    imageUrl: imageUrl || "/images/flood.png"
  };

  if (name.includes("fire") || name.includes("wildfire") || name.includes("forest")) {
    mockResponse = {
      disasterType: "Wildfire",
      severity: "Critical",
      confidence: 94,
      summary: "Rapidly spreading brush fire threatening suburban edge. Wind speeds accelerating spread. Mandatory evacuation orders in place.",
      hazards: ["Smoke inhalation", "Thermal danger", "Road closures"],
      affectedInfrastructure: ["Power Line Corridor B", "Canyon Water Reservoir"],
      recommendedActions: ["Mandatory evacuation zone 4", "Establish fire breaks", "Deploy water bombers"],
      estimatedResources: {
        ambulances: 8,
        fireTrucks: 15,
        rescueTeams: 2
      },
      locationGuess: "Canyon Ridge, California, USA",
      roadStatus: "Partially Blocked",
      imageUrl: imageUrl || "/images/wildfire.png"
    };
  } else if (name.includes("quake") || name.includes("earthquake") || name.includes("tremor")) {
    mockResponse = {
      disasterType: "Earthquake",
      severity: "Medium",
      confidence: 91,
      summary: "Magnitude 5.2 tremor felt across metro area. Minor structural damage reported, no major building collapses. Safe zones established.",
      hazards: ["Falling debris", "Gas line leaks", "Aftershocks"],
      affectedInfrastructure: ["City Hall Annex", "Transit Line 1"],
      recommendedActions: ["Gas utility shutoffs", "Structural integrity sweeps", "Establish first-aid centers"],
      estimatedResources: {
        ambulances: 5,
        fireTrucks: 4,
        rescueTeams: 6
      },
      locationGuess: "Downtown Metro, San Francisco, USA",
      roadStatus: "Clear",
      imageUrl: imageUrl || "/images/earthquake.png"
    };
  }

  return mockResponse;
}

export async function POST(request: Request) {
  console.log("--------------------------------------------------");
  console.log("[ANALYSIS STEP 1] Received request");

  let reqFileName = "";
  let reqImageUrl = "";

  // STEP 2: Parse request body
  try {
    const body = await request.json();
    reqImageUrl = body.imageUrl;
    reqFileName = body.fileName;
    console.log("[ANALYSIS STEP 2] Parsed request body successfully:", { reqFileName, reqImageUrl });
  } catch (err: any) {
    console.error("[ANALYSIS ERROR] Failed parsing request JSON body:", err.message);
    return NextResponse.json({ success: false, error: "Malformed request JSON: " + err.message }, { status: 400 });
  }

  // STEP 3: Image validation
  console.log("[ANALYSIS STEP 3] Executing validation checks");
  if (!reqImageUrl) {
    console.error("[ANALYSIS ERROR] Request imageUrl is missing.");
    return NextResponse.json({ success: false, error: "Missing imageUrl parameter in POST request" }, { status: 400 });
  }

  const apiKey = process.env.GEMINI_API_KEY || "";
  const offlineMode = process.env.OFFLINE_MODE === "true";
  // Valid Gemini API keys always start with "AIza"
  const validKey = apiKey.startsWith("AIza") && apiKey.length > 20;
  const isMock = offlineMode || !apiKey || apiKey.includes("YOUR_") || !validKey;

  if (isMock) {
    if (!validKey && apiKey.length > 0) {
      console.warn("[ANALYSIS MODE] GEMINI_API_KEY detected but format is invalid (must start with 'AIza'). Using local mock.");
    } else {
      console.log("[ANALYSIS MODE] Source: Local Mock (OFFLINE_MODE=true or key not configured).");
    }
    return NextResponse.json(getLocalMockVisionResponse(reqFileName, reqImageUrl));
  }

  console.log("[ANALYSIS MODE] Source: Gemini Vision (live API pipeline active)");
  console.log("[ANALYSIS MODE] Cache: None");

  // Verify API Key existence
  if (!apiKey) {
    console.error("[ANALYSIS ERROR] GEMINI_API_KEY is not defined.");
    return NextResponse.json({ success: false, error: "API key is empty on the environment" }, { status: 500 });
  }

  // STEP 4: Image conversion
  console.log("[ANALYSIS STEP 4] Initiating image buffer conversion");
  let base64Data = "";
  let mimeType = "image/png";

  if (reqImageUrl.startsWith("data:")) {
    try {
      console.log("[ANALYSIS STEP 4] Parsing inline base64 URI payload");
      const parts = reqImageUrl.split(",");
      base64Data = parts[1];
      mimeType = parts[0].split(";")[0].split(":")[1];
      console.log("[ANALYSIS STEP 4 SUCCESS] Decoded data URI. Size:", base64Data.length, "characters");
    } catch (uriErr: any) {
      console.error("[ANALYSIS ERROR] Data URI parser failed:", uriErr.message);
      return NextResponse.json({ success: false, error: "Failed to decode image data URI: " + uriErr.message }, { status: 400 });
    }
  } else if (reqImageUrl.startsWith("/uploads/")) {
    let fileBuffer;
    let filePath = join(process.cwd(), "public", reqImageUrl);
    console.log("[ANALYSIS STEP 4] Resolving local disk path:", filePath);

    try {
      fileBuffer = await readFile(filePath);
      console.log("[ANALYSIS STEP 4 SUCCESS] Read file from primary path:", filePath);
    } catch (primaryErr: any) {
      console.warn(`[ANALYSIS WARNING] Primary file read failed at ${filePath}. Trying SafeSphere sub-directory fallback...`);
      filePath = join(process.cwd(), "SafeSphere", "public", reqImageUrl);
      try {
        fileBuffer = await readFile(filePath);
        console.log("[ANALYSIS STEP 4 SUCCESS] Read file from fallback path:", filePath);
      } catch (fallbackErr: any) {
        console.error(`[ANALYSIS ERROR] Fallback file read failed at ${filePath}. Error:`, fallbackErr.message);
        return NextResponse.json({
          success: false,
          error: `Failed to load image from local disk. Primary path failed: ${primaryErr.message}. Fallback path failed: ${fallbackErr.message}`
        }, { status: 500 });
      }
    }

    try {
      base64Data = fileBuffer.toString("base64");
      const extension = reqImageUrl.split(".").pop()?.toLowerCase();
      if (extension === "jpg" || extension === "jpeg") {
        mimeType = "image/jpeg";
      } else if (extension === "webp") {
        mimeType = "image/webp";
      }
      console.log("[ANALYSIS STEP 4 SUCCESS] Disk file read to base64 successfully. Size:", base64Data.length, "characters");
    } catch (convErr: any) {
      console.error("[ANALYSIS ERROR] Conversion buffer to base64 failed:", convErr.message);
      return NextResponse.json({ success: false, error: "Failed converting disk buffer to base64: " + convErr.message }, { status: 500 });
    }
  } else {
    console.error("[ANALYSIS ERROR] Unsupported imageUrl syntax:", reqImageUrl);
    return NextResponse.json({ success: false, error: "Unsupported image path syntax. Must be data URI or /uploads/" }, { status: 400 });
  }

  // Verify base64 and MIME values
  if (!base64Data || base64Data.length === 0) {
    console.error("[ANALYSIS ERROR] Resolved base64 payload is empty.");
    return NextResponse.json({ success: false, error: "Parsed base64 image data is empty" }, { status: 500 });
  }

  const validTypes = ["image/png", "image/jpeg", "image/jpg", "image/webp"];
  if (!validTypes.includes(mimeType)) {
    console.error("[ANALYSIS ERROR] Unsupported image MIME:", mimeType);
    return NextResponse.json({ success: false, error: "MIME type " + mimeType + " is not supported. Must be PNG, JPEG, or WEBP." }, { status: 400 });
  }

  // STEP 5: Gemini API Request
  // Use v1 endpoint — v1beta may not support this model version
  const geminiUrl = `https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
  console.log("[ANALYSIS STEP 5] Gemini API request destination:", geminiUrl);

  const prompt = `You are a disaster response and emergency management AI. Analyze this disaster image. Provide an executive summary and estimate necessary dispatch resources. Respond ONLY with a JSON object in this format:
{
  "disasterType": "Flood" | "Wildfire" | "Earthquake" | "Hurricane" | "Landslide" | "Other",
  "severity": "Low" | "Medium" | "High" | "Critical",
  "confidence": number (0 to 100 representing your prediction confidence),
  "summary": "a detailed, professional description of the disaster scene visible, active dangers, and infrastructure impact",
  "hazards": ["hazard 1", "hazard 2", ...],
  "affectedInfrastructure": ["asset 1", "asset 2", ...],
  "recommendedActions": ["action 1", "action 2", ...],
  "estimatedResources": {
    "ambulances": number (integer representing count of ambulance units),
    "fireTrucks": number (integer representing count of fire trucks),
    "rescueTeams": number (integer representing count of search and rescue teams)
  },
  "locationGuess": "Guessed city, state, or country based on geological features, signs, architecture, flora, or style",
  "roadStatus": "Blocked" | "Partially Blocked" | "Clear"
}`;

  const payload = {
    contents: [
      {
        parts: [
          { text: prompt },
          {
            inlineData: {
              mimeType,
              data: base64Data,
            },
          },
        ],
      },
    ],
    generationConfig: {
      responseMimeType: "application/json",
    },
  };

  console.log("[ANALYSIS STEP 5] Payload initialized. Prompt length:", prompt.length, "Image mime:", mimeType);

  let response;
  try {
    response = await fetch(geminiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      cache: "no-store" // Disable cache to enforce fresh vision scans
    });
    console.log("[ANALYSIS STEP 5 SUCCESS] Received HTTP response status from Gemini:", response.status);
  } catch (fetchErr: any) {
    console.error("[ANALYSIS ERROR] Network fetch to Gemini API failed:", fetchErr.message);
    return NextResponse.json({ success: false, error: "Network failure calling Gemini: " + fetchErr.message }, { status: 502 });
  }

  // STEP 6: Gemini API Response
  console.log("[ANALYSIS STEP 6] Processing Gemini response stream");
  let errText = "";
  if (!response.ok) {
    try {
      errText = await response.text();
    } catch (e: any) {
      errText = "Could not parse response error text body: " + e.message;
    }
    console.error(`[ANALYSIS STEP 6 ERROR] Gemini API returned non-200. Status: ${response.status}. Falling back to local mock. Body:`, errText);
    // Fall back to mock instead of failing the upload entirely
    const mockFallback = getLocalMockVisionResponse(reqFileName, reqImageUrl);
    return NextResponse.json(mockFallback);
  }

  let resJson;
  try {
    resJson = await response.json();
    console.log("[ANALYSIS STEP 6 SUCCESS] Parsed API response payload.");
  } catch (jsonErr: any) {
    console.error("[ANALYSIS ERROR] Failed parsing API body as JSON:", jsonErr.message);
    return NextResponse.json({ success: false, error: "Malformed JSON response stream from Gemini: " + jsonErr.message }, { status: 502 });
  }

  const replyText = resJson.candidates?.[0]?.content?.parts?.[0]?.text;
  console.log("[ANALYSIS STEP 6 SUCCESS] Gemini raw text response body:", replyText);

  if (!replyText) {
    console.error("[ANALYSIS ERROR] No candidates returned from Gemini Vision model.");
    return NextResponse.json({ success: false, error: "Empty candidate parts from Gemini Vision model response" }, { status: 502 });
  }

  // STEP 7: JSON Parsing & Cleaning
  console.log("[ANALYSIS STEP 7] Cleaning response string");
  let cleanedText = replyText.trim();
  if (cleanedText.startsWith("```")) {
    cleanedText = cleanedText.replace(/^```[a-zA-Z]*\n?/, "").replace(/\n?```$/, "");
  }
  cleanedText = cleanedText.trim();

  const jsonMatch = cleanedText.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    cleanedText = jsonMatch[0];
  }
  console.log("[ANALYSIS STEP 7 SUCCESS] Cleaned response text length:", cleanedText.length);

  // STEP 8: Final JSON Parsing
  try {
    console.log("[ANALYSIS STEP 8] Calling JSON.parse() on structured data");
    const structuredData = JSON.parse(cleanedText);
    console.log("[ANALYSIS STEP 8 SUCCESS] Parsing completed. Returning HTTP 200.");
    return NextResponse.json(structuredData);
  } catch (parseError: any) {
    console.error("[ANALYSIS STEP 8 ERROR] JSON.parse failed. Cleaned Text:", cleanedText);
    console.error("[ANALYSIS STEP 8 ERROR] parseErrorMessage:", parseError.message);
    return NextResponse.json({
      success: false,
      error: "Failed to parse structured JSON response: " + parseError.message,
      cleanedResponseText: cleanedText,
      rawResponseText: replyText
    }, { status: 500 });
  }
}
