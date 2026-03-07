import { NextRequest, NextResponse } from 'next/server';
import { searchSimilarCampaigns } from '@/lib/pinecone';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { query, brandSlug, topK } = body;

    if (!query) {
      return NextResponse.json(
        { error: 'query is required in request body' },
        { status: 400 }
      );
    }

    if (!brandSlug) {
      return NextResponse.json(
        { error: 'brandSlug is required in request body' },
        { status: 400 }
      );
    }

    const results = await searchSimilarCampaigns(query, brandSlug, topK);
    return NextResponse.json(results);
  } catch (error) {
    console.error('Error searching similar campaigns:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to search similar campaigns' },
      { status: 500 }
    );
  }
}
