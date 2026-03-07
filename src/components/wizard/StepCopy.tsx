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
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { FileText, Sparkles, Loader2, Wand2 } from "lucide-react";

type AiFieldType = "subject_line" | "preview_text" | "body_copy";

export default function StepCopy() {
  const { copy, setCopy, brand, purpose } = useCampaignStore();

  const [loadingField, setLoadingField] = useState<AiFieldType | null>(null);
  const [suggestions, setSuggestions] = useState<
    Record<AiFieldType, string[]>
  >({
    subject_line: [],
    preview_text: [],
    body_copy: [],
  });
  const [abVariants, setAbVariants] = useState<string[]>([]);

  const generateAI = async (type: AiFieldType) => {
    setLoadingField(type);
    try {
      const response = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type,
          brand,
          purpose,
          context: {
            subjectLine: copy.subjectLine,
            previewText: copy.previewText,
            heroText: copy.heroText,
            mainContent: copy.mainContent,
          },
        }),
      });

      if (!response.ok) throw new Error("Fehler bei der KI-Generierung");

      const data = await response.json();
      const newSuggestions = data.suggestions ?? [];

      setSuggestions((prev) => ({
        ...prev,
        [type]: newSuggestions,
      }));

      if (type === "subject_line" && data.abVariants) {
        setAbVariants(data.abVariants);
      }
    } catch (error) {
      console.error("AI generation error:", error);
    } finally {
      setLoadingField(null);
    }
  };

  const applySuggestion = (type: AiFieldType, value: string) => {
    switch (type) {
      case "subject_line":
        setCopy({ ...copy, subjectLine: value });
        break;
      case "preview_text":
        setCopy({ ...copy, previewText: value });
        break;
      case "body_copy":
        setCopy({ ...copy, mainContent: value });
        break;
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            E-Mail Copy
          </CardTitle>
          <CardDescription>
            Schreibe die Texte für deine E-Mail oder lass sie von der KI
            generieren.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Subject Line */}
          <div className="space-y-2">
            <Label htmlFor="subject-line">Betreffzeile</Label>
            <div className="flex gap-2">
              <Input
                id="subject-line"
                placeholder="z.B. Dein exklusives Angebot wartet..."
                value={copy.subjectLine}
                onChange={(e) =>
                  setCopy({ ...copy, subjectLine: e.target.value })
                }
              />
              <Button
                variant="outline"
                size="sm"
                onClick={() => generateAI("subject_line")}
                disabled={loadingField === "subject_line"}
                className="shrink-0"
              >
                {loadingField === "subject_line" ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-1" />
                ) : (
                  <Wand2 className="h-4 w-4 mr-1" />
                )}
                KI generieren
              </Button>
            </div>

            {suggestions.subject_line.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">
                  KI-Vorschläge (klicken zum Übernehmen):
                </p>
                <div className="flex flex-wrap gap-2">
                  {suggestions.subject_line.map((suggestion, idx) => (
                    <Badge
                      key={idx}
                      variant="secondary"
                      className="cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors"
                      onClick={() =>
                        applySuggestion("subject_line", suggestion)
                      }
                    >
                      <Sparkles className="h-3 w-3 mr-1" />
                      {suggestion}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* A/B Variants */}
          {abVariants.length > 0 && (
            <div className="space-y-2">
              <Separator />
              <Label>A/B Varianten</Label>
              <p className="text-sm text-muted-foreground">
                Teste verschiedene Betreffzeilen gegeneinander:
              </p>
              <div className="grid gap-2">
                {abVariants.map((variant, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-2 p-2 border rounded-md"
                  >
                    <Badge variant="outline" className="shrink-0">
                      Variante {String.fromCharCode(65 + idx)}
                    </Badge>
                    <span className="text-sm">{variant}</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="ml-auto shrink-0"
                      onClick={() =>
                        applySuggestion("subject_line", variant)
                      }
                    >
                      Übernehmen
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <Separator />

          {/* Preview Text */}
          <div className="space-y-2">
            <Label htmlFor="preview-text">Vorschautext</Label>
            <div className="flex gap-2">
              <Input
                id="preview-text"
                placeholder="Kurzer Text, der im Posteingang angezeigt wird..."
                value={copy.previewText}
                onChange={(e) =>
                  setCopy({ ...copy, previewText: e.target.value })
                }
              />
              <Button
                variant="outline"
                size="sm"
                onClick={() => generateAI("preview_text")}
                disabled={loadingField === "preview_text"}
                className="shrink-0"
              >
                {loadingField === "preview_text" ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-1" />
                ) : (
                  <Wand2 className="h-4 w-4 mr-1" />
                )}
                KI generieren
              </Button>
            </div>

            {suggestions.preview_text.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">
                  KI-Vorschläge:
                </p>
                <div className="flex flex-wrap gap-2">
                  {suggestions.preview_text.map((suggestion, idx) => (
                    <Badge
                      key={idx}
                      variant="secondary"
                      className="cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors"
                      onClick={() =>
                        applySuggestion("preview_text", suggestion)
                      }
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

          {/* Hero Text */}
          <div className="space-y-2">
            <Label htmlFor="hero-text">Hero Text</Label>
            <Textarea
              id="hero-text"
              placeholder="Hauptüberschrift der E-Mail..."
              value={copy.heroText}
              onChange={(e) =>
                setCopy({ ...copy, heroText: e.target.value })
              }
              rows={2}
            />
          </div>

          <Separator />

          {/* Main Content */}
          <div className="space-y-2">
            <Label htmlFor="main-content">Hauptinhalt</Label>
            <div className="flex items-center gap-2 mb-1">
              <Button
                variant="outline"
                size="sm"
                onClick={() => generateAI("body_copy")}
                disabled={loadingField === "body_copy"}
              >
                {loadingField === "body_copy" ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-1" />
                ) : (
                  <Wand2 className="h-4 w-4 mr-1" />
                )}
                KI generieren
              </Button>
            </div>
            <Textarea
              id="main-content"
              placeholder="Der Haupttext deiner E-Mail..."
              value={copy.mainContent}
              onChange={(e) =>
                setCopy({ ...copy, mainContent: e.target.value })
              }
              rows={6}
            />

            {suggestions.body_copy.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">
                  KI-Vorschläge:
                </p>
                <div className="flex flex-wrap gap-2">
                  {suggestions.body_copy.map((suggestion, idx) => (
                    <Badge
                      key={idx}
                      variant="secondary"
                      className="cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors max-w-full"
                      onClick={() => applySuggestion("body_copy", suggestion)}
                    >
                      <Sparkles className="h-3 w-3 mr-1 shrink-0" />
                      <span className="truncate">{suggestion}</span>
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>

          <Separator />

          {/* Supporting Content */}
          <div className="space-y-2">
            <Label htmlFor="supporting-content">Ergänzender Inhalt</Label>
            <Textarea
              id="supporting-content"
              placeholder="Zusätzliche Informationen, PS-Zeile, etc..."
              value={copy.supportingContent}
              onChange={(e) =>
                setCopy({ ...copy, supportingContent: e.target.value })
              }
              rows={3}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
