import { NextRequest, NextResponse } from 'next/server';
import { getTemplates } from '@/lib/klaviyo';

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

    const templates = await getTemplates(apiKey);
    return NextResponse.json(templates);
  } catch (error) {
    console.error('Error fetching templates:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch templates' },
      { status: 500 }
    );
  }
}
