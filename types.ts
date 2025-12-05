export enum AppStep {
  INTRO = 'INTRO',
  CONSENT = 'CONSENT',
  MIC_CHECK = 'MIC_CHECK',
  TASK_READING = 'TASK_READING',
  TASK_FREE_SPEECH = 'TASK_FREE_SPEECH',
  REVIEW_UPLOAD = 'REVIEW_UPLOAD',
  COMPLETED = 'COMPLETED'
}

export enum TargetLanguage {
  TAMIL = 'Tamil',
  HINDI = 'Hindi',
  ENGLISH = 'English' // Fallback/Control
}

export enum SpeakerType {
  ADULT = 'Adult',
  CHILD = 'Child'
}

export interface RecordingData {
  id: string;
  blob: Blob;
  url: string;
  duration: number; // in seconds
  taskType: 'reading' | 'free_speech';
  promptId?: string;
  transcription?: string; // Optional AI transcription for validation
}

export interface TaskPrompt {
  id: string;
  text: string;
  translation?: string; // English translation for reference
  type: 'reading' | 'free_speech';
}

export interface UserProfile {
  language: TargetLanguage;
  speakerType: SpeakerType;
  consentGiven: boolean;
  parentalConsentGiven?: boolean; // If child
}
