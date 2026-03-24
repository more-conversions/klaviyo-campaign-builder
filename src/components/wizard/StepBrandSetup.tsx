"use client";

import { useState, useEffect, useCallback } from "react";
import { useCampaignStore } from "@/store/campaign-store";
import type { LLMProvider, BrandRecord } from "@/types";
import Link from "next/link";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
  Settings,
  Loader2,
  CheckCircle,
  RefreshCw,
  Zap,
  X,
  Building2,
  PenLine,
  ExternalLink,
} from "lucide-react";

const TONALITY_OPTIONS = [
  { value: "professionell", label: "Professionell" },
  { value: "locker", label: "Locker" },
  { value: "humorvoll", label: "Humorvoll" },
  { value: "luxurioes", label: "Luxuriös" },
  { value: "minimalistisch", label: "Minimalistisch" },
  { value: "energetisch", label: "Energetisch" },
];

type EntryMode = "saved" | "manual";

export default function StepBrandSetup() {
  const { brand, setBrand, isSyncing, setSyncing } = useCampaignStore();

  // Entry mode
  const [mode, setMode] = useState<EntryMode>(brand.brandId ? "saved" : "saved");
  const [savedBrands, setSavedBrands] = useState<BrandRecord[]>([]);
  const [isLoadingBrands, setIsLoadingBrands] = useState(true);

  // Validation
  const [validationState, setValidationState] = useState<
    "idle" | "loading" | "valid" | "invalid"
  >("idle");
  const [validationError, setValidationError] = useState<string | null>(null);

  // Sync
  const [syncCount, setSyncCount] = useState<number | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);

  const slugify = (text: string) =>
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

  const fetchBrands = useCallback(async () => {
    try {
      const res = await fetch("/api/brands");
      if (res.ok) {
        const data = await res.json();
        setSavedBrands(data);
        // If no saved brands, default to manual mode
        if (data.length === 0 && !brand.brandId) {
          setMode("manual");
        }
      }
    } catch {
      // Silently fail - user can still use manual mode
    } finally {
      setIsLoadingBrands(false);
    }
  }, [brand.brandId]);

  useEffect(() => {
    fetchBrands();
  }, [fetchBrands]);

  const handleSelectBrand = async (brandId: string) => {
    if (!brandId) return;

    try {
      const res = await fetch(`/api/brands/${brandId}`);
      if (!res.ok) throw new Error();
      const data = await res.json();

      setBrand({
        brandId: data.id,
        name: data.name,
        tonality: data.tonality || "",
        targetAudience: data.targetAudience || "",
        klaviyoApiKey: data.klaviyoApiKey,
        llmProvider: (data.llmProvider as LLMProvider) || "openai",
        syncedAt: data.syncedAt || undefined,
      });
      setValidationState("idle");
      setValidationError(null);
      setSyncCount(null);
      setSyncError(null);
    } catch {
      // Ignore - user can retry
    }
  };

  const handleValidateApiKey = async () => {
    if (!brand.klaviyoApiKey) return;

    setValidationState("loading");
    setValidationError(null);

    try {
      // If we have a saved brand, validate via the brand endpoint
      if (brand.brandId) {
        const res = await fetch(`/api/brands/${brand.brandId}/validate`, {
          method: "POST",
        });
        const data = await res.json();
        setValidationState(data.valid ? "valid" : "invalid");
        if (!data.valid) setValidationError("Ungültiger API Key");
        return;
      }

      // Manual mode: validate directly
      const res = await fetch("/api/klaviyo/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ apiKey: brand.klaviyoApiKey }),
      });

      const data = await res.json();

      if (!res.ok) {
        setValidationState("invalid");
        setValidationError(data.error || "Validierung fehlgeschlagen");
        return;
      }

      setValidationState(data.valid ? "valid" : "invalid");
      if (!data.valid) {
        setValidationError("Ungültiger API Key");
      }
    } catch {
      setValidationState("invalid");
      setValidationError("Netzwerkfehler bei der Validierung");
    }
  };

  const handleSync = async () => {
    if (!brand.klaviyoApiKey || !brand.name) return;

    setSyncing(true);
    setSyncError(null);
    setSyncCount(null);

    try {
      const res = await fetch("/api/klaviyo/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          apiKey: brand.klaviyoApiKey,
          brandSlug: slugify(brand.name),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setSyncError(data.error || "Synchronisierung fehlgeschlagen");
        return;
      }

      const now = new Date().toISOString();
      setSyncCount(data.synced);
      setBrand({ syncedAt: now });

      // Persist syncedAt to DB if using a saved brand
      if (brand.brandId) {
        await fetch(`/api/brands/${brand.brandId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ syncedAt: now }),
        });
      }
    } catch {
      setSyncError("Netzwerkfehler bei der Synchronisierung");
    } finally {
      setSyncing(false);
    }
  };

  const isSavedMode = mode === "saved";

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Settings className="h-5 w-5 text-primary" />
          <CardTitle>Brand & Setup</CardTitle>
        </div>
        <CardDescription>
          Konfiguriere deine Marke und verbinde deinen Klaviyo-Account.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Mode Toggle */}
        <div className="flex items-center gap-2 p-1 bg-muted rounded-lg w-fit">
          <button
            type="button"
            onClick={() => setMode("saved")}
            className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${
              isSavedMode
                ? "bg-white text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Building2 className="w-4 h-4" />
            Gespeicherte Brand
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("manual");
              setBrand({ brandId: undefined });
            }}
            className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${
              !isSavedMode
                ? "bg-white text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <PenLine className="w-4 h-4" />
            Manuell eingeben
          </button>
        </div>

        {/* Saved Brand Selector */}
        {isSavedMode && (
          <div className="space-y-3">
            {isLoadingBrands ? (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="w-4 h-4 animate-spin" />
                Brands laden...
              </div>
            ) : savedBrands.length === 0 ? (
              <div className="rounded-lg border border-dashed p-6 text-center">
                <Building2 className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm text-muted-foreground mb-3">
                  Noch keine Brands gespeichert.
                </p>
                <div className="flex gap-2 justify-center">
                  <Link href="/brands">
                    <Button variant="outline" size="sm" className="gap-1">
                      <ExternalLink className="w-3 h-3" />
                      Brands verwalten
                    </Button>
                  </Link>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setMode("manual")}
                  >
                    Manuell eingeben
                  </Button>
                </div>
              </div>
            ) : (
              <>
                <div className="space-y-2">
                  <Label>Brand auswählen</Label>
                  <Select
                    value={brand.brandId || ""}
                    onValueChange={(value) => handleSelectBrand(value ?? "")}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Brand auswählen...">
                        {brand.brandId
                          ? savedBrands.find((b) => b.id === brand.brandId)?.name ?? "Brand auswählen..."
                          : "Brand auswählen..."}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {savedBrands.map((b) => (
                        <SelectItem key={b.id} value={b.id}>
                          {b.name}
                          <span className="text-muted-foreground ml-2 text-xs">
                            ({b.klaviyoApiKeyMasked})
                          </span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center gap-2">
                  <Link href="/brands">
                    <Button variant="link" size="sm" className="gap-1 px-0 text-xs text-muted-foreground">
                      <ExternalLink className="w-3 h-3" />
                      Brands verwalten
                    </Button>
                  </Link>
                </div>
              </>
            )}
          </div>
        )}

        {/* Show fields: read-only if saved brand selected, editable if manual */}
        {(mode === "manual" || (isSavedMode && brand.brandId)) && (
          <>
            <Separator />

            {/* Brand Name */}
            <div className="space-y-2">
              <Label htmlFor="brand-name">Markenname</Label>
              <Input
                id="brand-name"
                placeholder="z.B. Mein Shop"
                value={brand.name}
                onChange={(e) => setBrand({ name: e.target.value })}
                readOnly={isSavedMode && !!brand.brandId}
                className={isSavedMode && brand.brandId ? "bg-muted" : ""}
              />
            </div>

            {/* Tonality */}
            <div className="space-y-2">
              <Label htmlFor="tonality">Tonalität</Label>
              <Select
                value={brand.tonality}
                onValueChange={(value) => setBrand({ tonality: value ?? "" })}
                disabled={isSavedMode && !!brand.brandId}
              >
                <SelectTrigger id="tonality">
                  <SelectValue placeholder="Tonalität wählen..." />
                </SelectTrigger>
                <SelectContent>
                  {TONALITY_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Target Audience */}
            <div className="space-y-2">
              <Label htmlFor="target-audience">Zielgruppe</Label>
              <Textarea
                id="target-audience"
                placeholder="Beschreibe deine Zielgruppe..."
                value={brand.targetAudience}
                onChange={(e) =>
                  setBrand({ targetAudience: e.target.value })
                }
                readOnly={isSavedMode && !!brand.brandId}
                className={isSavedMode && brand.brandId ? "bg-muted" : ""}
                rows={3}
              />
            </div>

            <Separator />

            {/* LLM Provider */}
            <div className="space-y-2">
              <Label htmlFor="llm-provider">LLM Provider</Label>
              <Select
                value={brand.llmProvider}
                onValueChange={(value) =>
                  setBrand({ llmProvider: (value ?? "openai") as LLMProvider })
                }
                disabled={isSavedMode && !!brand.brandId}
              >
                <SelectTrigger id="llm-provider">
                  <SelectValue placeholder="Provider wählen..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="openai">OpenAI</SelectItem>
                  <SelectItem value="anthropic">Anthropic</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Separator />

            {/* Klaviyo API Key */}
            <div className="space-y-2">
              <Label htmlFor="api-key">Klaviyo API Key</Label>
              {isSavedMode && brand.brandId ? (
                <div className="flex items-center gap-2">
                  <code className="text-sm bg-muted px-3 py-2 rounded border flex-1">
                    ••••••••••••••••
                  </code>
                  <Button
                    variant="outline"
                    onClick={handleValidateApiKey}
                    disabled={validationState === "loading"}
                  >
                    {validationState === "loading" ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : validationState === "valid" ? (
                      <CheckCircle className="h-4 w-4 text-green-500" />
                    ) : validationState === "invalid" ? (
                      <X className="h-4 w-4 text-red-500" />
                    ) : (
                      <Zap className="h-4 w-4" />
                    )}
                    <span className="ml-2">API Key prüfen</span>
                  </Button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <Input
                    id="api-key"
                    type="password"
                    placeholder="pk_..."
                    value={brand.klaviyoApiKey}
                    onChange={(e) => {
                      setBrand({ klaviyoApiKey: e.target.value });
                      setValidationState("idle");
                      setValidationError(null);
                    }}
                    className="flex-1"
                  />
                  <Button
                    variant="outline"
                    onClick={handleValidateApiKey}
                    disabled={
                      !brand.klaviyoApiKey || validationState === "loading"
                    }
                  >
                    {validationState === "loading" ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : validationState === "valid" ? (
                      <CheckCircle className="h-4 w-4 text-green-500" />
                    ) : validationState === "invalid" ? (
                      <X className="h-4 w-4 text-red-500" />
                    ) : (
                      <Zap className="h-4 w-4" />
                    )}
                    <span className="ml-2">API Key prüfen</span>
                  </Button>
                </div>
              )}

              {validationState === "valid" && (
                <p className="text-sm text-green-600">API Key ist gültig.</p>
              )}
              {validationError && (
                <p className="text-sm text-red-600">{validationError}</p>
              )}
            </div>

            {/* Sync */}
            <div className="space-y-2">
              <Label>Kampagnen synchronisieren</Label>
              <p className="text-sm text-muted-foreground">
                Synchronisiere deine bestehenden Klaviyo-Kampagnen, um
                KI-Vorschläge basierend auf früheren Kampagnen zu erhalten.
              </p>
              <div className="flex items-center gap-3">
                <Button
                  onClick={handleSync}
                  disabled={
                    !brand.klaviyoApiKey || !brand.name || isSyncing
                  }
                >
                  {isSyncing ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <RefreshCw className="mr-2 h-4 w-4" />
                  )}
                  Kampagnen synchronisieren
                </Button>

                {isSyncing && (
                  <Badge variant="secondary" className="animate-pulse">
                    Synchronisiere...
                  </Badge>
                )}

                {syncCount !== null && !isSyncing && (
                  <Badge variant="default">
                    <CheckCircle className="mr-1 h-3 w-3" />
                    {syncCount} Kampagnen synchronisiert
                  </Badge>
                )}
              </div>

              {syncError && (
                <p className="text-sm text-red-600">{syncError}</p>
              )}

              {brand.syncedAt && !isSyncing && (
                <p className="text-xs text-muted-foreground">
                  Zuletzt synchronisiert:{" "}
                  {new Date(brand.syncedAt).toLocaleString("de-DE")}
                </p>
              )}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
