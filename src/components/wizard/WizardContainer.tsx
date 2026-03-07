"use client";

import { useCampaignStore } from "@/store/campaign-store";
import { WIZARD_STEPS } from "@/types";
import type { WizardStep } from "@/types";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Settings,
  Target,
  Users,
  Layout,
  Image,
  FileText,
  MousePointerClick,
  Sparkles,
  Send,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { lazy, Suspense } from "react";

const StepBrandSetup = lazy(() => import("./StepBrandSetup"));
const StepCampaignPurpose = lazy(() => import("./StepCampaignPurpose"));
const StepAudience = lazy(() => import("./StepAudience"));
const StepTemplate = lazy(() => import("./StepTemplate"));
const StepBanner = lazy(() => import("./StepBanner"));
const StepCopy = lazy(() => import("./StepCopy"));
const StepCTAs = lazy(() => import("./StepCTAs"));
const StepSpecialElements = lazy(() => import("./StepSpecialElements"));
const StepSendSettings = lazy(() => import("./StepSendSettings"));
const StepReview = lazy(() => import("./StepReview"));

const ICON_MAP: Record<string, React.ComponentType<any>> = {
  Settings,
  Target,
  Users,
  Layout,
  Image,
  FileText,
  MousePointerClick,
  Sparkles,
  Send,
  CheckCircle,
};

function StepIcon({ iconName, className }: { iconName: string; className?: string }) {
  const Icon = ICON_MAP[iconName];
  return Icon ? <Icon className={className} /> : null;
}

function StepContent({ step }: { step: WizardStep }) {
  switch (step) {
    case "brand-setup":
      return <StepBrandSetup />;
    case "campaign-purpose":
      return <StepCampaignPurpose />;
    case "audience":
      return <StepAudience />;
    case "template":
      return <StepTemplate />;
    case "banner":
      return <StepBanner />;
    case "copy":
      return <StepCopy />;
    case "ctas":
      return <StepCTAs />;
    case "special-elements":
      return <StepSpecialElements />;
    case "send-settings":
      return <StepSendSettings />;
    case "review":
      return <StepReview />;
    default:
      return null;
  }
}

export default function WizardContainer() {
  const { currentStep, setCurrentStep, nextStep, prevStep, currentStepIndex } =
    useCampaignStore();

  const stepIdx = currentStepIndex();
  const progress = ((stepIdx + 1) / WIZARD_STEPS.length) * 100;

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="w-72 bg-white border-r border-gray-200 p-6 flex flex-col">
        <div className="mb-8">
          <h2 className="text-lg font-bold text-gray-900">Campaign Builder</h2>
          <p className="text-sm text-gray-500 mt-1">Schritt {stepIdx + 1} von {WIZARD_STEPS.length}</p>
          <Progress value={progress} className="mt-3 h-2" />
        </div>

        <nav className="flex-1 space-y-1">
          {WIZARD_STEPS.map((step, idx) => {
            const isActive = step.key === currentStep;
            const isCompleted = idx < stepIdx;
            const isClickable = idx <= stepIdx + 1;

            return (
              <button
                key={step.key}
                onClick={() => isClickable && setCurrentStep(step.key)}
                disabled={!isClickable}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all text-left ${
                  isActive
                    ? "bg-gray-900 text-white"
                    : isCompleted
                    ? "bg-green-50 text-green-700 hover:bg-green-100"
                    : isClickable
                    ? "text-gray-600 hover:bg-gray-100"
                    : "text-gray-300 cursor-not-allowed"
                }`}
              >
                <StepIcon
                  iconName={step.icon}
                  className={`w-4 h-4 flex-shrink-0 ${
                    isActive ? "text-white" : isCompleted ? "text-green-600" : ""
                  }`}
                />
                <span className="truncate">{step.label}</span>
                {isCompleted && (
                  <CheckCircle className="w-4 h-4 ml-auto text-green-600 flex-shrink-0" />
                )}
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 px-8 py-4">
          <div className="flex items-center gap-3">
            <StepIcon
              iconName={WIZARD_STEPS[stepIdx].icon}
              className="w-5 h-5 text-gray-700"
            />
            <h1 className="text-xl font-semibold text-gray-900">
              {WIZARD_STEPS[stepIdx].label}
            </h1>
          </div>
        </header>

        {/* Step Content */}
        <div className="flex-1 overflow-y-auto p-8">
          <div className="max-w-3xl mx-auto">
            <Suspense
              fallback={
                <div className="flex items-center justify-center py-20">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900" />
                </div>
              }
            >
              <StepContent step={currentStep} />
            </Suspense>
          </div>
        </div>

        {/* Footer Navigation */}
        <footer className="bg-white border-t border-gray-200 px-8 py-4">
          <div className="max-w-3xl mx-auto flex justify-between">
            <Button
              variant="outline"
              onClick={prevStep}
              disabled={stepIdx === 0}
              className="gap-2"
            >
              <ChevronLeft className="w-4 h-4" />
              Zurück
            </Button>

            {stepIdx < WIZARD_STEPS.length - 1 ? (
              <Button onClick={nextStep} className="gap-2">
                Weiter
                <ChevronRight className="w-4 h-4" />
              </Button>
            ) : null}
          </div>
        </footer>
      </main>
    </div>
  );
}
