import { NextRequest, NextResponse } from 'next/server';
import { getCampaigns, getCampaignMessages } from '@/lib/klaviyo';
import { ensureIndex, syncCampaignsToPinecone } from '@/lib/pinecone';

// Process items in batches with limited concurrency
async function batchProcess<T, R>(
  items: T[],
  fn: (item: T) => Promise<R>,
  batchSize: number = 5,
  delayMs: number = 200
): Promise<R[]> {
  const results: R[] = [];
  for (let i = 0; i < items.length; i += batchSize) {
    const batch = items.slice(i, i + batchSize);
    const batchResults = await Promise.all(batch.map(fn));
    results.push(...batchResults);
    // Small delay between batches to avoid rate limits
    if (i + batchSize < items.length) {
      await new Promise((r) => setTimeout(r, delayMs));
    }
  }
  return results;
}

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
    const campaigns = await getCampaigns(apiKey);

    // Enrich campaigns with message data (subject line, preview text)
    // Use batched processing (5 at a time) to avoid Klaviyo rate limits
    const enrichedCampaigns = await batchProcess(
      campaigns,
      async (campaign: any) => {
        try {
          const messages = await getCampaignMessages(apiKey, campaign.id);
          const firstMsg = messages?.[0]?.attributes;
          return {
            ...campaign,
            subjectLine: firstMsg?.content?.subject || firstMsg?.label || "",
            previewText: firstMsg?.content?.preview_text || "",
          };
        } catch {
          return campaign;
        }
      },
      5,  // 5 concurrent requests per batch
      300 // 300ms delay between batches
    );

    // Check if Pinecone and OpenAI keys are configured
    if (!process.env.PINECONE_API_KEY || !process.env.OPENAI_API_KEY) {
      // Skip Pinecone sync if keys aren't set, just return campaign count
      return NextResponse.json({
        synced: enrichedCampaigns.length,
        warning: "Pinecone/OpenAI keys not configured - campaigns fetched but not vectorized",
      });
    }

    // Ensure the Pinecone index exists before syncing
    await ensureIndex();

    // Sync enriched campaigns to Pinecone
    const synced = await syncCampaignsToPinecone(enrichedCampaigns, brandSlug);

    return NextResponse.json({ synced });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to sync campaigns';
    console.error('Error syncing campaigns:', message);
    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}
