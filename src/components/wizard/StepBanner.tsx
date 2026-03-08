"use client";

import { useState } from "react";
import { useCampaignStore } from "@/store/campaign-store";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Image,
  Loader2,
  Wand2,
  Eye,
  Upload,
  Sparkles,
} from "lucide-react";

type GeneratingField = "headline" | "subheadline" | "cta" | "all" | null;

export default function StepBanner() {
  const { banner, setBanner, brand, purpose } = useCampaignStore();

  const [generatingField, setGeneratingField] = useState<GeneratingField>(null);
  const [headlineSuggestions, setHeadlineSuggestions] = useState<string[]>([]);
  const [subheadlineSuggestions, setSubheadlineSuggestions] = useState<string[]>([]);
  const [ctaSuggestions, setCtaSuggestions] = useState<string[]>([]);
  const [generateError, setGenerateError] = useState<string | null>(null);

  const isGenerating = generatingField !== null;

  const fetchAISuggestions = async (
    type: string,
    existingCopy?: string,
    count: number = 5
  ) => {
    const res = await fetch("/api/ai/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type,
        context: {
          campaignType: purpose.campaignType,
          brandName: brand.name,
          tonality: brand.tonality,
          goal: purpose.customGoal,
          existingCopy,
        },
        count,
        provider: brand.llmProvider,
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error || "Fehler bei der KI-Generierung");
    }

    return data.suggestions || [];
  };

  const handleGenerateHeadline = async () => {
    setGeneratingField("headline");
    setGenerateError(null);
    setHeadlineSuggestions([]);

    try {
      const suggestions = await fetchAISuggestions("headline");
      setHeadlineSuggestions(suggestions);
    } catch (err) {
      setGenerateError(err instanceof Error ? err.message : "Netzwerkfehler bei der KI-Generierung");
    } finally {
      setGeneratingField(null);
    }
  };

  const handleGenerateSubheadline = async () => {
    setGeneratingField("subheadline");
    setGenerateError(null);
    setSubheadlineSuggestions([]);

    try {
      const suggestions = await fetchAISuggestions(
        "subheadline",
        banner.headline || undefined
      );
      setSubheadlineSuggestions(suggestions);
    } catch (err) {
      setGenerateError(err instanceof Error ? err.message : "Netzwerkfehler bei der KI-Generierung");
    } finally {
      setGeneratingField(null);
    }
  };

  const handleGenerateCta = async () => {
    setGeneratingField("cta");
    setGenerateError(null);
    setCtaSuggestions([]);

    try {
      const suggestions = await fetchAISuggestions("cta");
      setCtaSuggestions(suggestions);
    } catch (err) {
      setGenerateError(err instanceof Error ? err.message : "Netzwerkfehler bei der KI-Generierung");
    } finally {
      setGeneratingField(null);
    }
  };

  const handleGenerateAll = async () => {
    setGeneratingField("all");
    setGenerateError(null);
    setHeadlineSuggestions([]);
    setSubheadlineSuggestions([]);
    setCtaSuggestions([]);

    try {
      // Generate all three in parallel
      const [headlines, subheadlines, ctas] = await Promise.all([
        fetchAISuggestions("headline", undefined, 3),
        fetchAISuggestions("subheadline", banner.headline || undefined, 3),
        fetchAISuggestions("cta", undefined, 3),
      ]);

      setHeadlineSuggestions(headlines);
      setSubheadlineSuggestions(subheadlines);
      setCtaSuggestions(ctas);

      // Auto-apply the first suggestions
      setBanner({
        headline: headlines[0] || banner.headline,
        subheadline: subheadlines[0] || banner.subheadline,
        bannerCtaText: ctas[0] || banner.bannerCtaText,
      });
    } catch (err) {
      setGenerateError(err instanceof Error ? err.message : "Netzwerkfehler bei der KI-Generierung");
    } finally {
      setGeneratingField(null);
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Image className="h-5 w-5 text-primary" />
            <CardTitle>Banner & Hero</CardTitle>
          </div>
          <Button
            onClick={handleGenerateAll}
            disabled={isGenerating}
            size="sm"
          >
            {generatingField === "all" ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="mr-2 h-4 w-4" />
            )}
            Alles mit KI generieren
          </Button>
        </div>
        <CardDescription>
          Gestalte den Hero-Bereich deiner E-Mail mit Bild, Headline und
          Call-to-Action.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Global Error */}
        {generateError && (
          <div className="rounded-md border border-red-200 bg-red-50 p-3">
            <p className="text-sm text-red-600">{generateError}</p>
          </div>
        )}

        {/* Image URL */}
        <div className="space-y-2">
          <Label htmlFor="banner-image">Bild-URL</Label>
          <div className="flex gap-2">
            <Input
              id="banner-image"
              placeholder="https://example.com/banner.jpg"
              value={banner.imageUrl || ""}
              onChange={(e) => setBanner({ imageUrl: e.target.value })}
              className="flex-1"
            />
            <Button variant="outline" size="icon" disabled title="Upload kommt später">
              <Upload className="h-4 w-4" />
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            Gib eine Bild-URL ein. Upload-Funktion folgt in einer späteren
            Version.
          </p>
        </div>

        <Separator />

        {/* Headline */}
        <div className="space-y-2">
          <Label htmlFor="banner-headline">Headline</Label>
          <div className="flex gap-2">
            <Input
              id="banner-headline"
              placeholder="Deine Banner-Headline..."
              value={banner.headline}
              onChange={(e) => setBanner({ headline: e.target.value })}
              className="flex-1"
            />
            <Button
              variant="outline"
              onClick={handleGenerateHeadline}
              disabled={isGenerating}
              size="sm"
            >
              {generatingField === "headline" ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Wand2 className="mr-2 h-4 w-4" />
              )}
              KI generieren
            </Button>
          </div>

          {/* Headline Suggestions */}
          {headlineSuggestions.length > 0 && (
            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground">
                KI-Vorschläge (klicken zum Übernehmen):
              </Label>
              <div className="flex flex-wrap gap-2">
                {headlineSuggestions.map((suggestion, idx) => (
                  <Badge
                    key={idx}
                    variant="secondary"
                    className="cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors"
                    onClick={() => setBanner({ headline: suggestion })}
                  >
                    {suggestion}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Subheadline */}
        <div className="space-y-2">
          <Label htmlFor="banner-subheadline">Subheadline</Label>
          <div className="flex gap-2">
            <Input
              id="banner-subheadline"
              placeholder="Ergänzender Text unter der Headline..."
              value={banner.subheadline}
              onChange={(e) => setBanner({ subheadline: e.target.value })}
              className="flex-1"
            />
            <Button
              variant="outline"
              onClick={handleGenerateSubheadline}
              disabled={isGenerating}
              size="sm"
            >
              {generatingField === "subheadline" ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Wand2 className="mr-2 h-4 w-4" />
              )}
              KI generieren
            </Button>
          </div>

          {/* Subheadline Suggestions */}
          {subheadlineSuggestions.length > 0 && (
            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground">
                KI-Vorschläge (klicken zum Übernehmen):
              </Label>
              <div className="flex flex-wrap gap-2">
                {subheadlineSuggestions.map((suggestion, idx) => (
                  <Badge
                    key={idx}
                    variant="secondary"
                    className="cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors"
                    onClick={() => setBanner({ subheadline: suggestion })}
                  >
                    {suggestion}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </div>

        <Separator />

        {/* CTA */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label>Banner CTA</Label>
            <Button
              variant="outline"
              onClick={handleGenerateCta}
              disabled={isGenerating}
              size="sm"
            >
              {generatingField === "cta" ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Wand2 className="mr-2 h-4 w-4" />
              )}
              CTA generieren
            </Button>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="banner-cta-text" className="text-xs text-muted-foreground">
                Button-Text
              </Label>
              <Input
                id="banner-cta-text"
                placeholder="z.B. Jetzt entdecken"
                value={banner.bannerCtaText}
                onChange={(e) => setBanner({ bannerCtaText: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="banner-cta-url" className="text-xs text-muted-foreground">
                Button-URL
              </Label>
              <Input
                id="banner-cta-url"
                placeholder="https://example.com/landing"
                value={banner.bannerCtaUrl}
                onChange={(e) => setBanner({ bannerCtaUrl: e.target.value })}
              />
            </div>
          </div>

          {/* CTA Suggestions */}
          {ctaSuggestions.length > 0 && (
            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground">
                KI-Vorschläge (klicken zum Übernehmen):
              </Label>
              <div className="flex flex-wrap gap-2">
                {ctaSuggestions.map((suggestion, idx) => (
                  <Badge
                    key={idx}
                    variant="secondary"
                    className="cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors"
                    onClick={() => setBanner({ bannerCtaText: suggestion })}
                  >
                    {suggestion}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </div>

        <Separator />

        {/* Preview */}
        <div className="space-y-3">
          <Label className="flex items-center gap-2">
            <Eye className="h-4 w-4" />
            Vorschau
          </Label>
          <div
            className="relative overflow-hidden rounded-lg border bg-muted"
            style={{ minHeight: 200 }}
          >
            {banner.imageUrl ? (
              <div className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={banner.imageUrl}
                  alt="Banner Vorschau"
                  className="w-full h-auto max-h-[300px] object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = "none";
                  }}
                />
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 p-6 text-center">
                  {banner.headline && (
                    <h2 className="text-2xl font-bold text-white drop-shadow-lg mb-2">
                      {banner.headline}
                    </h2>
                  )}
                  {banner.subheadline && (
                    <p className="text-sm text-white/90 drop-shadow mb-4">
                      {banner.subheadline}
                    </p>
                  )}
                  {banner.bannerCtaText && (
                    <span className="inline-block rounded bg-white px-4 py-2 text-sm font-medium text-black">
                      {banner.bannerCtaText}
                    </span>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-[200px] bg-gradient-to-br from-muted to-muted-foreground/10 p-6 text-center">
                {banner.headline ? (
                  <>
                    <h2 className="text-2xl font-bold mb-2">
                      {banner.headline}
                    </h2>
                    {banner.subheadline && (
                      <p className="text-sm text-muted-foreground mb-4">
                        {banner.subheadline}
                      </p>
                    )}
                    {banner.bannerCtaText && (
                      <span className="inline-block rounded bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">
                        {banner.bannerCtaText}
                      </span>
                    )}
                  </>
                ) : (
                  <div className="flex flex-col items-center gap-2 text-muted-foreground">
                    <Image className="h-10 w-10" />
                    <p className="text-sm">
                      Fülle die Felder oben aus, um eine Vorschau zu sehen
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
