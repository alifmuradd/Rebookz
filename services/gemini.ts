
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateSmartDescription = async (title: string, author: string, condition: string) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Write a 2-sentence marketing blurb for a used textbook called "${title}" by ${author}. The condition is "${condition}". Make it sound appealing to a university student at UPNM.`,
    });
    return response.text || "Perfect for your upcoming semester!";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Great textbook for your course requirements.";
  }
};
