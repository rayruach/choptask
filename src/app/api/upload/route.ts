import { NextResponse } from "next/server";
import { uploadImage } from "@/lib/cloudinary";
import { getSessionUser } from "@/lib/auth";

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "not_logged_in" }, { status: 401 });

  try {
    const { dataUrl } = await req.json();
    if (!dataUrl || !dataUrl.startsWith("data:")) {
      return NextResponse.json({ error: "Invalid file." }, { status: 400 });
    }
    const url = await uploadImage(dataUrl, "choptask/proof");
    return NextResponse.json({ ok: true, url });
  } catch (err) {
    console.error("Upload error:", err);
    return NextResponse.json({ error: "Upload failed. Try again." }, { status: 500 });
  }
}
