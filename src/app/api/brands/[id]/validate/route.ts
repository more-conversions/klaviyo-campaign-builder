import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { validateApiKey } from "@/lib/klaviyo";

// POST /api/brands/[id]/validate - Validate stored API key against Klaviyo
export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const brand = await prisma.brand.findUnique({ where: { id } });
    if (!brand) {
      return NextResponse.json(
        { error: "Brand nicht gefunden" },
        { status: 404 }
      );
    }

    const isValid = await validateApiKey(brand.klaviyoApiKey);
    return NextResponse.json({ valid: isValid });
  } catch (error) {
    console.error("Error validating brand API key:", error);
    return NextResponse.json(
      { error: "Fehler bei der Validierung" },
      { status: 500 }
    );
  }
}
