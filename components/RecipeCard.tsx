import React from 'react';
import { Recipe } from '../types';
import { Clock, Users, ChefHat, Flame } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

interface RecipeCardProps {
  recipe: Recipe;
  onClose?: () => void;
}

const RecipeCard: React.FC<RecipeCardProps> = ({ recipe, onClose }) => {
  const nutritionData = [
    { name: 'Protein', value: recipe.nutrition.protein, color: '#3b82f6' },
    { name: 'Carbs', value: recipe.nutrition.carbs, color: '#10b981' },
    { name: 'Fats', value: recipe.nutrition.fats, color: '#f59e0b' },
  ];

  return (
    <div className="bg-white rounded-2xl shadow-xl overflow-hidden max-w-4xl w-full mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="relative h-64 md:h-80 w-full bg-gray-200">
        {recipe.imageUrl ? (
          <img 
            src={recipe.imageUrl} 
            alt={recipe.title} 
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="flex items-center justify-center h-full text-gray-400 flex-col gap-2">
            <ChefHat className="w-12 h-12" />
            <span>Generating delicious image...</span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent flex flex-col justify-end p-6">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-2">{recipe.title}</h2>
            <div className="flex flex-wrap gap-2">
                {recipe.tags.map(tag => (
                    <span key={tag} className="px-2 py-1 bg-white/20 backdrop-blur-md text-white text-xs rounded-full border border-white/30">
                        {tag}
                    </span>
                ))}
            </div>
        </div>
        {onClose && (
            <button 
                onClick={onClose}
                className="absolute top-4 right-4 bg-black/50 hover:bg-black/70 text-white p-2 rounded-full transition-colors backdrop-blur-sm"
            >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
        )}
      </div>

      <div className="grid md:grid-cols-3 gap-0">
        {/* Main Content */}
        <div className="md:col-span-2 p-6 md:p-8 space-y-6">
            <div className="flex items-center justify-between text-sm text-gray-600 border-b border-gray-100 pb-4">
                <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-orange-500" />
                    <span>Prep: {recipe.prepTime}</span>
                </div>
                <div className="flex items-center gap-2">
                    <Flame className="w-4 h-4 text-red-500" />
                    <span>Cook: {recipe.cookTime}</span>
                </div>
                <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-blue-500" />
                    <span>Serves {recipe.servings}</span>
                </div>
                <div className="flex items-center gap-2">
                    <ChefHat className="w-4 h-4 text-purple-500" />
                    <span>{recipe.difficulty}</span>
                </div>
            </div>

            <p className="text-gray-600 italic leading-relaxed">{recipe.description}</p>

            <div>
                <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                    Ingredients
                </h3>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {recipe.ingredients.map((ing, idx) => (
                        <li key={idx} className="flex items-center gap-2 text-gray-700 bg-gray-50 p-2 rounded-lg">
                            <span className="w-2 h-2 rounded-full bg-orange-400 shrink-0"></span>
                            <span className="font-semibold text-sm text-gray-900">{ing.amount}</span>
                            <span className="text-sm">{ing.name}</span>
                        </li>
                    ))}
                </ul>
            </div>

            <div>
                <h3 className="text-xl font-bold text-gray-900 mb-4">Instructions</h3>
                <div className="space-y-4">
                    {recipe.instructions.map((step) => (
                        <div key={step.step} className="flex gap-4">
                            <div className="shrink-0 w-8 h-8 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center font-bold text-sm">
                                {step.step}
                            </div>
                            <p className="text-gray-700 mt-1 leading-relaxed">{step.description}</p>
                        </div>
                    ))}
                </div>
            </div>
        </div>

        {/* Sidebar / Nutrition */}
        <div className="bg-gray-50 p-6 md:p-8 border-t md:border-t-0 md:border-l border-gray-100">
            <h3 className="text-lg font-bold text-gray-900 mb-6">Nutrition per Serving</h3>
            
            <div className="h-48 w-full mb-6">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={nutritionData}
                            cx="50%"
                            cy="50%"
                            innerRadius={40}
                            outerRadius={60}
                            paddingAngle={5}
                            dataKey="value"
                        >
                            {nutritionData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                        </Pie>
                        <Tooltip />
                    </PieChart>
                </ResponsiveContainer>
                <div className="flex justify-center gap-4 text-xs text-gray-500 mt-[-10px]">
                    <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-blue-500"></div>Protein</div>
                    <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-green-500"></div>Carbs</div>
                    <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-amber-500"></div>Fats</div>
                </div>
            </div>

            <div className="space-y-4">
                <div className="flex justify-between items-center p-3 bg-white rounded-lg shadow-sm border border-gray-100">
                    <span className="text-gray-600">Calories</span>
                    <span className="font-bold text-gray-900">{recipe.nutrition.calories}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-white rounded-lg shadow-sm border border-gray-100">
                    <span className="text-gray-600">Protein</span>
                    <span className="font-bold text-blue-600">{recipe.nutrition.protein}g</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-white rounded-lg shadow-sm border border-gray-100">
                    <span className="text-gray-600">Carbs</span>
                    <span className="font-bold text-green-600">{recipe.nutrition.carbs}g</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-white rounded-lg shadow-sm border border-gray-100">
                    <span className="text-gray-600">Fats</span>
                    <span className="font-bold text-amber-600">{recipe.nutrition.fats}g</span>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default RecipeCard;