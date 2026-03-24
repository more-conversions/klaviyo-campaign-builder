import { NextRequest, NextResponse } from 'next/server';
import { generateCopy } from '@/lib/ai';
import type { AIGenerateRequest } from '@/types';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { provider, ...generateRequest } = body as AIGenerateRequest & { provider?: string };

    const result = await generateCopy(generateRequest, provider as "openai" | "anthropic" | undefined);
    return NextResponse.json(result);
  } catch (error) {
    console.error('Error generating copy:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to generate copy' },
      { status: 500 }
    );
  }
}
