export interface Character {
  id: string;
  name: string;
  description: string;
  prompt: string;
  imageUrl: string | null;
  isLoading: boolean;
}

export interface Scene {
  id: string;
  name: string;
  draftImagePrompt: string;
  draftVideoPrompt: string;
}

export interface ProcessedScene extends Scene {
  safetyAudit: string;
  finalImagePrompt: string;
  finalVideoPrompt: string;
  directorNotes: string;
  generatedImageUrl: string | null;
  generatedVideoUrl: string | null;
  isGeneratingImage: boolean;
  isGeneratingVideo: boolean;
  videoGenerationStatus: string;
}

export type AspectRatio = "16:9" | "2.39:1" | "9:16" | "1:1" | "4:3" | "3:4";

// --- NEW TYPES ---
export interface ScriptScores {
  plot: number;
  characterDevelopment: number;
  dialogue: number;
}

export interface ScriptAnalysis {
  scores: ScriptScores;
  suggestions: string;
}

export interface ApiKey {
  id: number;
  key: string;
  status: 'ready' | 'used' | 'error' | 'active';
}
