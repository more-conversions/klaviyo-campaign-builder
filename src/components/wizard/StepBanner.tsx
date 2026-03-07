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
} from "lucide-react";

export default function StepBanner() {
  const { banner, setBanner, brand, purpose } = useCampaignStore();

  const [isGenerating, setIsGenerating] = useState(false);
  const [headlineSuggestions, setHeadlineSuggestions] = useState<string[]>([]);
  const [generateError, setGenerateError] = useState<string | null>(null);

  const handleGenerateHeadline = async () => {
    setIsGenerating(true);
    setGenerateError(null);
    setHeadlineSuggestions([]);

    try {
      const res = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "headline",
          context: {
            campaignType: purpose.campaignType,
            brandName: brand.name,
            tonality: brand.tonality,
            goal: purpose.customGoal,
          },
          count: 5,
          provider: brand.llmProvider,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setGenerateError(data.error || "Fehler bei der KI-Generierung");
        return;
      }

      setHeadlineSuggestions(data.suggestions || []);
    } catch {
      setGenerateError("Netzwerkfehler bei der KI-Generierung");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Image className="h-5 w-5 text-primary" />
          <CardTitle>Banner & Hero</CardTitle>
        </div>
        <CardDescription>
          Gestalte den Hero-Bereich deiner E-Mail mit Bild, Headline und
          Call-to-Action.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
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
            <Button variant="outline" size="icon" disabled title="Upload kommt sp\u00e4ter">
              <Upload className="h-4 w-4" />
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            Gib eine Bild-URL ein. Upload-Funktion folgt in einer sp\u00e4teren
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
            >
              {isGenerating ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Wand2 className="mr-2 h-4 w-4" />
              )}
              KI generieren
            </Button>
          </div>

          {generateError && (
            <p className="text-sm text-red-600">{generateError}</p>
          )}

          {/* AI Suggestions */}
          {headlineSuggestions.length > 0 && (
            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground">
                KI-Vorschl\u00e4ge (klicken zum \u00dcbernehmen):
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
          <Input
            id="banner-subheadline"
            placeholder="Erg\u00e4nzender Text unter der Headline..."
            value={banner.subheadline}
            onChange={(e) => setBanner({ subheadline: e.target.value })}
          />
        </div>

        <Separator />

        {/* CTA */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="banner-cta-text">Banner CTA Text</Label>
            <Input
              id="banner-cta-text"
              placeholder="z.B. Jetzt entdecken"
              value={banner.bannerCtaText}
              onChange={(e) => setBanner({ bannerCtaText: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="banner-cta-url">Banner CTA URL</Label>
            <Input
              id="banner-cta-url"
              placeholder="https://example.com/landing"
              value={banner.bannerCtaUrl}
              onChange={(e) => setBanner({ bannerCtaUrl: e.target.value })}
            />
          </div>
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
                      F\u00fclle die Felder oben aus, um eine Vorschau zu sehen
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
