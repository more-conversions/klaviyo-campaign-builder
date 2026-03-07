"use client";

import { useEffect, useState } from "react";
import { useCampaignStore } from "@/store/campaign-store";
import type { KlaviyoList } from "@/types";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Users,
  Loader2,
  Plus,
  Trash2,
  RefreshCw,
  CheckCircle,
  X,
} from "lucide-react";

export default function StepAudience() {
  const { audience, setAudience, brand } = useCampaignStore();

  const [availableAudiences, setAvailableAudiences] = useState<KlaviyoList[]>(
    []
  );
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchAudiences = async () => {
    if (!brand.klaviyoApiKey) return;

    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch(
        `/api/klaviyo/lists?apiKey=${encodeURIComponent(brand.klaviyoApiKey)}`
      );
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Fehler beim Laden der Zielgruppen");
        return;
      }

      setAvailableAudiences(Array.isArray(data) ? data : []);
    } catch {
      setError("Netzwerkfehler beim Laden der Zielgruppen");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (brand.klaviyoApiKey) {
      fetchAudiences();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [brand.klaviyoApiKey]);

  const isIncluded = (id: string) =>
    audience.includedAudiences.some((a) => a.id === id);

  const isExcluded = (id: string) =>
    audience.excludedAudiences.some((a) => a.id === id);

  const toggleInclude = (item: KlaviyoList) => {
    if (isIncluded(item.id)) {
      setAudience({
        includedAudiences: audience.includedAudiences.filter(
          (a) => a.id !== item.id
        ),
      });
    } else {
      // Remove from excluded if present
      const newExcluded = audience.excludedAudiences.filter(
        (a) => a.id !== item.id
      );
      setAudience({
        includedAudiences: [...audience.includedAudiences, item],
        excludedAudiences: newExcluded,
      });
    }
  };

  const toggleExclude = (item: KlaviyoList) => {
    if (isExcluded(item.id)) {
      setAudience({
        excludedAudiences: audience.excludedAudiences.filter(
          (a) => a.id !== item.id
        ),
      });
    } else {
      // Remove from included if present
      const newIncluded = audience.includedAudiences.filter(
        (a) => a.id !== item.id
      );
      setAudience({
        excludedAudiences: [...audience.excludedAudiences, item],
        includedAudiences: newIncluded,
      });
    }
  };

  const removeIncluded = (id: string) => {
    setAudience({
      includedAudiences: audience.includedAudiences.filter((a) => a.id !== id),
    });
  };

  const removeExcluded = (id: string) => {
    setAudience({
      excludedAudiences: audience.excludedAudiences.filter((a) => a.id !== id),
    });
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Users className="h-5 w-5 text-primary" />
          <CardTitle>Zielgruppe</CardTitle>
        </div>
        <CardDescription>
          W\u00e4hle die Listen und Segmente, an die deine Kampagne gesendet werden
          soll.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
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
              Zielgruppen werden geladen...
            </span>
          </div>
        )}

        {!isLoading && brand.klaviyoApiKey && (
          <>
            {/* Refresh button */}
            <div className="flex justify-end">
              <Button
                variant="ghost"
                size="sm"
                onClick={fetchAudiences}
                disabled={isLoading}
              >
                <RefreshCw className="mr-2 h-4 w-4" />
                Aktualisieren
              </Button>
            </div>

            {/* Available Audiences */}
            <div className="space-y-3">
              <Label>
                Verf\u00fcgbare Listen & Segmente ({availableAudiences.length})
              </Label>
              {availableAudiences.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Keine Listen oder Segmente gefunden.
                </p>
              ) : (
                <ScrollArea className="h-[200px]">
                  <div className="space-y-2 pr-4">
                    {availableAudiences.map((item) => {
                      const included = isIncluded(item.id);
                      const excluded = isExcluded(item.id);

                      return (
                        <div
                          key={item.id}
                          className={`flex items-center justify-between rounded-lg border p-3 transition-all ${
                            included
                              ? "border-green-300 bg-green-50 dark:border-green-700 dark:bg-green-950"
                              : excluded
                                ? "border-red-300 bg-red-50 dark:border-red-700 dark:bg-red-950"
                                : "border-border"
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium">
                              {item.name}
                            </span>
                            <Badge
                              variant="outline"
                              className="text-xs capitalize"
                            >
                              {item.type === "list" ? "Liste" : "Segment"}
                            </Badge>
                            {item.profileCount !== undefined && (
                              <span className="text-xs text-muted-foreground">
                                {item.profileCount.toLocaleString("de-DE")}{" "}
                                Profile
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-1">
                            <Button
                              variant={included ? "default" : "outline"}
                              size="sm"
                              onClick={() => toggleInclude(item)}
                              className="h-7 text-xs"
                            >
                              {included ? (
                                <CheckCircle className="mr-1 h-3 w-3" />
                              ) : (
                                <Plus className="mr-1 h-3 w-3" />
                              )}
                              Einschlie\u00dfen
                            </Button>
                            <Button
                              variant={excluded ? "destructive" : "outline"}
                              size="sm"
                              onClick={() => toggleExclude(item)}
                              className="h-7 text-xs"
                            >
                              {excluded ? (
                                <X className="mr-1 h-3 w-3" />
                              ) : (
                                <Trash2 className="mr-1 h-3 w-3" />
                              )}
                              Ausschlie\u00dfen
                            </Button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </ScrollArea>
              )}
            </div>

            <Separator />

            {/* Selected Audiences Summary */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {/* Included */}
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  Eingeschlossen ({audience.includedAudiences.length})
                </Label>
                {audience.includedAudiences.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    Keine Zielgruppen ausgew\u00e4hlt
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {audience.includedAudiences.map((item) => (
                      <Badge
                        key={item.id}
                        variant="default"
                        className="cursor-pointer"
                        onClick={() => removeIncluded(item.id)}
                      >
                        {item.name}
                        <X className="ml-1 h-3 w-3" />
                      </Badge>
                    ))}
                  </div>
                )}
              </div>

              {/* Excluded */}
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <X className="h-4 w-4 text-red-600" />
                  Ausgeschlossen ({audience.excludedAudiences.length})
                </Label>
                {audience.excludedAudiences.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    Keine Ausschl\u00fcsse
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {audience.excludedAudiences.map((item) => (
                      <Badge
                        key={item.id}
                        variant="destructive"
                        className="cursor-pointer"
                        onClick={() => removeExcluded(item.id)}
                      >
                        {item.name}
                        <X className="ml-1 h-3 w-3" />
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
