import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const raw = request.nextUrl.searchParams.get("number") ?? "";
  const number = raw.replace(/[\s-]/g, "");
  if (!/^\+675\d{8}$/.test(number)) {
    return NextResponse.json({ available: false, message: "Enter a complete PNG number in +675XXXXXXXX format." }, { status: 400 });
  }
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.from("phone_numbers").select("e164")
      .eq("e164", number).maybeSingle();
    if (error) {
      console.error("Authorised inventory search failed:", error.message);
      return NextResponse.json({ available: false, message: "Search is temporarily unavailable. Please try again shortly." }, { status: 503 });
    }
    return NextResponse.json({ available: Boolean(data), message: data
      ? "This number is listed in our authorised inventory. Eligibility and allocation checks still apply."
      : "No matching number was found in our public inventory." });
  } catch (error) {
    console.error("Number search error:", error);
    return NextResponse.json({ available: false, message: "Search is temporarily unavailable. Please try again shortly." }, { status: 503 });
  }
}
