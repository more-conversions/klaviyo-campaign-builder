"use client";

import { useState } from "react";
import { useCampaignStore } from "@/store/campaign-store";
import { buildEmailHtml } from "@/lib/email-builder";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  CheckCircle,
  Eye,
  Send,
  Loader2,
  ExternalLink,
  AlertCircle,
  Settings,
  Target,
  Users,
  Layout,
  Image,
  FileText,
  MousePointerClick,
  Clock,
  Gift,
  Share2,
  Tag,
  Save,
  Database,
} from "lucide-react";

export default function StepReview() {
  const {
    getWizardData,
    isCreating,
    setCreating,
    isSaving,
    setSaving,
    campaignId,
    setCampaignId,
    brand,
    purpose,
    audience,
    template,
    banner,
    copy,
    ctas,
    specialElements,
    sendSettings,
  } = useCampaignStore();

  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewHtml, setPreviewHtml] = useState("");
  const [successOpen, setSuccessOpen] = useState(false);
  const [createdCampaign, setCreatedCampaign] = useState<{
    id: string;
    url: string;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handlePreview = () => {
    try {
      const wizardData = getWizardData();
      const html = buildEmailHtml(wizardData);
      setPreviewHtml(html);
      setPreviewOpen(true);
    } catch (err) {
      console.error("Preview generation failed:", err);
    }
  };

  /** Save or update campaign in the local database */
  const saveCampaignToDB = async (
    overrides: {
      klaviyoCampaignId?: string;
      status?: string;
    } = {}
  ): Promise<string | null> => {
    const wizardData = getWizardData();
    const campaignName = `${wizardData.brand.name} \u2013 ${wizardData.purpose.campaignType}`;

    // Build the payload (without klaviyoApiKey in wizardData for security)
    const { klaviyoApiKey, ...safeBrand } = wizardData.brand;
    const safeWizardData = { ...wizardData, brand: safeBrand };

    if (campaignId) {
      // UPDATE existing campaign
      const res = await fetch(`/api/campaigns/${campaignId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: campaignName,
          campaignType: wizardData.purpose.campaignType,
          customGoal: wizardData.purpose.customGoal,
          wizardData: safeWizardData,
          ...overrides,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error ?? `Speichern fehlgeschlagen: ${res.status}`);
      }

      return campaignId;
    } else {
      // CREATE new campaign
      if (!wizardData.brand.brandId) {
        throw new Error(
          "Bitte wähle eine gespeicherte Brand aus, um die Kampagne in der Datenbank zu speichern."
        );
      }

      const res = await fetch("/api/campaigns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: campaignName,
          brandId: wizardData.brand.brandId,
          campaignType: wizardData.purpose.campaignType,
          customGoal: wizardData.purpose.customGoal,
          wizardData: safeWizardData,
          status: overrides.status ?? "draft",
          klaviyoCampaignId: overrides.klaviyoCampaignId ?? null,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error ?? `Speichern fehlgeschlagen: ${res.status}`);
      }

      const data = await res.json();
      setCampaignId(data.id);
      return data.id;
    }
  };

  /** Save as draft */
  const handleSaveDraft = async () => {
    setSaving(true);
    setError(null);
    setSaveSuccess(false);

    try {
      await saveCampaignToDB({ status: "draft" });
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Fehler beim Speichern des Entwurfs."
      );
    } finally {
      setSaving(false);
    }
  };

  /** Create in Klaviyo and persist to DB */
  const handleCreate = async () => {
    setCreating(true);
    setError(null);

    try {
      const wizardData = getWizardData();
      const templateHtml = buildEmailHtml(wizardData);

      // 1. Save to DB first (as "creating" status)
      let savedId: string | null = null;
      if (wizardData.brand.brandId) {
        try {
          savedId = await saveCampaignToDB({ status: "creating" });
        } catch (saveErr) {
          // Non-blocking: continue with Klaviyo creation even if DB save fails
          console.warn("DB save before Klaviyo creation failed:", saveErr);
        }
      }

      // 2. Create in Klaviyo
      const payload = {
        apiKey: wizardData.brand.klaviyoApiKey,
        campaignName: `${wizardData.brand.name} \u2013 ${wizardData.purpose.campaignType}`,
        subjectLine: wizardData.copy.subjectLine,
        previewText: wizardData.copy.previewText,
        includedAudiences: wizardData.audience.includedAudiences.map((a) => a.id),
        excludedAudiences: wizardData.audience.excludedAudiences.map((a) => a.id),
        templateHtml,
        templateName: wizardData.template.templateName || `${wizardData.brand.name} Template`,
        sendStrategy: wizardData.sendSettings.sendMethod === "immediate"
          ? { method: "immediate" }
          : wizardData.sendSettings.sendMethod === "scheduled"
            ? { method: "static", datetime: wizardData.sendSettings.scheduledDate }
            : { method: "smart_send_time" },
        smartSending: wizardData.sendSettings.smartSending,
        trackClicks: wizardData.sendSettings.trackClicks,
        trackOpens: wizardData.sendSettings.trackOpens,
      };

      const response = await fetch("/api/klaviyo/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(
          errorData?.message ?? `Fehler: ${response.status} ${response.statusText}`
        );
      }

      const data = await response.json();
      const klaviyoCampaignId = data.campaignId ?? data.id ?? "unknown";

      // 3. Update DB record with Klaviyo campaign ID
      if (savedId || campaignId) {
        try {
          await saveCampaignToDB({
            klaviyoCampaignId,
            status: "created",
          });
        } catch (updateErr) {
          console.warn("DB update after Klaviyo creation failed:", updateErr);
        }
      }

      setCreatedCampaign({
        id: klaviyoCampaignId,
        url:
          data.url ??
          `https://www.klaviyo.com/campaign/${klaviyoCampaignId}/wizard`,
      });
      setSuccessOpen(true);
    } catch (err) {
      // If Klaviyo creation failed, revert DB status back to draft
      if (campaignId) {
        try {
          await saveCampaignToDB({ status: "draft" });
        } catch {}
      }

      setError(
        err instanceof Error
          ? err.message
          : "Ein unerwarteter Fehler ist aufgetreten."
      );
    } finally {
      setCreating(false);
    }
  };

  const SectionCard = ({
    icon: Icon,
    title,
    children,
  }: {
    icon: typeof Settings;
    title: string;
    children: React.ReactNode;
  }) => (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Icon className="h-4 w-4" />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">{children}</CardContent>
    </Card>
  );

  const InfoRow = ({
    label,
    value,
  }: {
    label: string;
    value: React.ReactNode;
  }) => (
    <div className="flex items-start gap-2 text-sm">
      <span className="text-muted-foreground shrink-0 min-w-[140px]">
        {label}:
      </span>
      <span className="font-medium">{value || <span className="text-muted-foreground italic">Nicht angegeben</span>}</span>
    </div>
  );

  const sendMethodLabel = (method: string) => {
    switch (method) {
      case "immediate":
        return "Sofort senden";
      case "scheduled":
        return "Geplant";
      case "smart_send_time":
        return "Smart Send Time";
      default:
        return method;
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5" />
                Zusammenfassung
              </CardTitle>
              <CardDescription>
                Überprüfe alle Einstellungen bevor du die Kampagne erstellst.
              </CardDescription>
            </div>
            {campaignId && (
              <Badge variant="outline" className="gap-1">
                <Database className="h-3 w-3" />
                Gespeichert
              </Badge>
            )}
          </div>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Brand */}
        <SectionCard icon={Settings} title="Brand">
          <InfoRow label="Name" value={brand?.name} />
          <InfoRow label="Tonalität" value={brand?.tonality} />
          <InfoRow label="Zielgruppe" value={brand?.targetAudience} />
          <InfoRow label="LLM Provider" value={brand?.llmProvider === "openai" ? "OpenAI" : "Anthropic"} />
        </SectionCard>

        {/* Purpose */}
        <SectionCard icon={Target} title="Kampagnen-Zweck">
          <InfoRow label="Typ" value={purpose?.campaignType} />
          <InfoRow label="Ziel" value={purpose?.customGoal} />
        </SectionCard>

        {/* Audience */}
        <SectionCard icon={Users} title="Zielgruppe">
          <InfoRow
            label="Eingeschlossen"
            value={
              audience?.includedAudiences?.length
                ? audience.includedAudiences.map((a) => a.name).join(", ")
                : null
            }
          />
          <InfoRow
            label="Ausgeschlossen"
            value={
              audience?.excludedAudiences?.length
                ? audience.excludedAudiences.map((a) => a.name).join(", ")
                : null
            }
          />
        </SectionCard>

        {/* Template */}
        <SectionCard icon={Layout} title="Template">
          <InfoRow label="Modus" value={template?.mode === "existing" ? "Bestehendes Template" : "Neues Template"} />
          {template?.mode === "new" && <InfoRow label="Name" value={template?.templateName} />}
          {template?.mode === "existing" && <InfoRow label="Template-ID" value={template?.selectedTemplateId} />}
        </SectionCard>

        {/* Banner */}
        <SectionCard icon={Image} title="Banner">
          <InfoRow label="Bild" value={banner?.imageUrl ? "Hochgeladen" : null} />
          <InfoRow label="Headline" value={banner?.headline} />
          <InfoRow label="Subheadline" value={banner?.subheadline} />
        </SectionCard>

        {/* Copy */}
        <SectionCard icon={FileText} title="Copy">
          <InfoRow label="Betreffzeile" value={copy?.subjectLine} />
          <InfoRow label="Vorschautext" value={copy?.previewText} />
          <InfoRow label="Hero Text" value={copy?.heroText} />
          <InfoRow
            label="Hauptinhalt"
            value={
              copy?.mainContent
                ? copy.mainContent.length > 80
                  ? copy.mainContent.substring(0, 80) + "..."
                  : copy.mainContent
                : null
            }
          />
        </SectionCard>

        {/* CTAs */}
        <SectionCard icon={MousePointerClick} title="CTAs">
          {ctas?.ctas && ctas.ctas.length > 0 ? (
            ctas.ctas.map(
              (
                cta: { text: string; url: string; type: string },
                idx: number
              ) => (
                <div key={idx} className="flex items-center gap-2 text-sm">
                  <Badge
                    variant={cta.type === "primary" ? "default" : "outline"}
                    className="text-xs"
                  >
                    {cta.type === "primary" ? "Primär" : "Sekundär"}
                  </Badge>
                  <span className="font-medium">{cta.text || "\u2014"}</span>
                  {cta.url && (
                    <span className="text-muted-foreground text-xs truncate max-w-[150px]">
                      {cta.url}
                    </span>
                  )}
                </div>
              )
            )
          ) : (
            <span className="text-sm text-muted-foreground italic">
              Keine CTAs definiert
            </span>
          )}
        </SectionCard>

        {/* Special Elements */}
        <SectionCard icon={Gift} title="Besondere Elemente">
          <InfoRow
            label="Countdown"
            value={
              specialElements?.countdownEnabled
                ? `Bis ${specialElements.countdownEndDate ? new Date(specialElements.countdownEndDate).toLocaleDateString("de-DE") : "\u2014"}`
                : "Deaktiviert"
            }
          />
          <InfoRow
            label="Rabattcode"
            value={specialElements?.discountCode || null}
          />
          <InfoRow
            label="Social Links"
            value={
              specialElements?.socialLinks?.length
                ? `${specialElements.socialLinks.length} Plattform(en)`
                : null
            }
          />
        </SectionCard>

        {/* Send Settings */}
        <SectionCard icon={Clock} title="Versand">
          <InfoRow
            label="Methode"
            value={sendMethodLabel(sendSettings?.sendMethod ?? "immediate")}
          />
          {sendSettings?.sendMethod === "scheduled" && (
            <InfoRow label="Datum" value={sendSettings?.scheduledDate} />
          )}
          <InfoRow
            label="Smart Sending"
            value={sendSettings?.smartSending !== false ? "Aktiv" : "Inaktiv"}
          />
          <InfoRow
            label="Klick-Tracking"
            value={sendSettings?.trackClicks !== false ? "Aktiv" : "Inaktiv"}
          />
          <InfoRow
            label="Öffnungs-Tracking"
            value={sendSettings?.trackOpens !== false ? "Aktiv" : "Inaktiv"}
          />
        </SectionCard>
      </div>

      {/* Error Message */}
      {error && (
        <Card className="border-destructive">
          <CardContent className="pt-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-destructive">
                  Fehler
                </p>
                <p className="text-sm text-muted-foreground">{error}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Save Success */}
      {saveSuccess && (
        <Card className="border-green-500 bg-green-50">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <CheckCircle className="h-5 w-5 text-green-600 shrink-0" />
              <p className="text-sm font-medium text-green-700">
                Kampagne wurde als Entwurf gespeichert.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Action Buttons */}
      <Card>
        <CardFooter className="flex flex-col sm:flex-row gap-3 pt-6">
          <Button variant="outline" onClick={handlePreview} className="w-full sm:w-auto">
            <Eye className="h-4 w-4 mr-2" />
            E-Mail Vorschau
          </Button>

          {brand?.brandId && (
            <Button
              variant="outline"
              onClick={handleSaveDraft}
              disabled={isSaving || isCreating}
              className="w-full sm:w-auto"
            >
              {isSaving ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : (
                <Save className="h-4 w-4 mr-2" />
              )}
              {isSaving
                ? "Wird gespeichert..."
                : campaignId
                  ? "Entwurf aktualisieren"
                  : "Als Entwurf speichern"}
            </Button>
          )}

          <Button
            onClick={handleCreate}
            disabled={isCreating || isSaving}
            className="w-full sm:w-auto bg-green-600 hover:bg-green-700 text-white"
          >
            {isCreating ? (
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
            ) : (
              <Send className="h-4 w-4 mr-2" />
            )}
            {isCreating ? "Wird erstellt..." : "Kampagne in Klaviyo erstellen"}
          </Button>
        </CardFooter>
      </Card>

      {/* Preview Dialog */}
      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="max-w-3xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Eye className="h-5 w-5" />
              E-Mail Vorschau
            </DialogTitle>
            <DialogDescription>
              So wird deine E-Mail ungefähr aussehen.
            </DialogDescription>
          </DialogHeader>
          <div className="border rounded-lg overflow-hidden bg-white">
            <iframe
              srcDoc={previewHtml}
              title="E-Mail Vorschau"
              className="w-full h-[60vh] border-0"
              sandbox="allow-same-origin"
            />
          </div>
        </DialogContent>
      </Dialog>

      {/* Success Dialog */}
      <Dialog open={successOpen} onOpenChange={setSuccessOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-green-600">
              <CheckCircle className="h-5 w-5" />
              Kampagne erstellt!
            </DialogTitle>
            <DialogDescription>
              Deine Kampagne wurde erfolgreich in Klaviyo erstellt
              {campaignId ? " und in der Datenbank gespeichert" : ""}.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            {createdCampaign && (
              <>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-muted-foreground">Kampagnen-ID:</span>
                    <code className="bg-muted px-2 py-0.5 rounded text-xs font-mono">
                      {createdCampaign.id}
                    </code>
                  </div>
                  {campaignId && (
                    <div className="flex items-center gap-2 text-sm">
                      <span className="text-muted-foreground">Datenbank-ID:</span>
                      <code className="bg-muted px-2 py-0.5 rounded text-xs font-mono">
                        {campaignId}
                      </code>
                    </div>
                  )}
                </div>
                <Button variant="outline" asChild className="w-full">
                  <a
                    href={createdCampaign.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <ExternalLink className="h-4 w-4 mr-2" />
                    In Klaviyo öffnen
                  </a>
                </Button>
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
