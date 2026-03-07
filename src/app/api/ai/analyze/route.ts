import { NextRequest, NextResponse } from 'next/server';
import { analyzeCampaignTonality } from '@/lib/ai';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { campaigns, provider } = body;

    if (!campaigns || !Array.isArray(campaigns)) {
      return NextResponse.json(
        { error: 'campaigns array is required in request body' },
        { status: 400 }
      );
    }

    const analysis = await analyzeCampaignTonality(campaigns, provider);
    return NextResponse.json(analysis);
  } catch (error) {
    console.error('Error analyzing campaign tonality:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to analyze campaign tonality' },
      { status: 500 }
    );
  }
}
