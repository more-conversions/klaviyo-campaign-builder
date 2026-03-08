import Link from "next/link";
import { ArrowRight, Sparkles, Database, Mail, Zap } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="max-w-4xl mx-auto px-6 py-20">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-purple-100 text-purple-700 px-4 py-1.5 rounded-full text-sm font-medium mb-6">
            <Sparkles className="w-4 h-4" />
            KI-gestützt
          </div>
          <h1 className="text-5xl font-bold text-gray-900 tracking-tight mb-4">
            Klaviyo Campaign Builder
          </h1>
          <p className="text-xl text-gray-500 max-w-2xl mx-auto">
            Erstelle perfekte E-Mail-Kampagnen in Minuten. KI-generierte Texte,
            basierend auf deinen bisherigen Kampagnen.
          </p>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="bg-white rounded-xl p-6 border border-gray-200">
            <Database className="w-8 h-8 text-blue-600 mb-3" />
            <h3 className="font-semibold text-gray-900 mb-1">Kampagnen-Archiv</h3>
            <p className="text-sm text-gray-500">
              Synchronisiere deine letzten 100 Kampagnen und nutze sie als
              Referenz.
            </p>
          </div>
          <div className="bg-white rounded-xl p-6 border border-gray-200">
            <Sparkles className="w-8 h-8 text-purple-600 mb-3" />
            <h3 className="font-semibold text-gray-900 mb-1">KI-Copy</h3>
            <p className="text-sm text-gray-500">
              Subject Lines, CTAs und Body-Texte, generiert im Stil deiner
              Brand.
            </p>
          </div>
          <div className="bg-white rounded-xl p-6 border border-gray-200">
            <Zap className="w-8 h-8 text-amber-600 mb-3" />
            <h3 className="font-semibold text-gray-900 mb-1">Direkt in Klaviyo</h3>
            <p className="text-sm text-gray-500">
              Kampagne wird direkt in deinem Klaviyo-Account erstellt.
            </p>
          </div>
        </div>

        {/* CTA */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/builder"
            className="inline-flex items-center justify-center gap-2 bg-gray-900 text-white px-8 py-4 rounded-xl text-lg font-semibold hover:bg-gray-800 transition-colors"
          >
            <Mail className="w-5 h-5" />
            Kampagne erstellen
            <ArrowRight className="w-5 h-5" />
          </Link>
          <Link
            href="/brands"
            className="inline-flex items-center justify-center gap-2 bg-white text-gray-900 border border-gray-300 px-8 py-4 rounded-xl text-lg font-semibold hover:bg-gray-50 transition-colors"
          >
            <Database className="w-5 h-5" />
            Brands verwalten
          </Link>
        </div>

        {/* Workflow Preview */}
        <div className="mt-20">
          <h2 className="text-center text-lg font-semibold text-gray-700 mb-8">
            10 Schritte zur perfekten Kampagne
          </h2>
          <div className="flex flex-wrap justify-center gap-3">
            {[
              "Brand Setup",
              "Kampagnen-Zweck",
              "Zielgruppe",
              "Template",
              "Banner",
              "Copy",
              "CTAs",
              "Elemente",
              "Versand",
              "Review",
            ].map((step, i) => (
              <div
                key={step}
                className="flex items-center gap-2 bg-white px-4 py-2 rounded-lg border border-gray-200 text-sm"
              >
                <span className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center text-xs font-semibold text-gray-600">
                  {i + 1}
                </span>
                <span className="text-gray-700">{step}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
