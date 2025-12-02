import React, { useState } from 'react';
import { ChefHat, Search, Sparkles, BookOpen, ArrowRight, Loader2, Utensils } from 'lucide-react';
import { Recipe, ViewState } from './types';
import { generateRecipe, generateRecipeImage } from './services/ai';
import RecipeCard from './components/RecipeCard';
import ChatWidget from './components/ChatWidget';

const App: React.FC = () => {
  const [viewState, setViewState] = useState<ViewState>(ViewState.HOME);
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentRecipe, setCurrentRecipe] = useState<Recipe | null>(null);
  const [generatedCount, setGeneratedCount] = useState(0);

  const handleGenerate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!prompt.trim()) return;

    setIsGenerating(true);
    setCurrentRecipe(null);
    setViewState(ViewState.RECIPE_GENERATOR);

    try {
      // 1. Generate text
      const recipe = await generateRecipe(prompt);
      setCurrentRecipe(recipe);
      setGeneratedCount(prev => prev + 1);

      // 2. Generate image in background (progressive enhancement)
      if (recipe.imagePrompt) {
        generateRecipeImage(recipe.imagePrompt).then((imgUrl) => {
          if (imgUrl) {
            setCurrentRecipe(prev => prev ? { ...prev, imageUrl: imgUrl } : null);
          }
        });
      }

    } catch (error) {
      console.error("Failed to generate recipe", error);
      // Could show toast error here
    } finally {
      setIsGenerating(false);
    }
  };

  const predefinedPrompts = [
    "High-protein vegetarian dinner under 30 mins",
    "Gluten-free chocolate dessert for kids",
    "Spicy Thai curry with shrimp and basil",
    "Classic Italian lasagna with homemade sauce"
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Navigation */}
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div 
            className="flex items-center gap-2 cursor-pointer" 
            onClick={() => {
                setViewState(ViewState.HOME);
                setCurrentRecipe(null);
            }}
          >
            <div className="bg-gradient-to-tr from-orange-500 to-red-500 p-2 rounded-lg text-white">
                <ChefHat className="w-6 h-6" />
            </div>
            <span className="font-bold text-xl text-gray-900 tracking-tight">ChefGenie</span>
          </div>
          
          <div className="flex items-center gap-6">
            <button 
                className={`text-sm font-medium transition-colors ${viewState === ViewState.HOME ? 'text-orange-600' : 'text-gray-500 hover:text-gray-900'}`}
                onClick={() => setViewState(ViewState.HOME)}
            >
                Home
            </button>
            <button 
                 className={`text-sm font-medium transition-colors ${viewState === ViewState.RECIPE_GENERATOR ? 'text-orange-600' : 'text-gray-500 hover:text-gray-900'}`}
                 onClick={() => {
                     if (currentRecipe) setViewState(ViewState.RECIPE_GENERATOR);
                     else document.getElementById('recipe-input')?.focus();
                 }}
            >
                Generator
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {viewState === ViewState.HOME && (
          <div className="flex flex-col items-center justify-center min-h-[80vh] text-center space-y-12 animate-in fade-in zoom-in duration-500">
            <div className="space-y-6 max-w-3xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-100 text-orange-700 text-sm font-medium">
                <Sparkles className="w-4 h-4" />
                <span>Powered by Gemini 2.5 Flash</span>
              </div>
              <h1 className="text-5xl md:text-7xl font-extrabold text-gray-900 tracking-tight leading-tight">
                Your Personal <br/>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-red-600">AI Chef & Nutritionist</span>
              </h1>
              <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                Turn ingredients into gourmet meals instantly. Get full recipes, stunning photos, and detailed nutritional breakdowns in seconds.
              </p>
            </div>

            <div className="w-full max-w-2xl relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-orange-500 to-red-500 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
              <form onSubmit={handleGenerate} className="relative bg-white rounded-xl shadow-xl p-2 flex items-center gap-2">
                <div className="pl-4 text-gray-400">
                  <Search className="w-6 h-6" />
                </div>
                <input
                  id="recipe-input"
                  type="text"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="What do you want to eat today? (e.g., 'Avocado toast with a twist')"
                  className="flex-1 bg-transparent border-none text-lg text-gray-900 placeholder-gray-400 focus:ring-0 focus:outline-none py-3"
                  autoComplete="off"
                />
                <button
                  type="submit"
                  disabled={isGenerating || !prompt.trim()}
                  className="bg-gray-900 text-white px-6 py-3 rounded-lg font-semibold hover:bg-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {isGenerating ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Generate <ArrowRight className="w-4 h-4" /></>}
                </button>
              </form>
            </div>

            <div className="flex flex-wrap justify-center gap-3">
              {predefinedPrompts.map((p, i) => (
                <button
                  key={i}
                  onClick={() => {
                    setPrompt(p);
                    // Optional: Auto submit or just fill
                  }}
                  className="px-4 py-2 bg-white border border-gray-200 rounded-full text-sm text-gray-600 hover:border-orange-500 hover:text-orange-500 transition-colors shadow-sm"
                >
                  {p}
                </button>
              ))}
            </div>

            {/* Feature Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-left mt-16 w-full">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition">
                    <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center mb-4">
                        <BookOpen className="w-6 h-6" />
                    </div>
                    <h3 className="font-bold text-lg mb-2">Detailed Instructions</h3>
                    <p className="text-gray-600">Step-by-step guides tailored to your skill level, ensuring perfect results every time.</p>
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition">
                    <div className="w-12 h-12 bg-green-100 text-green-600 rounded-xl flex items-center justify-center mb-4">
                        <Utensils className="w-6 h-6" />
                    </div>
                    <h3 className="font-bold text-lg mb-2">Smart Nutrition</h3>
                    <p className="text-gray-600">Visual breakdowns of macros (protein, carbs, fats) and calories for every generated dish.</p>
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition">
                    <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-xl flex items-center justify-center mb-4">
                        <Sparkles className="w-6 h-6" />
                    </div>
                    <h3 className="font-bold text-lg mb-2">AI Imagery</h3>
                    <p className="text-gray-600">Visualizing your culinary creation before you even start cooking with generative AI.</p>
                </div>
            </div>
          </div>
        )}

        {viewState === ViewState.RECIPE_GENERATOR && (
          <div className="w-full flex flex-col items-center">
            {isGenerating && !currentRecipe ? (
               <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
                  <div className="relative">
                    <div className="w-16 h-16 border-4 border-orange-200 border-t-orange-500 rounded-full animate-spin"></div>
                    <div className="absolute inset-0 flex items-center justify-center">
                        <ChefHat className="w-6 h-6 text-orange-500" />
                    </div>
                  </div>
                  <h2 className="text-2xl font-bold text-gray-800 animate-pulse">Dreaming up a recipe...</h2>
                  <p className="text-gray-500">Checking the pantry, consulting Michelin chefs.</p>
               </div>
            ) : currentRecipe ? (
                <div className="w-full space-y-6">
                    <div className="flex justify-between items-center w-full max-w-4xl mx-auto">
                        <button 
                            onClick={() => setViewState(ViewState.HOME)}
                            className="text-gray-500 hover:text-gray-900 flex items-center gap-2"
                        >
                            <ArrowRight className="w-4 h-4 rotate-180" /> Back to Search
                        </button>
                        <h2 className="text-sm font-medium text-gray-400 uppercase tracking-wider">
                            Generated by Gemini
                        </h2>
                    </div>
                    <RecipeCard recipe={currentRecipe} />
                </div>
            ) : null}
          </div>
        )}

      </main>

      <ChatWidget />
      
      <footer className="bg-white border-t border-gray-200 py-8 mt-12">
        <div className="max-w-7xl mx-auto px-4 text-center text-gray-500 text-sm">
            <p>&copy; {new Date().getFullYear()} ChefGenie AI. All rights reserved.</p>
            <p className="mt-2">Disclaimer: AI generated recipes should be reviewed before cooking. Check for allergies.</p>
        </div>
      </footer>
    </div>
  );
};

export default App;