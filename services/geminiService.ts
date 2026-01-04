
import { GoogleGenAI, Type } from "@google/genai";
import { Question } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });

export async function generateMemeQuestions(category: string): Promise<Question[]> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Generate 10 funny and highly engaging trivia questions about internet memes and viral trends specifically from the category/year: ${category}. 
      Focus on Gen Z humor (slang like "no cap", "rizz", "gyatt", "aura", "sigma", etc.).
      Each question must test knowledge of the meme's origin, the person in it, or what the meme is called.
      Include 4 options and mark the correct index (0-3).`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.INTEGER },
              question: { type: Type.STRING },
              options: { 
                type: Type.ARRAY, 
                items: { type: Type.STRING } 
              },
              correctAnswer: { type: Type.INTEGER },
              explanation: { type: Type.STRING }
            },
            required: ["id", "question", "options", "correctAnswer", "explanation"]
          }
        }
      }
    });

    const questions: Question[] = JSON.parse(response.text || "[]");
    return questions;
  } catch (error) {
    console.error("Error generating questions:", error);
    // Fallback static questions if API fails
    return [
      {
        id: 1,
        question: "Who is the 'King of Rizz' that went viral in 2023?",
        options: ["Baby Gronk", "The Rizzler", "Livvy Dunne", "Duke Dennis"],
        correctAnswer: 3,
        explanation: "Duke Dennis is widely associated with the origin and popularization of 'Rizz'."
      },
      {
        id: 2,
        question: "What was the name of the viral song that sparked the 'Grimace Shake' trend?",
        options: ["Shake It Off", "Grimace Freestyle", "The McRib Is Back", "Actually there was no specific song"],
        correctAnswer: 3,
        explanation: "The Grimace Shake trend was more about the horror-movie style reaction videos than a specific song."
      }
    ];
  }
}
