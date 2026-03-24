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
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  MousePointerClick,
  Plus,
  Trash2,
  Loader2,
  Wand2,
  Sparkles,
  Link,
  Eye,
} from "lucide-react";

interface CTA {
  text: string;
  url: string;
  type: "primary" | "secondary";
}

export default function StepCTAs() {
  const { ctas: ctasData, setCTAs, brand, purpose } = useCampaignStore();
  const ctas = ctasData?.ctas ?? [];

  const [loadingAI, setLoadingAI] = useState(false);
  const [ctaSuggestions, setCtaSuggestions] = useState<string[]>([]);
  const [autoUtm, setAutoUtm] = useState(ctasData?.autoUtm ?? false);
  const [utmParams, setUtmParams] = useState<{
    utm_source: string;
    utm_medium: string;
    utm_campaign: string;
  }>({
    utm_source: "klaviyo",
    utm_medium: "email",
    utm_campaign: purpose?.campaignType ?? "",
  });

  const addCTA = () => {
    setCTAs({ ctas: [...ctas, { text: "", url: "", type: "primary" }] });
  };

  const removeCTA = (index: number) => {
    setCTAs({ ctas: ctas.filter((_: CTA, i: number) => i !== index) });
  };

  const updateCTA = (index: number, field: keyof CTA, value: string) => {
    const updated = ctas.map((cta: CTA, i: number) =>
      i === index ? { ...cta, [field]: value } : cta
    );
    setCTAs({ ctas: updated });
  };

  const generateCTAs = async () => {
    setLoadingAI(true);
    try {
      const response = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "cta",
          brand,
          purpose,
        }),
      });

      if (!response.ok) throw new Error("Fehler bei der KI-Generierung");

      const data = await response.json();
      setCtaSuggestions(data.suggestions ?? []);
    } catch (error) {
      console.error("AI CTA generation error:", error);
    } finally {
      setLoadingAI(false);
    }
  };

  const applySuggestion = (suggestion: string) => {
    if (ctas.length === 0) {
      setCTAs({ ctas: [{ text: suggestion, url: "", type: "primary" }] });
    } else {
      const updated = ctas.map((cta: CTA, i: number) =>
        i === 0 ? { ...cta, text: suggestion } : cta
      );
      setCTAs({ ctas: updated });
    }
  };

  const buildFullUrl = (baseUrl: string) => {
    if (!autoUtm || !baseUrl) return baseUrl;
    try {
      const url = new URL(
        baseUrl.startsWith("http") ? baseUrl : `https://${baseUrl}`
      );
      if (utmParams.utm_source)
        url.searchParams.set("utm_source", utmParams.utm_source);
      if (utmParams.utm_medium)
        url.searchParams.set("utm_medium", utmParams.utm_medium);
      if (utmParams.utm_campaign)
        url.searchParams.set("utm_campaign", utmParams.utm_campaign);
      return url.toString();
    } catch {
      return baseUrl;
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MousePointerClick className="h-5 w-5" />
            Call-to-Actions
          </CardTitle>
          <CardDescription>
            Definiere die Buttons und Links in deiner E-Mail.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* AI Generation */}
          <div className="space-y-3">
            <Button
              variant="outline"
              onClick={generateCTAs}
              disabled={loadingAI}
            >
              {loadingAI ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : (
                <Wand2 className="h-4 w-4 mr-2" />
              )}
              KI CTA-Texte generieren
            </Button>

            {ctaSuggestions.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">
                  KI-Vorschläge (klicken zum Übernehmen):
                </p>
                <div className="flex flex-wrap gap-2">
                  {ctaSuggestions.map((suggestion, idx) => (
                    <Badge
                      key={idx}
                      variant="secondary"
                      className="cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors"
                      onClick={() => applySuggestion(suggestion)}
                    >
                      <Sparkles className="h-3 w-3 mr-1" />
                      {suggestion}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>

          <Separator />

          {/* CTA List */}
          <div className="space-y-4">
            {ctas.map((cta: CTA, index: number) => (
              <div
                key={index}
                className="border rounded-lg p-4 space-y-3 relative"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">
                    CTA {index + 1}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeCTA(index)}
                    className="text-destructive hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <Label>Button-Text</Label>
                    <Input
                      placeholder="z.B. Jetzt kaufen"
                      value={cta.text}
                      onChange={(e) =>
                        updateCTA(index, "text", e.target.value)
                      }
                    />
                  </div>
                  <div className="space-y-1">
                    <Label>URL</Label>
                    <Input
                      placeholder="https://..."
                      value={cta.url}
                      onChange={(e) =>
                        updateCTA(index, "url", e.target.value)
                      }
                    />
                  </div>
                  <div className="space-y-1">
                    <Label>Typ</Label>
                    <Select
                      value={cta.type}
                      onValueChange={(value) =>
                        updateCTA(index, "type", value ?? "primary")
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="primary">Primär</SelectItem>
                        <SelectItem value="secondary">Sekundär</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            ))}

            <Button variant="outline" onClick={addCTA} className="w-full">
              <Plus className="h-4 w-4 mr-2" />
              CTA hinzufügen
            </Button>
          </div>

          <Separator />

          {/* Auto UTM */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="auto-utm"
                checked={autoUtm}
                onChange={(e) => { setAutoUtm(e.target.checked); setCTAs({ autoUtm: e.target.checked }); }}
                className="h-4 w-4 rounded border-gray-300"
              />
              <Label htmlFor="auto-utm" className="flex items-center gap-2">
                <Link className="h-4 w-4" />
                Auto UTM-Parameter
              </Label>
            </div>

            {autoUtm && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pl-7">
                <div className="space-y-1">
                  <Label htmlFor="utm-source">utm_source</Label>
                  <Input
                    id="utm-source"
                    value={utmParams.utm_source}
                    onChange={(e) =>
                      setUtmParams({ ...utmParams, utm_source: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="utm-medium">utm_medium</Label>
                  <Input
                    id="utm-medium"
                    value={utmParams.utm_medium}
                    onChange={(e) =>
                      setUtmParams({ ...utmParams, utm_medium: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="utm-campaign">utm_campaign</Label>
                  <Input
                    id="utm-campaign"
                    value={utmParams.utm_campaign}
                    onChange={(e) =>
                      setUtmParams({
                        ...utmParams,
                        utm_campaign: e.target.value,
                      })
                    }
                  />
                </div>
              </div>
            )}
          </div>

          <Separator />

          {/* CTA Preview */}
          {ctas.length > 0 && (
            <div className="space-y-3">
              <Label className="flex items-center gap-2">
                <Eye className="h-4 w-4" />
                Button-Vorschau
              </Label>
              <div className="border rounded-lg p-6 bg-muted/30 flex flex-wrap gap-3 justify-center">
                {ctas.map((cta: CTA, index: number) => (
                  <div key={index} className="text-center space-y-1">
                    <button
                      className={`px-6 py-3 rounded-md font-medium text-sm transition-colors ${
                        cta.type === "primary"
                          ? "bg-primary text-primary-foreground hover:bg-primary/90"
                          : "border border-primary text-primary bg-transparent hover:bg-primary/10"
                      }`}
                      disabled
                    >
                      {cta.text || "Button Text"}
                    </button>
                    {autoUtm && cta.url && (
                      <p className="text-xs text-muted-foreground max-w-xs truncate">
                        {buildFullUrl(cta.url)}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
