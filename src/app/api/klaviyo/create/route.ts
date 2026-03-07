import { NextRequest, NextResponse } from 'next/server';
import {
  createTemplate,
  createCampaign,
  assignTemplateToCampaignMessage,
} from '@/lib/klaviyo';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      apiKey,
      campaignName,
      subjectLine,
      previewText,
      fromEmail,
      fromLabel,
      includedAudiences,
      excludedAudiences,
      templateHtml,
      templateName,
      sendStrategy,
      smartSending,
      trackClicks,
      trackOpens,
    } = body;

    if (!apiKey) {
      return NextResponse.json(
        { error: 'apiKey is required in request body' },
        { status: 400 }
      );
    }

    if (!campaignName) {
      return NextResponse.json(
        { error: 'campaignName is required in request body' },
        { status: 400 }
      );
    }

    if (!includedAudiences || !Array.isArray(includedAudiences) || includedAudiences.length === 0) {
      return NextResponse.json(
        { error: 'includedAudiences array with at least one audience is required' },
        { status: 400 }
      );
    }

    // Step 1: Create the email template
    const templateId = await createTemplate(apiKey, {
      name: templateName || `${campaignName} Template`,
      html: templateHtml,
    });

    // Step 2: Create the campaign
    const { campaignId, messageId } = await createCampaign(apiKey, {
      name: campaignName,
      subjectLine,
      previewText,
      fromEmail,
      fromLabel,
      includedAudiences,
      excludedAudiences,
      sendStrategy,
      smartSending,
      trackClicks,
      trackOpens,
    });

    // Step 3: Assign the template to the campaign message
    await assignTemplateToCampaignMessage(apiKey, messageId, templateId);

    return NextResponse.json({
      campaignId,
      templateId,
      messageId,
    });
  } catch (error) {
    console.error('Error creating campaign:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create campaign' },
      { status: 500 }
    );
  }
}
