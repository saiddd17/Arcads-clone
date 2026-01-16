
export enum Vibe {
  CASUAL_UGC = 'Casual UGC',
  CORPORATE_PROFESSIONAL = 'Corporate Professional',
  ENERGETIC_CREATOR = 'Energetic Creator',
  MINIMALIST_TECH = 'Minimalist Tech',
  FRIENDLY_EXPLAINER = 'Friendly Explainer',
  CUSTOM = 'Custom'
}

export interface AIActor {
  id: string;
  name: string;
  vibe: Vibe;
  thumbnail: string;
  gender: 'male' | 'female' | 'non-binary';
  isCustom?: boolean;
}

export type AspectRatio = '9:16' | '16:9' | '1:1';
export type VoiceTone = 'Professional' | 'Excited' | 'Calm' | 'Friendly';

export enum GenerationStatus {
  IDLE = 'IDLE',
  OPTIMIZING = 'OPTIMIZING',
  GENERATING_PREVIEW = 'GENERATING_PREVIEW',
  RENDERING_VIDEO = 'RENDERING_VIDEO',
  CUSTOMIZING_ACTOR = 'CUSTOMIZING_ACTOR',
  COMPLETED = 'COMPLETED',
  ERROR = 'ERROR'
}

export interface VideoProject {
  id: string;
  actorId: string;
  script: string;
  language: string;
  tone: VoiceTone;
  aspectRatio: AspectRatio;
  videoUrl?: string;
  previewUrl?: string;
  captions?: string[];
}

export interface AppState {
  status: GenerationStatus;
  progress: number;
  message: string;
}

export interface ActorCustomization {
  facialFeatures: string;
  clothing: string;
  background: string;
}
