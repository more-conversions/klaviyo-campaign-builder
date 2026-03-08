import { create } from "zustand";
import type {
  WizardStep,
  BrandConfig,
  StepPurpose,
  StepAudience,
  StepTemplate,
  StepBanner,
  StepCopy,
  StepCTAs,
  StepSpecialElements,
  StepSendSettings,
  CampaignWizardData,
  WIZARD_STEPS,
} from "@/types";

interface CampaignStore {
  // Wizard navigation
  currentStep: WizardStep;
  setCurrentStep: (step: WizardStep) => void;
  nextStep: () => void;
  prevStep: () => void;
  currentStepIndex: () => number;

  // Step data
  brand: BrandConfig;
  setBrand: (brand: Partial<BrandConfig>) => void;

  purpose: StepPurpose;
  setPurpose: (purpose: Partial<StepPurpose>) => void;

  audience: StepAudience;
  setAudience: (audience: Partial<StepAudience>) => void;

  template: StepTemplate;
  setTemplate: (template: Partial<StepTemplate>) => void;

  banner: StepBanner;
  setBanner: (banner: Partial<StepBanner>) => void;

  copy: StepCopy;
  setCopy: (copy: Partial<StepCopy>) => void;

  ctas: StepCTAs;
  setCTAs: (ctas: Partial<StepCTAs>) => void;

  specialElements: StepSpecialElements;
  setSpecialElements: (elements: Partial<StepSpecialElements>) => void;

  sendSettings: StepSendSettings;
  setSendSettings: (settings: Partial<StepSendSettings>) => void;

  // Sync state
  isSyncing: boolean;
  setSyncing: (syncing: boolean) => void;

  // Loading
  isCreating: boolean;
  setCreating: (creating: boolean) => void;

  // Campaign persistence
  campaignId: string | null;
  setCampaignId: (id: string | null) => void;
  isSaving: boolean;
  setSaving: (saving: boolean) => void;

  // Full data getter
  getWizardData: () => CampaignWizardData;

  // Reset
  reset: () => void;
}

const STEPS: WizardStep[] = [
  "brand-setup",
  "campaign-purpose",
  "audience",
  "template",
  "banner",
  "copy",
  "ctas",
  "special-elements",
  "send-settings",
  "review",
];

const initialBrand: BrandConfig = {
  brandId: undefined,
  name: "",
  tonality: "",
  targetAudience: "",
  klaviyoApiKey: "",
  llmProvider: "openai",
};

const initialPurpose: StepPurpose = {
  campaignType: "newsletter",
  customGoal: "",
};

const initialAudience: StepAudience = {
  includedAudiences: [],
  excludedAudiences: [],
};

const initialTemplate: StepTemplate = {
  mode: "existing",
};

const initialBanner: StepBanner = {
  headline: "",
  subheadline: "",
  bannerCtaUrl: "",
  bannerCtaText: "",
};

const initialCopy: StepCopy = {
  subjectLine: "",
  subjectLineVariants: [],
  previewText: "",
  heroText: "",
  mainContent: "",
  supportingContent: "",
};

const initialCTAs: StepCTAs = {
  ctas: [{ text: "", url: "", type: "primary" }],
  autoUtm: true,
};

const initialSpecialElements: StepSpecialElements = {
  countdownEnabled: false,
  discountCode: "",
  socialLinks: [],
  productIds: [],
  personalizationTags: [],
};

const initialSendSettings: StepSendSettings = {
  sendMethod: "immediate",
  smartSending: true,
  trackClicks: true,
  trackOpens: true,
};

export const useCampaignStore = create<CampaignStore>((set, get) => ({
  currentStep: "brand-setup",
  setCurrentStep: (step) => set({ currentStep: step }),
  nextStep: () => {
    const idx = STEPS.indexOf(get().currentStep);
    if (idx < STEPS.length - 1) set({ currentStep: STEPS[idx + 1] });
  },
  prevStep: () => {
    const idx = STEPS.indexOf(get().currentStep);
    if (idx > 0) set({ currentStep: STEPS[idx - 1] });
  },
  currentStepIndex: () => STEPS.indexOf(get().currentStep),

  brand: initialBrand,
  setBrand: (brand) => set((s) => ({ brand: { ...s.brand, ...brand } })),

  purpose: initialPurpose,
  setPurpose: (purpose) => set((s) => ({ purpose: { ...s.purpose, ...purpose } })),

  audience: initialAudience,
  setAudience: (audience) => set((s) => ({ audience: { ...s.audience, ...audience } })),

  template: initialTemplate,
  setTemplate: (template) => set((s) => ({ template: { ...s.template, ...template } })),

  banner: initialBanner,
  setBanner: (banner) => set((s) => ({ banner: { ...s.banner, ...banner } })),

  copy: initialCopy,
  setCopy: (copy) => set((s) => ({ copy: { ...s.copy, ...copy } })),

  ctas: initialCTAs,
  setCTAs: (ctas) => set((s) => ({ ctas: { ...s.ctas, ...ctas } })),

  specialElements: initialSpecialElements,
  setSpecialElements: (elements) =>
    set((s) => ({ specialElements: { ...s.specialElements, ...elements } })),

  sendSettings: initialSendSettings,
  setSendSettings: (settings) =>
    set((s) => ({ sendSettings: { ...s.sendSettings, ...settings } })),

  isSyncing: false,
  setSyncing: (syncing) => set({ isSyncing: syncing }),

  isCreating: false,
  setCreating: (creating) => set({ isCreating: creating }),

  campaignId: null,
  setCampaignId: (id) => set({ campaignId: id }),
  isSaving: false,
  setSaving: (saving) => set({ isSaving: saving }),

  getWizardData: () => {
    const s = get();
    return {
      brand: s.brand,
      purpose: s.purpose,
      audience: s.audience,
      template: s.template,
      banner: s.banner,
      copy: s.copy,
      ctas: s.ctas,
      specialElements: s.specialElements,
      sendSettings: s.sendSettings,
    };
  },

  reset: () =>
    set({
      currentStep: "brand-setup",
      brand: initialBrand,
      purpose: initialPurpose,
      audience: initialAudience,
      template: initialTemplate,
      banner: initialBanner,
      copy: initialCopy,
      ctas: initialCTAs,
      specialElements: initialSpecialElements,
      sendSettings: initialSendSettings,
      isSyncing: false,
      isCreating: false,
      campaignId: null,
      isSaving: false,
    }),
}));
