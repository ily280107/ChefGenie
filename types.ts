export interface Ingredient {
  name: string;
  amount: string;
}

export interface InstructionStep {
  step: number;
  description: string;
}

export interface MacroNutrients {
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
}

export interface Recipe {
  id: string;
  title: string;
  description: string;
  cuisine: string;
  prepTime: string;
  cookTime: string;
  servings: number;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  ingredients: Ingredient[];
  instructions: InstructionStep[];
  nutrition: MacroNutrients;
  tags: string[];
  imagePrompt?: string; // Used to generate the image
  imageUrl?: string; // Populated after image generation
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

export enum ViewState {
  HOME = 'HOME',
  RECIPE_GENERATOR = 'RECIPE_GENERATOR',
  SAVED_RECIPES = 'SAVED_RECIPES',
}