import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/campaigns - List campaigns (optionally filtered by brandId)
export async function GET(request: NextRequest) {
  try {
    const brandId = request.nextUrl.searchParams.get("brandId");

    const campaigns = await prisma.campaign.findMany({
      where: brandId ? { brandId } : undefined,
      orderBy: { updatedAt: "desc" },
      include: { brand: { select: { id: true, name: true, slug: true } } },
    });

    const result = campaigns.map((c) => ({
      id: c.id,
      name: c.name,
      status: c.status,
      klaviyoCampaignId: c.klaviyoCampaignId,
      campaignType: c.campaignType,
      customGoal: c.customGoal,
      wizardData: JSON.parse(c.wizardData),
      brand: c.brand,
      createdAt: c.createdAt.toISOString(),
      updatedAt: c.updatedAt.toISOString(),
    }));

    return NextResponse.json(result);
  } catch (error) {
    console.error("Error listing campaigns:", error);
    return NextResponse.json(
      { error: "Fehler beim Laden der Kampagnen" },
      { status: 500 }
    );
  }
}

// POST /api/campaigns - Save a campaign
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, brandId, campaignType, customGoal, wizardData, klaviyoCampaignId, status } = body;

    if (!name || !brandId) {
      return NextResponse.json(
        { error: "Name und brandId sind erforderlich" },
        { status: 400 }
      );
    }

    // Verify brand exists
    const brand = await prisma.brand.findUnique({ where: { id: brandId } });
    if (!brand) {
      return NextResponse.json(
        { error: "Brand nicht gefunden" },
        { status: 404 }
      );
    }

    const campaign = await prisma.campaign.create({
      data: {
        name,
        brandId,
        campaignType: campaignType || "newsletter",
        customGoal: customGoal || "",
        wizardData: wizardData ? JSON.stringify(wizardData) : "{}",
        klaviyoCampaignId: klaviyoCampaignId || null,
        status: status || "draft",
      },
      include: { brand: { select: { id: true, name: true, slug: true } } },
    });

    return NextResponse.json(
      {
        id: campaign.id,
        name: campaign.name,
        status: campaign.status,
        klaviyoCampaignId: campaign.klaviyoCampaignId,
        campaignType: campaign.campaignType,
        customGoal: campaign.customGoal,
        wizardData: JSON.parse(campaign.wizardData),
        brand: campaign.brand,
        createdAt: campaign.createdAt.toISOString(),
        updatedAt: campaign.updatedAt.toISOString(),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating campaign:", error);
    return NextResponse.json(
      { error: "Fehler beim Speichern der Kampagne" },
      { status: 500 }
    );
  }
}
