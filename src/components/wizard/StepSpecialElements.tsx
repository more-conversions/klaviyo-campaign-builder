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
  Settings,
  Clock,
  Gift,
  Share2,
  Tag,
  Plus,
  Trash2,
  Copy,
  Instagram,
  Facebook,
  Twitter,
  Globe,
  CheckCircle,
} from "lucide-react";

interface SocialLink {
  platform: string;
  url: string;
}

const PLATFORM_OPTIONS = [
  { value: "instagram", label: "Instagram", icon: Instagram },
  { value: "facebook", label: "Facebook", icon: Facebook },
  { value: "twitter", label: "Twitter/X", icon: Twitter },
  { value: "tiktok", label: "TikTok", icon: Globe },
  { value: "linkedin", label: "LinkedIn", icon: Globe },
  { value: "youtube", label: "YouTube", icon: Globe },
];

const KLAVIYO_TAGS = [
  "{{ first_name }}",
  "{{ last_name }}",
  "{{ email }}",
];

export default function StepSpecialElements() {
  const { specialElements, setSpecialElements } = useCampaignStore();

  const [copiedTag, setCopiedTag] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  const countdownEnabled = specialElements?.countdownEnabled ?? false;
  const countdownEndDate = specialElements?.countdownEndDate ?? "";
  const discountCode = specialElements?.discountCode ?? "";
  const socialLinks: SocialLink[] = specialElements?.socialLinks ?? [];

  const updateDiscountCode = (code: string) => {
    setSpecialElements({
      ...specialElements,
      discountCode: code,
    });
  };

  const addSocialLink = () => {
    setSpecialElements({
      ...specialElements,
      socialLinks: [...socialLinks, { platform: "instagram", url: "" }],
    });
  };

  const removeSocialLink = (index: number) => {
    setSpecialElements({
      ...specialElements,
      socialLinks: socialLinks.filter((_: SocialLink, i: number) => i !== index),
    });
  };

  const updateSocialLink = (
    index: number,
    field: keyof SocialLink,
    value: string
  ) => {
    const updated = socialLinks.map((link: SocialLink, i: number) =>
      i === index ? { ...link, [field]: value } : link
    );
    setSpecialElements({
      ...specialElements,
      socialLinks: updated,
    });
  };

  const copyToClipboard = async (text: string, type: "tag" | "code") => {
    try {
      await navigator.clipboard.writeText(text);
      if (type === "tag") {
        setCopiedTag(text);
        setTimeout(() => setCopiedTag(null), 2000);
      } else {
        setCopiedCode(true);
        setTimeout(() => setCopiedCode(false), 2000);
      }
    } catch {
      console.error("Copy to clipboard failed");
    }
  };

  const getPlatformIcon = (platform: string) => {
    const found = PLATFORM_OPTIONS.find((p) => p.value === platform);
    if (!found) return Globe;
    return found.icon;
  };

  return (
    <div className="space-y-6">
      {/* Countdown Timer */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Clock className="h-5 w-5" />
            Countdown Timer
          </CardTitle>
          <CardDescription>
            Füge einen Countdown hinzu, um Dringlichkeit zu erzeugen.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="countdown-enabled"
              checked={countdownEnabled}
              onChange={(e) =>
                setSpecialElements({
                  ...specialElements,
                  countdownEnabled: e.target.checked,
                })
              }
              className="h-4 w-4 rounded border-gray-300"
            />
            <Label htmlFor="countdown-enabled">
              Countdown Timer aktivieren
            </Label>
          </div>

          {countdownEnabled && (
            <div className="pl-7 space-y-2">
              <Label htmlFor="countdown-end">Enddatum</Label>
              <Input
                id="countdown-end"
                type="datetime-local"
                value={countdownEndDate}
                onChange={(e) =>
                  setSpecialElements({
                    ...specialElements,
                    countdownEndDate: e.target.value,
                  })
                }
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Discount Code */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Gift className="h-5 w-5" />
            Rabattcode
          </CardTitle>
          <CardDescription>
            Hinterlege einen Rabattcode für deine Kampagne.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Label htmlFor="discount-code">Code</Label>
            <div className="flex gap-2">
              <Input
                id="discount-code"
                placeholder="z.B. SOMMER25"
                value={discountCode}
                onChange={(e) => updateDiscountCode(e.target.value)}
                className="font-mono"
              />
              <Button
                variant="outline"
                size="sm"
                onClick={() => copyToClipboard(discountCode, "code")}
                disabled={!discountCode}
                className="shrink-0"
              >
                {copiedCode ? (
                  <CheckCircle className="h-4 w-4 text-green-500" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Social Media Links */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Share2 className="h-5 w-5" />
            Social Media Links
          </CardTitle>
          <CardDescription>
            Füge Links zu deinen Social-Media-Profilen hinzu.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {socialLinks.map((link: SocialLink, index: number) => {
            const PlatformIcon = getPlatformIcon(link.platform);
            return (
              <div
                key={index}
                className="flex items-end gap-3 border rounded-lg p-3"
              >
                <div className="space-y-1 flex-shrink-0">
                  <Label>Plattform</Label>
                  <Select
                    value={link.platform}
                    onValueChange={(value) =>
                      updateSocialLink(index, "platform", value ?? "")
                    }
                  >
                    <SelectTrigger className="w-40">
                      <div className="flex items-center gap-2">
                        <PlatformIcon className="h-4 w-4" />
                        <SelectValue />
                      </div>
                    </SelectTrigger>
                    <SelectContent>
                      {PLATFORM_OPTIONS.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1 flex-1">
                  <Label>URL</Label>
                  <Input
                    placeholder="https://..."
                    value={link.url}
                    onChange={(e) =>
                      updateSocialLink(index, "url", e.target.value)
                    }
                  />
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => removeSocialLink(index)}
                  className="text-destructive hover:text-destructive shrink-0"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            );
          })}

          <Button variant="outline" onClick={addSocialLink} className="w-full">
            <Plus className="h-4 w-4 mr-2" />
            Social Link hinzufügen
          </Button>
        </CardContent>
      </Card>

      {/* Personalization Tags */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Tag className="h-5 w-5" />
            Personalisierung
          </CardTitle>
          <CardDescription>
            Klicke auf einen Klaviyo-Tag, um ihn in die Zwischenablage zu
            kopieren. Du kannst ihn dann in deine Texte einfügen.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {KLAVIYO_TAGS.map((tag) => (
              <Badge
                key={tag}
                variant={copiedTag === tag ? "default" : "secondary"}
                className="cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors font-mono text-xs px-3 py-1.5"
                onClick={() => copyToClipboard(tag, "tag")}
              >
                {copiedTag === tag ? (
                  <>
                    <CheckCircle className="h-3 w-3 mr-1" />
                    Kopiert!
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3 mr-1" />
                    {tag}
                  </>
                )}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
