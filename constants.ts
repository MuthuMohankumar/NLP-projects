import { TargetLanguage, TaskPrompt } from './types';

export const STATIC_READING_PROMPTS: Record<TargetLanguage, TaskPrompt[]> = {
  [TargetLanguage.TAMIL]: [
    {
      id: 'ta_1',
      type: 'reading',
      text: 'வானம் நீல நிறத்தில் உள்ளது. பறவைகள் வானத்தில் பறக்கின்றன.',
      translation: 'The sky is blue. Birds are flying in the sky.'
    },
    {
      id: 'ta_2',
      type: 'reading',
      text: 'நான் காலையில் சீக்கிரம் எழுந்திருப்பேன். காபி குடிப்பது எனக்கு பிடிக்கும்.',
      translation: 'I wake up early in the morning. I like drinking coffee.'
    }
  ],
  [TargetLanguage.HINDI]: [
    {
      id: 'hi_1',
      type: 'reading',
      text: 'भारत एक विशाल देश है। यहाँ अनेक भाषाएँ बोली जाती हैं।',
      translation: 'India is a vast country. Many languages are spoken here.'
    },
    {
      id: 'hi_2',
      type: 'reading',
      text: 'मुझे किताबें पढ़ना बहुत पसंद है।',
      translation: 'I like reading books very much.'
    }
  ],
  [TargetLanguage.ENGLISH]: [
    {
      id: 'en_1',
      type: 'reading',
      text: 'The quick brown fox jumps over the lazy dog.',
      translation: 'The quick brown fox jumps over the lazy dog.'
    }
  ]
};

export const UI_STRINGS = {
  title: "LinguaVoice Collector",
  subtitle: "Help us build the world's best open speech dataset.",
  startBtn: "Get Started",
  nextBtn: "Next Step",
  submitBtn: "Submit Recordings",
  micCheckTitle: "Microphone Check",
  micCheckDesc: "Please read the text below to test your microphone levels.",
  consentTitle: "Consent Form",
  readingTaskTitle: "Reading Task",
  freeSpeechTitle: "Free Speech Task",
  recording: "Recording...",
  clickToRecord: "Tap to Record",
  stop: "Stop",
  play: "Play",
  rerecord: "Re-record",
  uploading: "Uploading data to server...",
  success: "Thank you! Your contribution has been recorded.",
  generateNewPrompt: "Generate New Prompt (AI)",
};
