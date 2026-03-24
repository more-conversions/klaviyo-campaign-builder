const KLAVIYO_BASE = "https://a.klaviyo.com/api";
const REVISION = "2024-10-15";

function headers(apiKey: string) {
  return {
    Authorization: `Klaviyo-API-Key ${apiKey}`,
    "Content-Type": "application/json",
    revision: REVISION,
  };
}

// ===== Lists & Segments =====

export async function getLists(apiKey: string) {
  const res = await fetch(`${KLAVIYO_BASE}/lists/?fields[list]=name,created,updated`, {
    headers: headers(apiKey),
  });
  if (!res.ok) throw new Error(`Klaviyo lists error: ${res.status}`);
  const data = await res.json();
  return data.data.map((l: any) => ({
    id: l.id,
    name: l.attributes.name,
    type: "list" as const,
  }));
}

export async function getSegments(apiKey: string) {
  const res = await fetch(`${KLAVIYO_BASE}/segments/?fields[segment]=name,created,updated`, {
    headers: headers(apiKey),
  });
  if (!res.ok) throw new Error(`Klaviyo segments error: ${res.status}`);
  const data = await res.json();
  return data.data.map((s: any) => ({
    id: s.id,
    name: s.attributes.name,
    type: "segment" as const,
  }));
}

// ===== Campaigns =====

export async function getCampaigns(apiKey: string, channel: "email" | "sms" = "email") {
  const allCampaigns: any[] = [];
  const filter = `equals(messages.channel,'${channel}')`;
  let url: string | null =
    `${KLAVIYO_BASE}/campaigns/?filter=${filter}&fields[campaign]=name,status,audiences,send_strategy,send_time,created_at&sort=-created_at`;

  while (url && allCampaigns.length < 100) {
    const res: Response = await fetch(url, { headers: headers(apiKey) });
    if (!res.ok) {
      const errBody = await res.text();
      console.error(`Klaviyo campaigns API error: ${res.status}`, errBody);
      throw new Error(`Klaviyo campaigns error: ${res.status} - ${errBody}`);
    }
    const data = await res.json();
    allCampaigns.push(...(data.data || []));
    url = data.links?.next || null;
  }

  return allCampaigns.slice(0, 100).map((c: any) => ({
    id: c.id,
    name: c.attributes.name,
    status: c.attributes.status,
    sendTime: c.attributes.send_time,
    audiences: c.attributes.audiences?.included || [],
  }));
}

export async function getCampaignMessages(apiKey: string, campaignId: string) {
  const res = await fetch(
    `${KLAVIYO_BASE}/campaigns/${campaignId}/campaign-messages/?fields[campaign-message]=label,channel,content`,
    { headers: headers(apiKey) }
  );
  if (!res.ok) {
    const errBody = await res.text();
    console.error(`Klaviyo campaign messages error: ${res.status}`, errBody);
    throw new Error(`Klaviyo campaign messages error: ${res.status} - ${errBody}`);
  }
  const data = await res.json();
  return data.data;
}

// ===== Templates =====

export async function getTemplates(apiKey: string) {
  const res = await fetch(
    `${KLAVIYO_BASE}/templates/?fields[template]=name,created,updated`,
    { headers: headers(apiKey) }
  );
  if (!res.ok) throw new Error(`Klaviyo templates error: ${res.status}`);
  const data = await res.json();
  return data.data.map((t: any) => ({
    id: t.id,
    name: t.attributes.name,
    updatedAt: t.attributes.updated,
  }));
}

export async function getTemplate(apiKey: string, templateId: string) {
  const res = await fetch(
    `${KLAVIYO_BASE}/templates/${templateId}/?fields[template]=name,html,text,created,updated`,
    { headers: headers(apiKey) }
  );
  if (!res.ok) throw new Error(`Klaviyo template error: ${res.status}`);
  const data = await res.json();
  return {
    id: data.data.id,
    name: data.data.attributes.name,
    html: data.data.attributes.html,
    updatedAt: data.data.attributes.updated,
  };
}

