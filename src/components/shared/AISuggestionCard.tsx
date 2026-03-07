"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Wand2 } from "lucide-react";

interface AISuggestionCardProps {
  title?: string;
  suggestions: string[];
  reasoning?: string;
  onSelect: (suggestion: string) => void;
  selectedValue?: string;
}

export default function AISuggestionCard({
  title = "KI-Vorschläge",
  suggestions,
  reasoning,
  onSelect,
  selectedValue,
}: AISuggestionCardProps) {
  if (suggestions.length === 0) return null;

  return (
    <Card className="border-purple-200 bg-purple-50/50">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium flex items-center gap-2 text-purple-700">
          <Wand2 className="w-4 h-4" />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex flex-wrap gap-2">
          {suggestions.map((s, i) => (
            <Badge
              key={i}
              variant={selectedValue === s ? "default" : "outline"}
              className={`cursor-pointer text-sm px-3 py-1.5 transition-all ${
                selectedValue === s
                  ? "bg-purple-600 hover:bg-purple-700"
                  : "border-purple-300 text-purple-700 hover:bg-purple-100"
              }`}
              onClick={() => onSelect(s)}
            >
              {s}
            </Badge>
          ))}
        </div>
        {reasoning && (
          <p className="text-xs text-purple-600/70 mt-2">{reasoning}</p>
        )}
      </CardContent>
    </Card>
  );
}
