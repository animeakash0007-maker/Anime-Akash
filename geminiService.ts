
import { GoogleGenAI, Type } from "@google/genai";

// FIX: Always use named parameter for apiKey and direct process.env.API_KEY.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getHabitInsights = async (habitName: string) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Give me 3 short, actionable tips to build the habit: "${habitName}". Format as a JSON list of strings.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: { type: Type.STRING }
        }
      }
    });
    // FIX: Use response.text property directly, trim it before parsing as per guidelines.
    const text = response.text?.trim() || '[]';
    return JSON.parse(text);
  } catch (error) {
    console.error("Gemini Error:", error);
    return ["Stay consistent!", "Start small.", "Track your progress."];
  }
};

export const getDailyMotivation = async (completionRate: number, moodScore: number) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `The user has a ${completionRate}% habit completion rate today and a mood score of ${moodScore}/10. Give them a one-sentence motivation quote.`,
    });
    // FIX: Use response.text property directly (not a method) and provide a fallback value if undefined.
    return response.text || "Every day is a new beginning. Keep going!";
  } catch (error) {
    return "Every day is a new beginning. Keep going!";
  }
};
