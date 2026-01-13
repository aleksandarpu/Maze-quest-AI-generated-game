
import { GoogleGenAI, Type } from "@google/genai";
import { QuizQuestion } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const generateQuizQuestion = async (): Promise<QuizQuestion> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: "Generate a unique fun trivia question for a maze board game. Ensure it's engaging and has 4 distinct options.",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            question: { type: Type.STRING },
            options: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              minItems: 4,
              maxItems: 4
            },
            correctAnswer: {
              type: Type.INTEGER,
              description: "Index of the correct answer (0-3)"
            }
          },
          required: ["question", "options", "correctAnswer"]
        }
      }
    });

    const jsonStr = response.text.trim();
    return JSON.parse(jsonStr) as QuizQuestion;
  } catch (error) {
    console.error("Failed to generate question:", error);
    // Fallback question
    return {
      question: "Which planet is known as the Red Planet?",
      options: ["Earth", "Mars", "Jupiter", "Venus"],
      correctAnswer: 1
    };
  }
};
