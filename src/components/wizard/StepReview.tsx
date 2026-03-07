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
} from "lucide-react";

export default function StepReview() {
  const {
    getWizardData,
    isCreating,
    setCreating,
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

  const handleCreate = async () => {
    setCreating(true);
    setError(null);

    try {
      const wizardData = getWizardData();
      const response = await fetch("/api/klaviyo/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(wizardData),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(
          errorData?.message ?? `Fehler: ${response.status} ${response.statusText}`
        );
      }

      const data = await response.json();
      setCreatedCampaign({
        id: data.campaignId ?? data.id ?? "unknown",
        url:
          data.url ??
          `https://www.klaviyo.com/campaign/${data.campaignId ?? data.id}/wizard`,
      });
      setSuccessOpen(true);
    } catch (err) {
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
          <CardTitle className="flex items-center gap-2">
            <CheckCircle className="h-5 w-5" />
            Zusammenfassung
          </CardTitle>
          <CardDescription>
            Überprüfe alle Einstellungen bevor du die Kampagne erstellst.
          </CardDescription>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Brand */}
        <SectionCard icon={Settings} title="Brand">
          <InfoRow label="Name" value={brand?.name} />
          <InfoRow label="Branche" value={brand?.industry} />
          <InfoRow label="Tonalität" value={brand?.tone} />
          <InfoRow
            label="Farben"
            value={
              brand?.colors ? (
                <div className="flex gap-1">
                  {Object.entries(brand.colors).map(([key, color]) => (
                    <div key={key} className="flex items-center gap-1">
                      <div
                        className="w-4 h-4 rounded border"
                        style={{ backgroundColor: color as string }}
                      />
                      <span className="text-xs">{key}</span>
                    </div>
                  ))}
                </div>
              ) : null
            }
          />
        </SectionCard>

        {/* Purpose */}
        <SectionCard icon={Target} title="Kampagnen-Zweck">
          <InfoRow label="Typ" value={purpose?.campaignType} />
          <InfoRow label="Ziel" value={purpose?.goal} />
          <InfoRow label="Beschreibung" value={purpose?.description} />
        </SectionCard>

        {/* Audience */}
        <SectionCard icon={Users} title="Zielgruppe">
          <InfoRow label="Segment/Liste" value={audience?.listName ?? audience?.listId} />
          <InfoRow
            label="Ausschlüsse"
            value={
              audience?.excludedSegments?.length
                ? audience.excludedSegments.join(", ")
                : null
            }
          />
        </SectionCard>

        {/* Template */}
        <SectionCard icon={Layout} title="Template">
          <InfoRow label="Template" value={template?.name ?? template?.id} />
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
          {ctas && ctas.length > 0 ? (
            ctas.map(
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
                  <span className="font-medium">{cta.text || "—"}</span>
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
              specialElements?.countdown?.enabled
                ? `Bis ${specialElements.countdown.endDate}`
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
            value={sendMethodLabel(sendSettings?.method ?? "immediate")}
          />
          {sendSettings?.method === "scheduled" && (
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
                  Fehler beim Erstellen
                </p>
                <p className="text-sm text-muted-foreground">{error}</p>
              </div>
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
          <Button
            onClick={handleCreate}
            disabled={isCreating}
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
              Deine Kampagne wurde erfolgreich in Klaviyo erstellt.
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
