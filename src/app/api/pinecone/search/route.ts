import { NextRequest, NextResponse } from 'next/server';
import { searchSimilarCampaigns } from '@/lib/pinecone';

export async function POST(request: NextRequest) {
  try {
    // Check if Pinecone and OpenAI keys are configured before attempting search
    if (!process.env.PINECONE_API_KEY) {
      return NextResponse.json(
        { error: 'Pinecone API Key ist nicht konfiguriert. Bitte PINECONE_API_KEY in der .env.local Datei setzen.' },
        { status: 503 }
      );
    }

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: 'OpenAI API Key ist nicht konfiguriert. Bitte OPENAI_API_KEY in der .env.local Datei setzen (wird für Embeddings benötigt).' },
        { status: 503 }
      );
    }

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