export async function createTemplate(apiKey: string, name: string, html: string) {
  const res = await fetch(`${KLAVIYO_BASE}/templates/`, {
    method: "POST",
    headers: headers(apiKey),
    body: JSON.stringify({
      data: {
        type: "template",
        attributes: { name, html },
      },
    }),
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Klaviyo create template error: ${res.status} - ${err}`);
  }
  const data = await res.json();
  return data.data.id;
}

// ===== Create Campaign =====

export async function createCampaign(
  apiKey: string,
  params: {
    name: string;
    subjectLine: string;
    previewText: string;
    fromEmail?: string;
    fromLabel?: string;
    includedAudiences: string[];
    excludedAudiences?: string[];
    sendStrategy?: any;
    smartSending?: boolean;
    trackClicks?: boolean;
    trackOpens?: boolean;
  }
) {
  const body = {
    data: {
      type: "campaign",
      attributes: {
        name: params.name,
        audiences: {
          included: params.includedAudiences,
          excluded: params.excludedAudiences || [],
        },
        "campaign-messages": {
          data: [
            {
              type: "campaign-message",
              attributes: {
                definition: {
                  channel: "email",
                  content: {
                    subject: params.subjectLine,
                    preview_text: params.previewText,
                    from_email: params.fromEmail,
                    from_label: params.fromLabel,
                  },
                  label: params.name,
                },
              },
            },
          ],
        },
        send_strategy: params.sendStrategy || { method: "immediate" },
        send_options: {
          use_smart_sending: params.smartSending ?? true,
        },
        tracking_options: {
          is_tracking_clicks: params.trackClicks ?? true,
          is_tracking_opens: params.trackOpens ?? true,
        },
      },
    },
  };

  const res = await fetch(`${KLAVIYO_BASE}/campaigns/`, {
    method: "POST",
    headers: headers(apiKey),
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Klaviyo create campaign error: ${res.status} - ${err}`);
  }

  const data = await res.json();
  return {
    campaignId: data.data.id,
    messageId: data.data.relationships?.["campaign-messages"]?.data?.[0]?.id,
  };
}

export async function assignTemplateToCampaignMessage(
  apiKey: string,
  messageId: string,
  templateId: string
) {
  const res = await fetch(
    `${KLAVIYO_BASE}/campaign-messages/${messageId}/relationships/template/`,
    {
      method: "PATCH",
      headers: headers(apiKey),
      body: JSON.stringify({
        data: { type: "template", id: templateId },
      }),
    }
  );
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Klaviyo assign template error: ${res.status} - ${err}`);
  }
}

// ===== Validate API Key =====

export async function validateApiKey(apiKey: string): Promise<boolean> {
  try {
    const res = await fetch(`${KLAVIYO_BASE}/accounts/`, {
      headers: headers(apiKey),
    });
    return res.ok;
  } catch {
    return false;
  }
}

// ===== Campaign Report (for sync metadata) =====

export async function getCampaignReport(
  apiKey: string,
  campaignIds: string[]
) {
  const body = {
    data: {
      type: "campaign-values-report",
      attributes: {
        statistics: ["open_rate", "click_rate", "recipients", "delivered"],
        timeframe: { key: "last_365_days" },
        conversion_metric_id: "",
        filter: `equals(campaign_id,${JSON.stringify(campaignIds)})`,
      },
    },
  };

  try {
    const res = await fetch(`${KLAVIYO_BASE}/campaign-values-reports/`, {
      method: "POST",
      headers: headers(apiKey),
      body: JSON.stringify(body),
    });
    if (!res.ok) return {};
    const data = await res.json();
    const results: Record<string, { openRate: number; clickRate: number }> = {};
    for (const row of data.data?.attributes?.results || []) {
      results[row.groupings?.campaign_id] = {
        openRate: row.statistics?.open_rate || 0,
        clickRate: row.statistics?.click_rate || 0,
      };
    }
    return results;
  } catch {
    return {};
  }
}
