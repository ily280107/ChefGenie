import { GoogleGenAI, Type, Schema, GenerateContentResponse } from "@google/genai";
import { Recipe } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Schema for structured recipe output
const recipeSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING, description: "Name of the dish" },
    description: { type: Type.STRING, description: "A tempting short description" },
    cuisine: { type: Type.STRING },
    prepTime: { type: Type.STRING, description: "e.g. 15 mins" },
    cookTime: { type: Type.STRING, description: "e.g. 45 mins" },
    servings: { type: Type.INTEGER },
    difficulty: { type: Type.STRING, enum: ["Easy", "Medium", "Hard"] },
    ingredients: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          amount: { type: Type.STRING }
        }
      }
    },
    instructions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          step: { type: Type.INTEGER },
          description: { type: Type.STRING }
        }
      }
    },
    nutrition: {
      type: Type.OBJECT,
      properties: {
        calories: { type: Type.INTEGER },
        protein: { type: Type.INTEGER, description: "in grams" },
        carbs: { type: Type.INTEGER, description: "in grams" },
        fats: { type: Type.INTEGER, description: "in grams" }
      }
    },
    tags: {
      type: Type.ARRAY,
      items: { type: Type.STRING }
    },
    imagePrompt: { type: Type.STRING, description: "A highly descriptive prompt to generate a photorealistic image of this dish." }
  },
  required: ["title", "description", "ingredients", "instructions", "nutrition", "imagePrompt"]
};

export const generateRecipe = async (prompt: string): Promise<Recipe> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Generate a detailed recipe based on this request: "${prompt}". Make it gourmet but accessible.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: recipeSchema,
        temperature: 0.7,
      }
    });

    const text = response.text;
    if (!text) throw new Error("No text returned from API");
    
    const data = JSON.parse(text) as Omit<Recipe, 'id' | 'imageUrl'>;
    return {
      ...data,
      id: crypto.randomUUID(),
    };
  } catch (error) {
    console.error("Recipe generation failed:", error);
    throw error;
  }
};

export const generateRecipeImage = async (imagePrompt: string): Promise<string | null> => {
  try {
    // Using gemini-2.5-flash-image for image generation
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-image",
      contents: imagePrompt,
      config: {
        // No responseMimeType for image models
      }
    });

    // Extract image from parts
    if (response.candidates && response.candidates[0].content.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData && part.inlineData.data) {
          const mimeType = part.inlineData.mimeType || 'image/png';
          return `data:${mimeType};base64,${part.inlineData.data}`;
        }
      }
    }
    return null;
  } catch (error) {
    console.error("Image generation failed:", error);
    return null; 
  }
};

export const chatWithSousChef = async (history: {role: 'user'|'model', text: string}[], message: string) => {
  const chat = ai.chats.create({
    model: 'gemini-2.5-flash',
    history: history.map(h => ({
      role: h.role,
      parts: [{ text: h.text }]
    })),
    config: {
      systemInstruction: "You are Chef Genie, a world-class culinary expert. You are helpful, concise, and passionate about food. You help users with cooking tips, substitutions, and techniques."
    }
  });

  const result = await chat.sendMessage({ message });
  return result.text;
};