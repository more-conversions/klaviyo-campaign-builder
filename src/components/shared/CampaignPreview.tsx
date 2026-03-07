"use client";

import { Dialog, DialogContent } from "@/components/ui/dialog";

interface CampaignPreviewProps {
  html: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function CampaignPreview({ html, open, onOpenChange }: CampaignPreviewProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl h-[80vh] p-0 overflow-hidden">
        <div className="p-4 border-b bg-gray-50">
          <h3 className="font-semibold text-gray-900">E-Mail Vorschau</h3>
          <p className="text-xs text-gray-500 mt-0.5">Desktop-Ansicht (600px)</p>
        </div>
        <div className="flex-1 overflow-auto bg-gray-100 p-4">
          <div className="mx-auto" style={{ maxWidth: 620 }}>
            <iframe
              srcDoc={html}
              className="w-full bg-white rounded shadow-sm"
              style={{ minHeight: 600, border: "none" }}
              title="E-Mail Vorschau"
              sandbox="allow-same-origin"
            />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
