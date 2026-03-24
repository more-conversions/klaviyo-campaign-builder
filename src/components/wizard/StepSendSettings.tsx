"use client";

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
import { Separator } from "@/components/ui/separator";
import {
  Send,
  Zap,
  Calendar,
  Clock,
  AlertCircle,
  MousePointerClick,
  Eye,
} from "lucide-react";

type SendMethod = "immediate" | "scheduled" | "smart_send_time";

const SEND_METHODS: {
  value: SendMethod;
  label: string;
  description: string;
  icon: typeof Zap;
}[] = [
  {
    value: "immediate",
    label: "Sofort senden",
    description: "Die Kampagne wird sofort nach Erstellung versendet.",
    icon: Zap,
  },
  {
    value: "scheduled",
    label: "Geplant",
    description: "Wähle ein Datum und eine Uhrzeit für den Versand.",
    icon: Calendar,
  },
  {
    value: "smart_send_time",
    label: "Smart Send Time",
    description:
      "Klaviyo wählt die beste Sendezeit für jeden Empfänger automatisch.",
    icon: Clock,
  },
];

export default function StepSendSettings() {
  const { sendSettings, setSendSettings } = useCampaignStore();

  const method: SendMethod = sendSettings?.sendMethod ?? "immediate";
  const scheduledDate: string = sendSettings?.scheduledDate ?? "";
  const smartSending: boolean = sendSettings?.smartSending ?? true;
  const trackClicks: boolean = sendSettings?.trackClicks ?? true;
  const trackOpens: boolean = sendSettings?.trackOpens ?? true;

  const updateSettings = (updates: Partial<typeof sendSettings>) => {
    setSendSettings({
      ...sendSettings,
      ...updates,
    });
  };

  return (
    <div className="space-y-6">
      {/* Send Method Selection */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Send className="h-5 w-5" />
            Versandmethode
          </CardTitle>
          <CardDescription>
            Wähle aus, wann deine Kampagne versendet werden soll.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {SEND_METHODS.map((option) => {
              const Icon = option.icon;
              const isSelected = method === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => updateSettings({ sendMethod: option.value })}
                  className={`flex flex-col items-center gap-2 p-4 rounded-lg border-2 text-center transition-all ${
                    isSelected
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/50 hover:bg-muted/50"
                  }`}
                >
                  <Icon
                    className={`h-8 w-8 ${
                      isSelected ? "text-primary" : "text-muted-foreground"
                    }`}
                  />
                  <span
                    className={`font-medium text-sm ${
                      isSelected ? "text-primary" : ""
                    }`}
                  >
                    {option.label}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {option.description}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Scheduled Date/Time */}
          {method === "scheduled" && (
            <div className="space-y-2 pt-2">
              <Label htmlFor="scheduled-date">Versanddatum und Uhrzeit</Label>
              <Input
                id="scheduled-date"
                type="datetime-local"
                value={scheduledDate}
                onChange={(e) =>
                  updateSettings({ scheduledDate: e.target.value })
                }
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Smart Sending */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Zap className="h-5 w-5" />
            Smart Sending
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="smart-sending"
              checked={smartSending}
              onChange={(e) =>
                updateSettings({ smartSending: e.target.checked })
              }
              className="h-4 w-4 rounded border-gray-300"
            />
            <Label htmlFor="smart-sending">Smart Sending aktivieren</Label>
          </div>

          <div className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
            <AlertCircle className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
            <p className="text-sm text-muted-foreground">
              Smart Sending verhindert, dass Empfänger zu viele E-Mails in
              kurzer Zeit erhalten. Wenn ein Empfänger kürzlich eine E-Mail
              von dir erhalten hat, wird diese Kampagne für ihn
              übersprungen.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Tracking Options */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Eye className="h-5 w-5" />
            Tracking-Optionen
          </CardTitle>
          <CardDescription>
            Wähle aus, welche Interaktionen getrackt werden sollen.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="track-clicks"
              checked={trackClicks}
              onChange={(e) =>
                updateSettings({ trackClicks: e.target.checked })
              }
              className="h-4 w-4 rounded border-gray-300"
            />
            <Label
              htmlFor="track-clicks"
              className="flex items-center gap-2"
            >
              <MousePointerClick className="h-4 w-4" />
              Klicks tracken
            </Label>
          </div>

          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="track-opens"
              checked={trackOpens}
              onChange={(e) =>
                updateSettings({ trackOpens: e.target.checked })
              }
              className="h-4 w-4 rounded border-gray-300"
            />
            <Label
              htmlFor="track-opens"
              className="flex items-center gap-2"
            >
              <Eye className="h-4 w-4" />
              Öffnungen tracken
            </Label>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
