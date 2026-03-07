import { NextRequest, NextResponse } from 'next/server';
import { getCampaigns, getCampaignMessages } from '@/lib/klaviyo';
import { ensureIndex, syncCampaignsToPinecone } from '@/lib/pinecone';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { apiKey, brandSlug } = body;

    if (!apiKey) {
      return NextResponse.json(
        { error: 'apiKey is required in request body' },
        { status: 400 }
      );
    }

    if (!brandSlug) {
      return NextResponse.json(
        { error: 'brandSlug is required in request body' },
        { status: 400 }
      );
    }

    // Fetch the last 100 campaigns
    const campaigns = await getCampaigns(apiKey, 100);

    // Enrich campaigns with message data (subject line, preview text)
    const enrichedCampaigns = await Promise.all(
      campaigns.map(async (campaign: any) => {
        try {
          const messages = await getCampaignMessages(apiKey, campaign.id);
          return {
            ...campaign,
            messages,
          };
        } catch {
          // If fetching messages fails for a campaign, return it without messages
          return campaign;
        }
      })
    );

    // Ensure the Pinecone index exists before syncing
    await ensureIndex();

    // Sync enriched campaigns to Pinecone
    const synced = await syncCampaignsToPinecone(enrichedCampaigns, brandSlug);

    return NextResponse.json({ synced });
  } catch (error) {
    console.error('Error syncing campaigns:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to sync campaigns' },
      { status: 500 }
    );
  }
}
