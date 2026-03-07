"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { SimilarCampaign } from "@/types";
import { Search, TrendingUp } from "lucide-react";

interface SimilarCampaignsProps {
  campaigns: SimilarCampaign[];
  onSelect?: (campaign: SimilarCampaign) => void;
}

export default function SimilarCampaigns({ campaigns, onSelect }: SimilarCampaignsProps) {
  if (campaigns.length === 0) return null;

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium flex items-center gap-2 text-gray-700">
          <Search className="w-4 h-4" />
          Ähnliche vergangene Kampagnen
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {campaigns.map((sc, i) => (
          <div
            key={i}
            className={`p-3 rounded-lg border border-gray-200 hover:border-gray-300 transition-colors ${
              onSelect ? "cursor-pointer hover:bg-gray-50" : ""
            }`}
            onClick={() => onSelect?.(sc)}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {sc.campaign.name}
                </p>
                {sc.campaign.subjectLine && (
                  <p className="text-xs text-gray-500 mt-0.5 truncate">
                    &quot;{sc.campaign.subjectLine}&quot;
                  </p>
                )}
              </div>
              <Badge variant="outline" className="text-xs flex-shrink-0">
                {(sc.score * 100).toFixed(0)}% Match
              </Badge>
            </div>
            <div className="flex items-center gap-3 mt-2">
              {sc.campaign.openRate !== undefined && sc.campaign.openRate > 0 && (
                <span className="text-xs text-gray-500 flex items-center gap-1">
                  <TrendingUp className="w-3 h-3" />
                  {(sc.campaign.openRate * 100).toFixed(1)}% Opens
                </span>
              )}
              {sc.campaign.clickRate !== undefined && sc.campaign.clickRate > 0 && (
                <span className="text-xs text-gray-500">
                  {(sc.campaign.clickRate * 100).toFixed(1)}% Clicks
                </span>
              )}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
