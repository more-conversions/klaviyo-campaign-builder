import type { CampaignWizardData } from "@/types";

export function buildEmailHtml(data: CampaignWizardData): string {
  const { banner, copy, ctas, specialElements, brand } = data;

  const primaryCta = ctas.ctas.find((c) => c.type === "primary");
  const secondaryCta = ctas.ctas.find((c) => c.type === "secondary");

  function buildUtmUrl(url: string, cta: typeof primaryCta) {
    if (!ctas.autoUtm || !cta) return url;
    const separator = url.includes("?") ? "&" : "?";
    const params = new URLSearchParams({
      utm_source: cta.utmSource || "klaviyo",
      utm_medium: cta.utmMedium || "email",
      utm_campaign: cta.utmCampaign || data.purpose.campaignType,
    });
    return `${url}${separator}${params.toString()}`;
  }

  const countdownHtml = specialElements.countdownEnabled && specialElements.countdownEndDate
    ? `<tr>
        <td align="center" style="padding: 20px 40px;">
          <table cellpadding="0" cellspacing="0" border="0" style="background-color: #f8f9fa; border-radius: 8px; padding: 20px;">
            <tr>
              <td align="center" style="padding: 16px 32px;">
                <p style="margin: 0; font-size: 14px; color: #666; text-transform: uppercase; letter-spacing: 1px;">Endet am</p>
                <p style="margin: 8px 0 0; font-size: 24px; font-weight: bold; color: #333;">${new Date(specialElements.countdownEndDate).toLocaleDateString("de-DE", { day: "numeric", month: "long", year: "numeric" })}</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>`
    : "";

  const discountHtml = specialElements.discountCode
    ? `<tr>
        <td align="center" style="padding: 20px 40px;">
          <table cellpadding="0" cellspacing="0" border="0" style="background-color: #fff3cd; border: 2px dashed #ffc107; border-radius: 8px;">
            <tr>
              <td align="center" style="padding: 16px 32px;">
                <p style="margin: 0; font-size: 12px; color: #856404; text-transform: uppercase; letter-spacing: 1px;">Dein Rabattcode</p>
                <p style="margin: 8px 0 0; font-size: 28px; font-weight: bold; color: #856404; letter-spacing: 3px;">${specialElements.discountCode}</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>`
    : "";

  const socialHtml = specialElements.socialLinks.length > 0
    ? `<tr>
        <td align="center" style="padding: 20px 40px;">
          <p style="margin: 0 0 12px; font-size: 14px; color: #666;">Folge uns</p>
          <table cellpadding="0" cellspacing="0" border="0">
            <tr>
              ${specialElements.socialLinks
                .map(
                  (link) =>
                    `<td style="padding: 0 8px;">
                      <a href="${link.url}" style="color: #333; text-decoration: none; font-size: 14px;">${link.platform}</a>
                    </td>`
                )
                .join("")}
            </tr>
          </table>
        </td>
      </tr>`
    : "";

  return `<!DOCTYPE html>
<html lang="de">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${copy.subjectLine}</title>
  <!--[if mso]>
  <style>table{border-collapse:collapse;}td{padding:0;}</style>
  <![endif]-->
</head>
<body style="margin: 0; padding: 0; background-color: #f4f4f4; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
  <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color: #f4f4f4;">
    <tr>
      <td align="center" style="padding: 20px 0;">
        <!-- Email Container -->
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="600" style="max-width: 600px; background-color: #ffffff; border-radius: 8px; overflow: hidden;">

          <!-- Banner / Hero -->
          ${banner.imageUrl ? `
          <tr>
            <td>
              <a href="${buildUtmUrl(banner.bannerCtaUrl || "#", primaryCta)}" style="display: block;">
                <img src="${banner.imageUrl}" alt="${banner.headline}" width="600" style="display: block; width: 100%; height: auto;" />
              </a>
            </td>
          </tr>` : ""}

          <!-- Hero Text -->
          <tr>
            <td align="center" style="padding: 40px 40px 20px;">
              <h1 style="margin: 0; font-size: 28px; font-weight: bold; color: #333; line-height: 1.3;">${banner.headline || copy.heroText}</h1>
              ${banner.subheadline ? `<p style="margin: 12px 0 0; font-size: 16px; color: #666; line-height: 1.5;">${banner.subheadline}</p>` : ""}
            </td>
          </tr>

          <!-- Main Content -->
          <tr>
            <td style="padding: 20px 40px;">
              <p style="margin: 0; font-size: 16px; color: #333; line-height: 1.6;">${copy.mainContent}</p>
            </td>
          </tr>

          ${countdownHtml}
          ${discountHtml}

          <!-- Primary CTA -->
          ${primaryCta ? `
          <tr>
            <td align="center" style="padding: 20px 40px;">
              <table cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td align="center" style="background-color: #333; border-radius: 6px;">
                    <a href="${buildUtmUrl(primaryCta.url, primaryCta)}" style="display: inline-block; padding: 14px 32px; color: #ffffff; text-decoration: none; font-size: 16px; font-weight: bold;">${primaryCta.text}</a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>` : ""}

          <!-- Supporting Content -->
          ${copy.supportingContent ? `
          <tr>
            <td style="padding: 20px 40px;">
              <p style="margin: 0; font-size: 14px; color: #666; line-height: 1.6;">${copy.supportingContent}</p>
            </td>
          </tr>` : ""}

          <!-- Secondary CTA -->
          ${secondaryCta ? `
          <tr>
            <td align="center" style="padding: 10px 40px 20px;">
              <a href="${buildUtmUrl(secondaryCta.url, secondaryCta)}" style="color: #333; font-size: 14px; text-decoration: underline;">${secondaryCta.text}</a>
            </td>
          </tr>` : ""}

          ${socialHtml}

          <!-- Footer -->
          <tr>
            <td style="padding: 30px 40px; background-color: #f8f9fa; border-top: 1px solid #eee;">
              <p style="margin: 0; font-size: 12px; color: #999; text-align: center; line-height: 1.5;">
                ${brand.name}<br>
                {% unsubscribe 'Abmelden' %} | <a href="{{ manage_preferences_url }}" style="color: #999;">Einstellungen</a>
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}
