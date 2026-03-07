"use client";

import { useState } from "react";
import { useCampaignStore } from "@/store/campaign-store";
import type { CampaignType, SimilarCampaign } from "@/types";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Target,
  FileText,
  Zap,
  RefreshCw,
  Sparkles,
  Send,
  Users,
  Loader2,
  Search,
} from "lucide-react";

interface CampaignTypeOption {
  type: CampaignType;
  title: string;
  description: string;
  icon: React.ReactNode;
}

const CAMPAIGN_TYPES: CampaignTypeOption[] = [
  {
    type: "newsletter",
    title: "Newsletter",
    description: "Regelm\u00e4\u00dfige Updates und Inhalte f\u00fcr deine Abonnenten",
    icon: <FileText className="h-5 w-5" />,
  },
  {
    type: "product-launch",
    title: "Produkt-Launch",
    description: "Neue Produkte oder Features ank\u00fcndigen und bewerben",
    icon: <Zap className="h-5 w-5" />,
  },
  {
    type: "sale-promotion",
    title: "Sale / Promotion",
    description: "Rabattaktionen, Sales und Sonderangebote kommunizieren",
    icon: <Sparkles className="h-5 w-5" />,
  },
  {
    type: "re-engagement",
    title: "Re-Engagement",
    description: "Inaktive Kunden zur\u00fcckgewinnen und reaktivieren",
    icon: <RefreshCw className="h-5 w-5" />,
  },
  {
    type: "seasonal",
    title: "Saisonale Kampagne",
    description: "Feiertage, Jahreszeiten und besondere Anl\u00e4sse",
    icon: <Send className="h-5 w-5" />,
  },
  {
    type: "announcement",
    title: "Ank\u00fcndigung",
    description: "Wichtige Neuigkeiten und Unternehmensupdates",
    icon: <Target className="h-5 w-5" />,
  },
  {
    type: "other",
    title: "Sonstiges",
    description: "Individueller Kampagnentyp, der nicht in die anderen passt",
    icon: <Users className="h-5 w-5" />,
  },
];

export default function StepCampaignPurpose() {
  const { purpose, setPurpose, brand } = useCampaignStore();

  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false);
  const [similarCampaigns, setSimilarCampaigns] = useState<SimilarCampaign[]>(
    []
  );
  const [suggestionsError, setSuggestionsError] = useState<string | null>(null);

  const slugify = (text: string) =>
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

  const handleLoadSuggestions = async () => {
    if (!brand.name) return;

    setIsLoadingSuggestions(true);
    setSuggestionsError(null);
    setSimilarCampaigns([]);

    const selectedType = CAMPAIGN_TYPES.find(
      (ct) => ct.type === purpose.campaignType
    );
    const query = `${selectedType?.title || purpose.campaignType} ${purpose.customGoal}`.trim();

    try {
      const res = await fetch("/api/pinecone/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query,
          brandSlug: slugify(brand.name),
          topK: 5,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setSuggestionsError(
          data.error || "Fehler beim Laden der Vorschl\u00e4ge"
        );
        return;
      }

      setSimilarCampaigns(Array.isArray(data) ? data : []);
    } catch {
      setSuggestionsError("Netzwerkfehler beim Laden der Vorschl\u00e4ge");
    } finally {
      setIsLoadingSuggestions(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Target className="h-5 w-5 text-primary" />
          <CardTitle>Kampagnen-Zweck</CardTitle>
        </div>
        <CardDescription>
          W\u00e4hle den Kampagnentyp und definiere dein spezifisches Ziel.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Campaign Type Selection */}
        <div className="space-y-3">
          <Label>Kampagnentyp</Label>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {CAMPAIGN_TYPES.map((ct) => (
              <button
                key={ct.type}
                type="button"
                onClick={() => setPurpose({ campaignType: ct.type })}
                className={`flex flex-col items-start gap-2 rounded-lg border p-4 text-left transition-all hover:bg-accent ${
                  purpose.campaignType === ct.type
                    ? "ring-2 ring-primary border-primary bg-primary/5"
                    : "border-border"
                }`}
              >
                <div className="flex items-center gap-2">
                  <div
                    className={`${
                      purpose.campaignType === ct.type
                        ? "text-primary"
                        : "text-muted-foreground"
                    }`}
                  >
                    {ct.icon}
                  </div>
                  <span className="font-medium text-sm">{ct.title}</span>
                </div>
                <p className="text-xs text-muted-foreground">
                  {ct.description}
                </p>
              </button>
            ))}
          </div>
        </div>

        <Separator />

        {/* Custom Goal */}
        <div className="space-y-2">
          <Label htmlFor="custom-goal">Spezifisches Ziel</Label>
          <Textarea
            id="custom-goal"
            placeholder="Beschreibe das genaue Ziel dieser Kampagne..."
            value={purpose.customGoal}
            onChange={(e) => setPurpose({ customGoal: e.target.value })}
            rows={3}
          />
        </div>

        <Separator />

        {/* AI Suggestions */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label>KI-Vorschl\u00e4ge aus fr\u00fcheren Kampagnen</Label>
            <Button
              variant="outline"
              size="sm"
              onClick={handleLoadSuggestions}
              disabled={isLoadingSuggestions || !brand.name}
            >
              {isLoadingSuggestions ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Search className="mr-2 h-4 w-4" />
              )}
              KI-Vorschl\u00e4ge laden
            </Button>
          </div>

          {!brand.name && (
            <p className="text-sm text-muted-foreground">
              Bitte zuerst einen Markennamen im Brand-Setup eingeben.
            </p>
          )}

          {suggestionsError && (
            <p className="text-sm text-red-600">{suggestionsError}</p>
          )}

          {similarCampaigns.length > 0 && (
            <ScrollArea className="h-[240px]">
              <div className="space-y-2 pr-4">
                {similarCampaigns.map((sc, idx) => (
                  <div
                    key={sc.campaign.id || idx}
                    className="rounded-lg border p-3 space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-sm">
                        {sc.campaign.name}
                      </span>
                      <Badge variant="secondary" className="text-xs">
                        Score: {(sc.score * 100).toFixed(0)}%
                      </Badge>
                    </div>
                    {sc.campaign.subjectLine && (
                      <p className="text-xs text-muted-foreground">
                        Betreff: {sc.campaign.subjectLine}
                      </p>
                    )}
                    {sc.campaign.openRate !== undefined && (
                      <p className="text-xs text-muted-foreground">
                        \u00d6ffnungsrate:{" "}
                        {(sc.campaign.openRate * 100).toFixed(1)}%
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </ScrollArea>
          )}

          {similarCampaigns.length === 0 &&
            !isLoadingSuggestions &&
            !suggestionsError && (
              <p className="text-sm text-muted-foreground">
                Klicke auf &quot;KI-Vorschl\u00e4ge laden&quot;, um \u00e4hnliche
                Kampagnen aus deinem Verlauf zu finden.
              </p>
            )}
        </div>
      </CardContent>
    </Card>
  );
}
