import { NextRequest, NextResponse } from 'next/server';
import { getCampaigns } from '@/lib/klaviyo';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const apiKey = searchParams.get('apiKey');

    if (!apiKey) {
      return NextResponse.json(
        { error: 'apiKey query parameter is required' },
        { status: 400 }
      );
    }

    const campaigns = await getCampaigns(apiKey);
    return NextResponse.json(campaigns);
  } catch (error) {
    console.error('Error fetching campaigns:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch campaigns' },
      { status: 500 }
    );
  }
}
