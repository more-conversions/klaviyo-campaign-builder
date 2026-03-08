// ===== Campaign Builder Types =====

export type CampaignType =
  | "newsletter"
  | "product-launch"
  | "sale-promotion"
  | "re-engagement"
  | "seasonal"
  | "announcement"
  | "other";

export type LLMProvider = "openai" | "anthropic";

export type SendMethod = "immediate" | "scheduled" | "smart_send_time";

// ===== Brand & Setup =====

export interface BrandConfig {
  brandId?: string;
  name: string;
  tonality: string;
  targetAudience: string;
  klaviyoApiKey: string;
  llmProvider: LLMProvider;
  syncedAt?: string;
}

// ===== Brand (persisted) =====

export interface BrandRecord {
  id: string;
  name: string;
  slug: string;
  klaviyoApiKeyMasked: string;
  tonality: string;
  targetAudience: string;
  llmProvider: LLMProvider;
  syncedAt: string | null;
  createdAt: string;
  updatedAt: string;
  campaignCount: number;
}

export interface BrandCreateInput {
  name: string;
  klaviyoApiKey: string;
  tonality?: string;
  targetAudience?: string;
  llmProvider?: LLMProvider;
}

export interface BrandUpdateInput {
  name?: string;
  klaviyoApiKey?: string;
  tonality?: string;
  targetAudience?: string;
  llmProvider?: LLMProvider;
  syncedAt?: string | null;
}

// ===== Campaign (persisted) =====

export interface CampaignRecord {
  id: string;
  name: string;
  status: string;
  klaviyoCampaignId: string | null;
  campaignType: string;
  customGoal: string;
  wizardData: CampaignWizardData;
  brand: { id: string; name: string; slug: string };
  createdAt: string;
  updatedAt: string;
}

// ===== Klaviyo Entities =====

export interface KlaviyoList {
  id: string;
  name: string;
  type: "list" | "segment";
  profileCount?: number;
}

export interface KlaviyoTemplate {
  id: string;
  name: string;
  html?: string;
  updatedAt?: string;
}

export interface KlaviyoCampaign {
  id: string;
  name: string;
  status: string;
  subjectLine?: string;
  previewText?: string;
  sendTime?: string;
  audiences?: string[];
  openRate?: number;
  clickRate?: number;
  templateId?: string;
  htmlSummary?: string;
}

// ===== Wizard Step Data =====

export interface StepPurpose {
  campaignType: CampaignType;
  customGoal: string;
  aiSuggestions?: string[];
}

export interface StepAudience {
  includedAudiences: KlaviyoList[];
  excludedAudiences: KlaviyoList[];
}

export interface StepTemplate {
  mode: "existing" | "new";
  selectedTemplateId?: string;
  templateName?: string;
}

export interface StepBanner {
  imageUrl?: string;
  headline: string;
  subheadline: string;
  bannerCtaUrl: string;
  bannerCtaText: string;
}

export interface StepCopy {
  subjectLine: string;
  subjectLineVariants: string[];
  previewText: string;
  heroText: string;
  mainContent: string;
  supportingContent: string;
}

export interface CTA {
  text: string;
  url: string;
  type: "primary" | "secondary";
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
}

export interface StepCTAs {
  ctas: CTA[];
  autoUtm: boolean;
}

export interface StepSpecialElements {
  countdownEnabled: boolean;
  countdownEndDate?: string;
  discountCode?: string;
  socialLinks: { platform: string; url: string }[];
  productIds: string[];
  personalizationTags: string[];
}

export interface StepSendSettings {
  sendMethod: SendMethod;
  scheduledDate?: string;
  smartSending: boolean;
  trackClicks: boolean;
  trackOpens: boolean;
}

// ===== Combined Campaign Data =====

export interface CampaignWizardData {
  brand: BrandConfig;
  purpose: StepPurpose;
  audience: StepAudience;
  template: StepTemplate;
  banner: StepBanner;
  copy: StepCopy;
  ctas: StepCTAs;
  specialElements: StepSpecialElements;
  sendSettings: StepSendSettings;
}

// ===== Pinecone =====

export interface CampaignEmbedding {
  id: string;
  values: number[];
  metadata: {
    campaign_id: string;
    campaign_name: string;
    subject_line: string;
    preview_text: string;
    send_date: string;
    campaign_type: string;
    audiences: string;
    open_rate: number;
    click_rate: number;
    template_id: string;
    html_content_summary: string;
  };
}

export interface SimilarCampaign {
  campaign: KlaviyoCampaign;
  score: number;
}

// ===== AI =====

export interface AIGenerateRequest {
  type: "subject_line" | "preview_text" | "body_copy" | "cta" | "headline" | "subheadline";
  context: {
    campaignType: CampaignType;
    brandName: string;
    tonality: string;
    goal?: string;
    existingCopy?: string;
    similarCampaigns?: SimilarCampaign[];
  };
  count?: number;
}

export interface AIGenerateResponse {
  suggestions: string[];
  reasoning?: string;
}

// ===== Wizard State =====

export type WizardStep =
  | "brand-setup"
  | "campaign-purpose"
  | "audience"
  | "template"
  | "banner"
  | "copy"
  | "ctas"
  | "special-elements"
  | "send-settings"
  | "review";

export const WIZARD_STEPS: { key: WizardStep; label: string; icon: string }[] = [
  { key: "brand-setup", label: "Brand & Setup", icon: "Settings" },
  { key: "campaign-purpose", label: "Kampagnen-Zweck", icon: "Target" },
  { key: "audience", label: "Zielgruppe", icon: "Users" },
  { key: "template", label: "Template", icon: "Layout" },
  { key: "banner", label: "Banner & Hero", icon: "Image" },
  { key: "copy", label: "Copy & Content", icon: "FileText" },
  { key: "ctas", label: "CTAs", icon: "MousePointerClick" },
  { key: "special-elements", label: "Besondere Elemente", icon: "Sparkles" },
  { key: "send-settings", label: "Versand", icon: "Send" },
  { key: "review", label: "Review & Erstellen", icon: "CheckCircle" },
];
