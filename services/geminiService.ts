import { GoogleGenAI, Type } from "@google/genai";
import { TargetLanguage, SpeakerType, TaskPrompt } from '../types';

let genAI: GoogleGenAI | null = null;

const getAIClient = () => {
  if (!genAI) {
    const apiKey = process.env.API_KEY;
    if (apiKey) {
      genAI = new GoogleGenAI({ apiKey });
    } else {
      console.warn("API Key not found in environment variables.");
    }
  }
  return genAI;
};

export const generateFreeSpeechPrompt = async (
  language: TargetLanguage,
  speakerType: SpeakerType
): Promise<TaskPrompt | null> => {
  const ai = getAIClient();
  if (!ai) return null;

  try {
    const prompt = `Generate a single engaging topic for a ${speakerType.toLowerCase()} to speak about freely in ${language}. 
    Return a JSON object with 'topic_title' (in ${language}), 'description' (in ${language}), and 'translation' (in English).
    Ensure the topic is simple and culturally relevant.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            topic_title: { type: Type.STRING },
            description: { type: Type.STRING },
            translation: { type: Type.STRING },
          },
        },
      },
    });

    const text = response.text;
    if (!text) return null;
    
    const data = JSON.parse(text);

    return {
      id: `gen_${Date.now()}`,
      type: 'free_speech',
      text: `${data.topic_title}\n\n${data.description}`,
      translation: data.translation
    };

  } catch (error) {
    console.error("Error generating prompt:", error);
    return null;
  }
};

export const generateReadingPrompt = async (
    language: TargetLanguage
): Promise<TaskPrompt | null> => {
    const ai = getAIClient();
    if (!ai) return null;

    try {
        const prompt = `Generate a unique, medium-length sentence in ${language} suitable for reading aloud for a dataset. 
        It should cover diverse phonemes. Return JSON with 'sentence' and 'english_translation'.`;

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        sentence: { type: Type.STRING },
                        english_translation: { type: Type.STRING },
                    }
                }
            }
        });
        
        const text = response.text;
        if (!text) return null;
        const data = JSON.parse(text);

        return {
            id: `gen_read_${Date.now()}`,
            type: 'reading',
            text: data.sentence,
            translation: data.english_translation
        };
    } catch (e) {
        console.error("Error generating reading prompt", e);
        return null;
    }
}
