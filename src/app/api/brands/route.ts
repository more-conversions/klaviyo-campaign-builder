import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { maskApiKey } from "@/lib/mask-api-key";

// GET /api/brands - List all brands (with masked API keys)
export async function GET() {
  try {
    const brands = await prisma.brand.findMany({
      orderBy: { updatedAt: "desc" },
      include: { _count: { select: { campaigns: true } } },
    });

    const masked = brands.map((b) => ({
      id: b.id,
      name: b.name,
      slug: b.slug,
      klaviyoApiKeyMasked: maskApiKey(b.klaviyoApiKey),
      tonality: b.tonality,
      targetAudience: b.targetAudience,
      llmProvider: b.llmProvider,
      syncedAt: b.syncedAt?.toISOString() ?? null,
      createdAt: b.createdAt.toISOString(),
      updatedAt: b.updatedAt.toISOString(),
      campaignCount: b._count.campaigns,
    }));

    return NextResponse.json(masked);
  } catch (error) {
    console.error("Error listing brands:", error);
    return NextResponse.json(
      { error: "Fehler beim Laden der Brands" },
      { status: 500 }
    );
  }
}

// POST /api/brands - Create new brand
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, klaviyoApiKey, tonality, targetAudience, llmProvider } = body;

    if (!name || !klaviyoApiKey) {
      return NextResponse.json(
        { error: "Name und Klaviyo API Key sind erforderlich" },
        { status: 400 }
      );
    }

    // Generate slug
    let slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

    // Ensure unique slug
    const existing = await prisma.brand.findUnique({ where: { slug } });
    if (existing) {
      slug = `${slug}-${Date.now().toString(36)}`;
    }

    const brand = await prisma.brand.create({
      data: {
        name,
        slug,
        klaviyoApiKey,
        tonality: tonality || "",
        targetAudience: targetAudience || "",
        llmProvider: llmProvider || "openai",
      },
    });

    return NextResponse.json(
      {
        id: brand.id,
        name: brand.name,
        slug: brand.slug,
        klaviyoApiKeyMasked: maskApiKey(brand.klaviyoApiKey),
        tonality: brand.tonality,
        targetAudience: brand.targetAudience,
        llmProvider: brand.llmProvider,
        syncedAt: null,
        createdAt: brand.createdAt.toISOString(),
        updatedAt: brand.updatedAt.toISOString(),
        campaignCount: 0,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating brand:", error);
    return NextResponse.json(
      { error: "Fehler beim Erstellen der Brand" },
      { status: 500 }
    );
  }
}
