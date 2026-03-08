import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/campaigns/[id] - Get single campaign
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const campaign = await prisma.campaign.findUnique({
      where: { id },
      include: { brand: { select: { id: true, name: true, slug: true } } },
    });

    if (!campaign) {
      return NextResponse.json(
        { error: "Kampagne nicht gefunden" },
        { status: 404 }
      );
    }

    return NextResponse.json({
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
    });
  } catch (error) {
    console.error("Error fetching campaign:", error);
    return NextResponse.json(
      { error: "Fehler beim Laden der Kampagne" },
      { status: 500 }
    );
  }
}

// PUT /api/campaigns/[id] - Update campaign
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { name, status, klaviyoCampaignId, campaignType, customGoal, wizardData } = body;

    const existing = await prisma.campaign.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Kampagne nicht gefunden" },
        { status: 404 }
      );
    }

    const updateData: Record<string, unknown> = {};
    if (name !== undefined) updateData.name = name;
    if (status !== undefined) updateData.status = status;
    if (klaviyoCampaignId !== undefined) updateData.klaviyoCampaignId = klaviyoCampaignId;
    if (campaignType !== undefined) updateData.campaignType = campaignType;
    if (customGoal !== undefined) updateData.customGoal = customGoal;
    if (wizardData !== undefined) updateData.wizardData = JSON.stringify(wizardData);

    const campaign = await prisma.campaign.update({
      where: { id },
      data: updateData,
      include: { brand: { select: { id: true, name: true, slug: true } } },
    });

    return NextResponse.json({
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
    });
  } catch (error) {
    console.error("Error updating campaign:", error);
    return NextResponse.json(
      { error: "Fehler beim Aktualisieren der Kampagne" },
      { status: 500 }
    );
  }
}

// DELETE /api/campaigns/[id] - Delete campaign
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const existing = await prisma.campaign.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Kampagne nicht gefunden" },
        { status: 404 }
      );
    }

    await prisma.campaign.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting campaign:", error);
    return NextResponse.json(
      { error: "Fehler beim Löschen der Kampagne" },
      { status: 500 }
    );
  }
}
