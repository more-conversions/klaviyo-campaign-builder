import { Pinecone } from "@pinecone-database/pinecone";
import OpenAI from "openai";

let pineconeClient: Pinecone | null = null;
let openaiClient: OpenAI | null = null;

function getPinecone() {
  if (!pineconeClient) {
    const apiKey = process.env.PINECONE_API_KEY;
    if (!apiKey) {
      throw new Error(
        "Pinecone API Key ist nicht konfiguriert. Bitte PINECONE_API_KEY in der .env.local Datei setzen."
      );
    }
    pineconeClient = new Pinecone({ apiKey });
  }
  return pineconeClient;
}

function getOpenAI() {
  if (!openaiClient) {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new Error(
        "OpenAI API Key ist nicht konfiguriert. Bitte OPENAI_API_KEY in der .env.local Datei setzen."
      );
    }
    openaiClient = new OpenAI({ apiKey });
  }
  return openaiClient;
}

const INDEX_NAME = process.env.PINECONE_INDEX || "klaviyo-campaigns";

// ===== Embedding =====

export async function createEmbedding(text: string): Promise<number[]> {
  const openai = getOpenAI();
  const response = await openai.embeddings.create({
    model: "text-embedding-3-small",
    input: text,
  });
  return response.data[0].embedding;
}

// ===== Sync Campaigns to Pinecone =====

export async function syncCampaignsToPinecone(
  campaigns: Array<{
    id: string;
    name: string;
    subjectLine?: string;
    previewText?: string;
    sendTime?: string;
    campaignType?: string;
    audiences?: string[];
    openRate?: number;
    clickRate?: number;
    templateId?: string;
    htmlSummary?: string;
  }>,
  brandSlug: string
) {
  const pc = getPinecone();
  const index = pc.index(INDEX_NAME);
  const ns = index.namespace(brandSlug);

  const batchSize = 20;
  let synced = 0;

  for (let i = 0; i < campaigns.length; i += batchSize) {
    const batch = campaigns.slice(i, i + batchSize);

    const vectors = await Promise.all(
      batch.map(async (campaign) => {
        const textToEmbed = [
          campaign.name,
          campaign.subjectLine || "",
          campaign.previewText || "",
          campaign.htmlSummary || "",
        ]
          .filter(Boolean)
          .join(" | ");

        const embedding = await createEmbedding(textToEmbed);

        return {
          id: campaign.id,
          values: embedding,
          metadata: {
            campaign_id: campaign.id,
            campaign_name: campaign.name,
            subject_line: campaign.subjectLine || "",
            preview_text: campaign.previewText || "",
            send_date: campaign.sendTime || "",
            campaign_type: campaign.campaignType || "unknown",
            audiences: JSON.stringify(campaign.audiences || []),
            open_rate: campaign.openRate || 0,
            click_rate: campaign.clickRate || 0,
            template_id: campaign.templateId || "",
            html_content_summary: (campaign.htmlSummary || "").slice(0, 500),
          },
        };
      })
    );

    await ns.upsert({ records: vectors });
    synced += vectors.length;
  }

  return { synced };
}

// ===== Search Similar Campaigns =====

export async function searchSimilarCampaigns(
  query: string,
  brandSlug: string,
  topK: number = 5
) {
  const pc = getPinecone();
  const index = pc.index(INDEX_NAME);
  const ns = index.namespace(brandSlug);

  const queryEmbedding = await createEmbedding(query);

  const results = await ns.query({
    vector: queryEmbedding,
    topK,
    includeMetadata: true,
  });

  return (results.matches || []).map((match) => ({
    score: match.score || 0,
    campaign: {
      id: match.id,
      name: (match.metadata as any)?.campaign_name || "",
      subjectLine: (match.metadata as any)?.subject_line || "",
      previewText: (match.metadata as any)?.preview_text || "",
      sendTime: (match.metadata as any)?.send_date || "",
      openRate: (match.metadata as any)?.open_rate || 0,
      clickRate: (match.metadata as any)?.click_rate || 0,
      status: "sent",
    },
  }));
}

// ===== Ensure Index Exists =====

export async function ensureIndex() {
  const pc = getPinecone();
  const indexes = await pc.listIndexes();
  const exists = indexes.indexes?.some((idx) => idx.name === INDEX_NAME);

  if (!exists) {
    await pc.createIndex({
      name: INDEX_NAME,
      dimension: 1536,
      metric: "cosine",
      spec: {
        serverless: {
          cloud: "aws",
          region: "us-east-1",
        },
      },
    });
  }
}
