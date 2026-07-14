import { NextResponse } from "next/server";
import { join } from "path";
import { writeFile, mkdir } from "fs/promises";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    // 1. File Validation
    // Check type
    const validTypes = ["image/png", "image/jpeg", "image/jpg", "image/webp"];
    if (!validTypes.includes(file.type)) {
      return NextResponse.json(
        { error: "Invalid file type. Supported types: PNG, JPEG, JPG, WEBP." },
        { status: 400 }
      );
    }

    // Check size (10MB)
    const MAX_SIZE = 10 * 1024 * 1024; // 10MB
    if (file.size > MAX_SIZE) {
      return NextResponse.json(
        { error: "File size exceeds the 10MB limit." },
        { status: 400 }
      );
    }

    // 2. Save file temporarily on local disk
    const uploadDir = join(process.cwd(), "public", "uploads");
    
    // Ensure upload directory exists
    await mkdir(uploadDir, { recursive: true });

    // Prepare unique filename
    const buffer = Buffer.from(await file.arrayBuffer());
    const fileExtension = file.name.split(".").pop() || "png";
    const uniqueFileName = `${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}.${fileExtension}`;
    const filePath = join(uploadDir, uniqueFileName);

    // Write file to disk
    await writeFile(filePath, buffer);
    const fileUrl = `/uploads/${uniqueFileName}`;

    return NextResponse.json({
      success: true,
      fileUrl,
      fileName: file.name,
      fileSize: file.size,
    });
  } catch (error) {
    console.error("Upload API Error:", error);
    return NextResponse.json({ error: "File upload processing failed" }, { status: 500 });
  }
}
