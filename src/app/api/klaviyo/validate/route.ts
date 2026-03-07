import { NextRequest, NextResponse } from 'next/server';
import { validateApiKey } from '@/lib/klaviyo';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { apiKey } = body;

    if (!apiKey) {
      return NextResponse.json(
        { error: 'apiKey is required in request body' },
        { status: 400 }
      );
    }

    const valid = await validateApiKey(apiKey);
    return NextResponse.json({ valid });
  } catch (error) {
    console.error('Error validating API key:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to validate API key' },
      { status: 500 }
    );
  }
}
