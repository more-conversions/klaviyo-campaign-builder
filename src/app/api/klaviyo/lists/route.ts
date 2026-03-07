import { NextRequest, NextResponse } from 'next/server';
import { getLists, getSegments } from '@/lib/klaviyo';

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

    const [lists, segments] = await Promise.all([
      getLists(apiKey),
      getSegments(apiKey),
    ]);

    const combined = [...lists, ...segments];
    return NextResponse.json(combined);
  } catch (error) {
    console.error('Error fetching lists and segments:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch lists and segments' },
      { status: 500 }
    );
  }
}
