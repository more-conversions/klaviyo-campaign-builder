"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import type { BrandRecord, LLMProvider } from "@/types";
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
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import {
  ArrowLeft,
  Plus,
  Pencil,
  Trash2,
  CheckCircle,
  X,
  Loader2,
  Shield,
  Database,
  Building2,
  KeyRound,
  Mail,
} from "lucide-react";

const TONALITY_OPTIONS = [
  { value: "professionell", label: "Professionell" },
  { value: "locker", label: "Locker" },
  { value: "humorvoll", label: "Humorvoll" },
  { value: "luxurioes", label: "Luxuriös" },
  { value: "minimalistisch", label: "Minimalistisch" },
  { value: "energetisch", label: "Energetisch" },
];

interface BrandFormData {
  name: string;
  klaviyoApiKey: string;
  tonality: string;
  targetAudience: string;
  llmProvider: LLMProvider;
}

const emptyForm: BrandFormData = {
  name: "",
  klaviyoApiKey: "",
  tonality: "professionell",
  targetAudience: "",
  llmProvider: "openai",
};

export default function BrandsPage() {
  const [brands, setBrands] = useState<BrandRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Dialog state
  const [showDialog, setShowDialog] = useState(false);
  const [editingBrandId, setEditingBrandId] = useState<string | null>(null);
  const [form, setForm] = useState<BrandFormData>(emptyForm);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Delete confirmation
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Validation state
  const [validatingId, setValidatingId] = useState<string | null>(null);
  const [validationResults, setValidationResults] = useState<
    Record<string, boolean>
  >({});

  const fetchBrands = useCallback(async () => {
    try {
      const res = await fetch("/api/brands");
      if (!res.ok) throw new Error("Laden fehlgeschlagen");
      const data = await res.json();
      setBrands(data);
    } catch {
      setError("Brands konnten nicht geladen werden");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBrands();
  }, [fetchBrands]);

  const openCreateDialog = () => {
    setEditingBrandId(null);
    setForm(emptyForm);
    setSaveError(null);
    setShowDialog(true);
  };

  const openEditDialog = async (brand: BrandRecord) => {
    setEditingBrandId(brand.id);
    setSaveError(null);

    // Fetch full brand data (with unmasked key)
    try {
      const res = await fetch(`/api/brands/${brand.id}`);
      const data = await res.json();
      setForm({
        name: data.name,
        klaviyoApiKey: data.klaviyoApiKey,
        tonality: data.tonality || "professionell",
        targetAudience: data.targetAudience || "",
        llmProvider: (data.llmProvider as LLMProvider) || "openai",
      });
      setShowDialog(true);
    } catch {
      setError("Brand konnte nicht geladen werden");
    }
  };

  const handleSave = async () => {
    if (!form.name || !form.klaviyoApiKey) {
      setSaveError("Name und API Key sind erforderlich");
      return;
    }

    setIsSaving(true);
    setSaveError(null);

    try {
      const url = editingBrandId
        ? `/api/brands/${editingBrandId}`
        : "/api/brands";
      const method = editingBrandId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Speichern fehlgeschlagen");
      }

      setShowDialog(false);
      fetchBrands();
    } catch (err) {
      setSaveError(
        err instanceof Error ? err.message : "Fehler beim Speichern"
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/brands/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Löschen fehlgeschlagen");
      setDeletingId(null);
      fetchBrands();
    } catch {
      setError("Brand konnte nicht gelöscht werden");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleValidate = async (brandId: string) => {
    setValidatingId(brandId);
    try {
      const res = await fetch(`/api/brands/${brandId}/validate`, {
        method: "POST",
      });
      const data = await res.json();
      setValidationResults((prev) => ({ ...prev, [brandId]: data.valid }));
    } catch {
      setValidationResults((prev) => ({ ...prev, [brandId]: false }));
    } finally {
      setValidatingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="max-w-5xl mx-auto px-6 py-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Zurück
            </Link>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
              <Database className="w-8 h-8 text-blue-600" />
              Brand-Verwaltung
            </h1>
            <p className="text-gray-500 mt-1">
              Verwalte deine Brands und deren Klaviyo API Keys.
            </p>
          </div>
          <Button onClick={openCreateDialog} className="gap-2">
            <Plus className="w-4 h-4" />
            Neue Brand
          </Button>
        </div>

        {error && (
          <div className="rounded-md border border-red-200 bg-red-50 p-3 mb-6">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        {/* Loading */}
        {isLoading && (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
          </div>
        )}

        {/* Empty State */}
        {!isLoading && brands.length === 0 && (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-16">
              <Building2 className="w-12 h-12 text-gray-300 mb-4" />
              <h3 className="text-lg font-semibold text-gray-700 mb-1">
                Keine Brands vorhanden
              </h3>
              <p className="text-sm text-gray-500 mb-6">
                Erstelle deine erste Brand, um loszulegen.
              </p>
              <Button onClick={openCreateDialog} className="gap-2">
                <Plus className="w-4 h-4" />
                Erste Brand erstellen
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Brand Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {brands.map((brand) => (
            <Card key={brand.id} className="relative">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg">{brand.name}</CardTitle>
                    <CardDescription className="font-mono text-xs">
                      {brand.slug}
                    </CardDescription>
                  </div>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => openEditDialog(brand)}
                    >
                      <Pencil className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-red-500 hover:text-red-700 hover:bg-red-50"
                      onClick={() => setDeletingId(brand.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-2 text-sm">
                  <KeyRound className="w-4 h-4 text-gray-400" />
                  <code className="text-xs bg-gray-100 px-2 py-0.5 rounded">
                    {brand.klaviyoApiKeyMasked}
                  </code>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-6 text-xs ml-auto"
                    onClick={() => handleValidate(brand.id)}
                    disabled={validatingId === brand.id}
                  >
                    {validatingId === brand.id ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : validationResults[brand.id] === true ? (
                      <CheckCircle className="w-3 h-3 text-green-500" />
                    ) : validationResults[brand.id] === false ? (
                      <X className="w-3 h-3 text-red-500" />
                    ) : (
                      <Shield className="w-3 h-3" />
                    )}
                    <span className="ml-1">Prüfen</span>
                  </Button>
                </div>

                <div className="flex flex-wrap gap-2">
                  {brand.tonality && (
                    <Badge variant="secondary" className="text-xs">
                      {brand.tonality}
                    </Badge>
                  )}
                  <Badge variant="outline" className="text-xs">
                    {brand.llmProvider === "anthropic"
                      ? "Anthropic"
                      : "OpenAI"}
                  </Badge>
                  <Badge variant="outline" className="text-xs">
                    <Mail className="w-3 h-3 mr-1" />
                    {brand.campaignCount} Kampagnen
                  </Badge>
                </div>

                {brand.syncedAt && (
                  <p className="text-xs text-gray-400">
                    Zuletzt synchronisiert:{" "}
                    {new Date(brand.syncedAt).toLocaleString("de-DE")}
                  </p>
                )}
              </CardContent>

              {/* Delete Confirmation Overlay */}
              {deletingId === brand.id && (
                <div className="absolute inset-0 bg-white/95 rounded-xl flex flex-col items-center justify-center gap-4 z-10">
                  <p className="text-sm font-medium text-gray-700">
                    Brand &ldquo;{brand.name}&rdquo; wirklich löschen?
                  </p>
                  <p className="text-xs text-gray-500">
                    Alle zugehörigen Kampagnen werden ebenfalls gelöscht.
                  </p>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setDeletingId(null)}
                      disabled={isDeleting}
                    >
                      Abbrechen
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDelete(brand.id)}
                      disabled={isDeleting}
                    >
                      {isDeleting ? (
                        <Loader2 className="w-4 h-4 animate-spin mr-1" />
                      ) : (
                        <Trash2 className="w-4 h-4 mr-1" />
                      )}
                      Löschen
                    </Button>
                  </div>
                </div>
              )}
            </Card>
          ))}
        </div>
      </div>

      {/* Create/Edit Dialog */}
      {showDialog && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold">
                  {editingBrandId ? "Brand bearbeiten" : "Neue Brand erstellen"}
                </h2>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => setShowDialog(false)}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>

              <Separator />

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="brand-name">Markenname *</Label>
                  <Input
                    id="brand-name"
                    placeholder="z.B. Rosental Organics"
                    value={form.name}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, name: e.target.value }))
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="brand-api-key">Klaviyo API Key *</Label>
                  <Input
                    id="brand-api-key"
                    type="password"
                    placeholder="pk_..."
                    value={form.klaviyoApiKey}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, klaviyoApiKey: e.target.value }))
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="brand-tonality">Tonalität</Label>
                  <Select
                    value={form.tonality}
                    onValueChange={(value) =>
                      setForm((f) => ({ ...f, tonality: value ?? "" }))
                    }
                  >
                    <SelectTrigger id="brand-tonality">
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

                <div className="space-y-2">
                  <Label htmlFor="brand-audience">Zielgruppe</Label>
                  <Textarea
                    id="brand-audience"
                    placeholder="Beschreibe deine Zielgruppe..."
                    value={form.targetAudience}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        targetAudience: e.target.value,
                      }))
                    }
                    rows={3}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="brand-llm">LLM Provider</Label>
                  <Select
                    value={form.llmProvider}
                    onValueChange={(value) =>
                      setForm((f) => ({
                        ...f,
                        llmProvider: (value ?? "openai") as LLMProvider,
                      }))
                    }
                  >
                    <SelectTrigger id="brand-llm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="openai">OpenAI</SelectItem>
                      <SelectItem value="anthropic">Anthropic</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {saveError && (
                <p className="text-sm text-red-600">{saveError}</p>
              )}

              <Separator />

              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => setShowDialog(false)}
                  disabled={isSaving}
                >
                  Abbrechen
                </Button>
                <Button
                  onClick={handleSave}
                  disabled={isSaving || !form.name || !form.klaviyoApiKey}
                >
                  {isSaving ? (
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  ) : null}
                  {editingBrandId ? "Speichern" : "Brand erstellen"}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
