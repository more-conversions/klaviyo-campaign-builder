import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { maskApiKey } from "@/lib/mask-api-key";

// GET /api/brands/[id] - Get single brand (with full API key for wizard use)
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const brand = await prisma.brand.findUnique({
      where: { id },
      include: { _count: { select: { campaigns: true } } },
    });

    if (!brand) {
      return NextResponse.json(
        { error: "Brand nicht gefunden" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      id: brand.id,
      name: brand.name,
      slug: brand.slug,
      klaviyoApiKey: brand.klaviyoApiKey,
      klaviyoApiKeyMasked: maskApiKey(brand.klaviyoApiKey),
      tonality: brand.tonality,
      targetAudience: brand.targetAudience,
      llmProvider: brand.llmProvider,
      syncedAt: brand.syncedAt?.toISOString() ?? null,
      createdAt: brand.createdAt.toISOString(),
      updatedAt: brand.updatedAt.toISOString(),
      campaignCount: brand._count.campaigns,
    });
  } catch (error) {
    console.error("Error fetching brand:", error);
    return NextResponse.json(
      { error: "Fehler beim Laden der Brand" },
      { status: 500 }
    );
  }
}

// PUT /api/brands/[id] - Update brand
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { name, klaviyoApiKey, tonality, targetAudience, llmProvider, syncedAt } = body;

    const existing = await prisma.brand.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Brand nicht gefunden" },
        { status: 404 }
      );
    }

    // Build update data (only provided fields)
    const updateData: Record<string, unknown> = {};
    if (name !== undefined) {
      updateData.name = name;
      updateData.slug = name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
    }
    if (klaviyoApiKey !== undefined) updateData.klaviyoApiKey = klaviyoApiKey;
    if (tonality !== undefined) updateData.tonality = tonality;
    if (targetAudience !== undefined) updateData.targetAudience = targetAudience;
    if (llmProvider !== undefined) updateData.llmProvider = llmProvider;
    if (syncedAt !== undefined) updateData.syncedAt = syncedAt ? new Date(syncedAt) : null;

    const brand = await prisma.brand.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json({
      id: brand.id,
      name: brand.name,
      slug: brand.slug,
      klaviyoApiKeyMasked: maskApiKey(brand.klaviyoApiKey),
      tonality: brand.tonality,
      targetAudience: brand.targetAudience,
      llmProvider: brand.llmProvider,
      syncedAt: brand.syncedAt?.toISOString() ?? null,
      createdAt: brand.createdAt.toISOString(),
      updatedAt: brand.updatedAt.toISOString(),
    });
  } catch (error) {
    console.error("Error updating brand:", error);
    return NextResponse.json(
      { error: "Fehler beim Aktualisieren der Brand" },
      { status: 500 }
    );
  }
}

// DELETE /api/brands/[id] - Delete brand (cascades campaigns)
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const existing = await prisma.brand.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Brand nicht gefunden" },
        { status: 404 }
      );
    }

    await prisma.brand.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting brand:", error);
    return NextResponse.json(
      { error: "Fehler beim Löschen der Brand" },
      { status: 500 }
    );
  }
}
