"use client";

import { useState } from "react";
import { useCampaignStore } from "@/store/campaign-store";
import type { LLMProvider } from "@/types";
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
} from "lucide-react";

const TONALITY_OPTIONS = [
  { value: "professionell", label: "Professionell" },
  { value: "locker", label: "Locker" },
  { value: "humorvoll", label: "Humorvoll" },
  { value: "luxurioes", label: "Luxuri\u00f6s" },
  { value: "minimalistisch", label: "Minimalistisch" },
  { value: "energetisch", label: "Energetisch" },
];

export default function StepBrandSetup() {
  const { brand, setBrand, isSyncing, setSyncing } = useCampaignStore();

  const [validationState, setValidationState] = useState<
    "idle" | "loading" | "valid" | "invalid"
  >("idle");
  const [validationError, setValidationError] = useState<string | null>(null);
  const [syncCount, setSyncCount] = useState<number | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);

  const slugify = (text: string) =>
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

  const handleValidateApiKey = async () => {
    if (!brand.klaviyoApiKey) return;

    setValidationState("loading");
    setValidationError(null);

    try {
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
        setValidationError("Ung\u00fcltiger API Key");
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

      setSyncCount(data.synced);
      setBrand({ syncedAt: new Date().toISOString() });
    } catch {
      setSyncError("Netzwerkfehler bei der Synchronisierung");
    } finally {
      setSyncing(false);
    }
  };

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
        {/* Brand Name */}
        <div className="space-y-2">
          <Label htmlFor="brand-name">Markenname</Label>
          <Input
            id="brand-name"
            placeholder="z.B. Mein Shop"
            value={brand.name}
            onChange={(e) => setBrand({ name: e.target.value })}
          />
        </div>

        {/* Tonality */}
        <div className="space-y-2">
          <Label htmlFor="tonality">Tonalit\u00e4t</Label>
          <Select
            value={brand.tonality}
            onValueChange={(value) => setBrand({ tonality: value })}
          >
            <SelectTrigger id="tonality">
              <SelectValue placeholder="Tonalit\u00e4t w\u00e4hlen..." />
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
            onChange={(e) => setBrand({ targetAudience: e.target.value })}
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
              setBrand({ llmProvider: value as LLMProvider })
            }
          >
            <SelectTrigger id="llm-provider">
              <SelectValue placeholder="Provider w\u00e4hlen..." />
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
              disabled={!brand.klaviyoApiKey || validationState === "loading"}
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
              <span className="ml-2">API Key pr\u00fcfen</span>
            </Button>
          </div>

          {validationState === "valid" && (
            <p className="text-sm text-green-600">
              API Key ist g\u00fcltig.
            </p>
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
            KI-Vorschl\u00e4ge basierend auf fr\u00fcheren Kampagnen zu erhalten.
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
      </CardContent>
    </Card>
  );
}
