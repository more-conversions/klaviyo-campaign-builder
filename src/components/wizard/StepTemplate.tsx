"use client";

import { useEffect, useState } from "react";
import { useCampaignStore } from "@/store/campaign-store";
import type { KlaviyoTemplate } from "@/types";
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
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Layout,
  Loader2,
  Plus,
  CheckCircle,
  RefreshCw,
  FileText,
} from "lucide-react";

export default function StepTemplate() {
  const { template, setTemplate, brand } = useCampaignStore();

  const [templates, setTemplates] = useState<KlaviyoTemplate[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchTemplates = async () => {
    if (!brand.klaviyoApiKey) return;

    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch(
        `/api/klaviyo/templates?apiKey=${encodeURIComponent(brand.klaviyoApiKey)}`
      );
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Fehler beim Laden der Templates");
        return;
      }

      setTemplates(Array.isArray(data) ? data : []);
    } catch {
      setError("Netzwerkfehler beim Laden der Templates");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (brand.klaviyoApiKey && template.mode === "existing") {
      fetchTemplates();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [brand.klaviyoApiKey, template.mode]);

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return "Unbekannt";
    try {
      return new Date(dateStr).toLocaleDateString("de-DE", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      });
    } catch {
      return "Unbekannt";
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Layout className="h-5 w-5 text-primary" />
          <CardTitle>Template</CardTitle>
        </div>
        <CardDescription>
          W\u00e4hle ein bestehendes Template oder erstelle ein neues f\u00fcr deine
          Kampagne.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Mode Selection */}
        <div className="space-y-3">
          <Label>Modus</Label>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() =>
                setTemplate({ mode: "existing", templateName: undefined })
              }
              className={`flex flex-col items-center gap-2 rounded-lg border p-6 text-center transition-all hover:bg-accent ${
                template.mode === "existing"
                  ? "ring-2 ring-primary border-primary bg-primary/5"
                  : "border-border"
              }`}
            >
              <FileText
                className={`h-8 w-8 ${
                  template.mode === "existing"
                    ? "text-primary"
                    : "text-muted-foreground"
                }`}
              />
              <span className="font-medium">
                Bestehendes Template verwenden
              </span>
              <span className="text-xs text-muted-foreground">
                W\u00e4hle ein bereits vorhandenes Klaviyo-Template aus
              </span>
            </button>

            <button
              type="button"
              onClick={() =>
                setTemplate({
                  mode: "new",
                  selectedTemplateId: undefined,
                })
              }
              className={`flex flex-col items-center gap-2 rounded-lg border p-6 text-center transition-all hover:bg-accent ${
                template.mode === "new"
                  ? "ring-2 ring-primary border-primary bg-primary/5"
                  : "border-border"
              }`}
            >
              <Plus
                className={`h-8 w-8 ${
                  template.mode === "new"
                    ? "text-primary"
                    : "text-muted-foreground"
                }`}
              />
              <span className="font-medium">Neues Template erstellen</span>
              <span className="text-xs text-muted-foreground">
                Erstelle ein komplett neues Template f\u00fcr diese Kampagne
              </span>
            </button>
          </div>
        </div>

        <Separator />

        {/* Existing Template Selection */}
        {template.mode === "existing" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>
                Verf\u00fcgbare Templates ({templates.length})
              </Label>
              <Button
                variant="ghost"
                size="sm"
                onClick={fetchTemplates}
                disabled={isLoading || !brand.klaviyoApiKey}
              >
                <RefreshCw className="mr-2 h-4 w-4" />
                Aktualisieren
              </Button>
            </div>

            {!brand.klaviyoApiKey && (
              <p className="text-sm text-muted-foreground">
                Bitte zuerst einen Klaviyo API Key im Brand-Setup eingeben.
              </p>
            )}

            {error && <p className="text-sm text-red-600">{error}</p>}

            {isLoading && (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                <span className="ml-2 text-sm text-muted-foreground">
                  Templates werden geladen...
                </span>
              </div>
            )}

            {!isLoading && brand.klaviyoApiKey && (
              <>
                {templates.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    Keine Templates gefunden.
                  </p>
                ) : (
                  <ScrollArea className="h-[320px]">
                    <div className="grid grid-cols-1 gap-3 pr-4 sm:grid-cols-2 lg:grid-cols-3">
                      {templates.map((tpl) => {
                        const isSelected =
                          template.selectedTemplateId === tpl.id;
                        return (
                          <button
                            key={tpl.id}
                            type="button"
                            onClick={() =>
                              setTemplate({ selectedTemplateId: tpl.id })
                            }
                            className={`flex flex-col items-start gap-2 rounded-lg border p-4 text-left transition-all hover:bg-accent ${
                              isSelected
                                ? "ring-2 ring-primary border-primary bg-primary/5"
                                : "border-border"
                            }`}
                          >
                            <div className="flex w-full items-center justify-between">
                              <span className="font-medium text-sm truncate max-w-[180px]">
                                {tpl.name}
                              </span>
                              {isSelected && (
                                <CheckCircle className="h-4 w-4 text-primary flex-shrink-0" />
                              )}
                            </div>
                            <span className="text-xs text-muted-foreground">
                              Aktualisiert: {formatDate(tpl.updatedAt)}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </ScrollArea>
                )}
              </>
            )}

            {template.selectedTemplateId && (
              <div className="flex items-center gap-2">
                <Badge variant="default">
                  <CheckCircle className="mr-1 h-3 w-3" />
                  Template ausgew\u00e4hlt
                </Badge>
                <span className="text-xs text-muted-foreground">
                  ID: {template.selectedTemplateId}
                </span>
              </div>
            )}
          </div>
        )}

        {/* New Template */}
        {template.mode === "new" && (
          <div className="space-y-3">
            <Label htmlFor="template-name">Template-Name</Label>
            <Input
              id="template-name"
              placeholder="z.B. Newsletter M\u00e4rz 2026"
              value={template.templateName || ""}
              onChange={(e) => setTemplate({ templateName: e.target.value })}
            />
            <p className="text-xs text-muted-foreground">
              Das Template wird beim Erstellen der Kampagne automatisch in
              Klaviyo angelegt.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
