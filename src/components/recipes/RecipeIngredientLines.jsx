import { useState, useRef, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, X, GripVertical, ChefHat, Sparkles, Loader2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';

const WEIGHT_UNITS = ['g', 'oz', 'lb', 'kg'];
const VOLUME_UNITS = ['ml', 'tsp', 'tbsp', 'cup', 'liter', 'gallon'];
const COUNT_UNITS = ['each'];
const ALL_UNITS = [...WEIGHT_UNITS, ...VOLUME_UNITS, ...COUNT_UNITS, 'bag', 'bunch', 'case'];

const WEIGHT_TO_GRAMS = { g: 1, oz: 28.3495, lb: 453.592, kg: 1000 };
const VOLUME_TO_ML = { ml: 1, tsp: 4.929, tbsp: 14.787, cup: 236.588, liter: 1000, gallon: 3785.41 };

function getConversionFactor(fromUnit, toUnit) {
  if (fromUnit === toUnit) return 1;
  if (WEIGHT_TO_GRAMS[fromUnit] && WEIGHT_TO_GRAMS[toUnit])
    return WEIGHT_TO_GRAMS[fromUnit] / WEIGHT_TO_GRAMS[toUnit];
  if (VOLUME_TO_ML[fromUnit] && VOLUME_TO_ML[toUnit])
    return VOLUME_TO_ML[fromUnit] / VOLUME_TO_ML[toUnit];
  return 1;
}

function getCompatibleUnits(baseUnit) {
  if (!baseUnit) return ALL_UNITS;
  if (WEIGHT_UNITS.includes(baseUnit)) return WEIGHT_UNITS;
  if (VOLUME_UNITS.includes(baseUnit)) return VOLUME_UNITS;
  return [baseUnit, ...COUNT_UNITS].filter((v, i, a) => a.indexOf(v) === i);
}

function calcLineCost(quantity, unit, ing) {
  if (!ing || !quantity) return 0;
  const baseUnit = ing.usable_unit || ing.purchase_unit;
  const costPerBase = ing.cost_per_usable_unit || 0;
  const factor = getConversionFactor(unit, baseUnit);
  return (parseFloat(quantity) || 0) * costPerBase * factor;
}

// Convert a recipe into a virtual ingredient shape for use as a sub-recipe line item
function recipeAsIngredient(recipe) {
  return {
    id: `recipe:${recipe.id}`,
    name: `[Recipe] ${recipe.name}`,
    usable_unit: recipe.yield_unit || 'portion',
    purchase_unit: recipe.yield_unit || 'portion',
    // cost per one portion of the sub-recipe
    cost_per_usable_unit: recipe.yield_quantity > 0
      ? (recipe.total_cost || 0) / (recipe.yield_quantity || 1)
      : 0,
    // pass-through allergens collected from the sub-recipe's ingredients
    allergens: recipe._allergens || [],
    _is_recipe: true,
    _recipe_yield: recipe.yield_quantity || 1,
  };
}

export default function RecipeIngredientLines({ lines, allIngredients, allRecipes = [], currentRecipeId, recipeName, recipeCategory, onChange }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState([]);
  const searchRef = useRef(null);

  // Build unified searchable list: real ingredients + other recipes as sub-recipes
  const recipeIngredients = allRecipes
    .filter(r => r.id !== currentRecipeId && r.is_active !== false)
    .map(recipeAsIngredient);

  const combinedList = [...allIngredients, ...recipeIngredients];

  useEffect(() => {
    if (searchTerm.length > 0) {
      setSearchResults(
        combinedList.filter(item =>
          item.name.toLowerCase().includes(searchTerm.toLowerCase())
        ).slice(0, 10)
      );
    } else {
      setSearchResults([]);
    }
  }, [searchTerm, allIngredients, allRecipes]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowSearch(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const addIngredient = (item) => {
    const unit = item.usable_unit || item.purchase_unit || 'each';
    onChange([...lines, {
      ingredient_id: item.id,
      ingredient_name: item.name,
      quantity: 0,
      unit,
      line_cost: 0,
    }]);
    setSearchTerm('');
    setShowSearch(false);
  };

  const updateLine = (index, field, value) => {
    const updated = lines.map((line, i) => {
      if (i !== index) return line;
      const newLine = { ...line, [field]: value };
      const ing = combinedList.find(ig => ig.id === newLine.ingredient_id);
      newLine.line_cost = calcLineCost(newLine.quantity, newLine.unit, ing);
      return newLine;
    });
    onChange(updated);
  };

  const removeLine = (index) => {
    onChange(lines.filter((_, i) => i !== index));
  };

  const totalCost = lines.reduce((sum, l) => sum + (l.line_cost || 0), 0);

  const handleAISuggest = async () => {
    if (!recipeName) return;
    setAiLoading(true);
    setAiSuggestions([]);
    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `You are a professional chef. Suggest a realistic ingredient list for a restaurant recipe named "${recipeName}"${recipeCategory ? ` (category: ${recipeCategory})` : ''}. Return typical professional kitchen quantities and units. Only include ingredients from this available list: ${allIngredients.map(i => i.name).join(', ')}. Match names exactly as given.`,
      response_json_schema: {
        type: 'object',
        properties: {
          ingredients: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                name: { type: 'string' },
                quantity: { type: 'number' },
                unit: { type: 'string' },
              },
            },
          },
        },
      },
    });
    const suggested = (result.ingredients || []).map(s => {
      const match = allIngredients.find(i => i.name.toLowerCase() === s.name.toLowerCase());
      return match ? { ...s, ingredient: match } : null;
    }).filter(Boolean);
    setAiSuggestions(suggested);
    setAiLoading(false);
  };

  const addAISuggestion = (s) => {
    const unit = s.unit || s.ingredient.usable_unit || s.ingredient.purchase_unit || 'each';
    const ing = s.ingredient;
    onChange([...lines, {
      ingredient_id: ing.id,
      ingredient_name: ing.name,
      quantity: s.quantity || 0,
      unit,
      line_cost: calcLineCost(s.quantity, unit, ing),
    }]);
    setAiSuggestions(prev => prev.filter(x => x.ingredient.id !== ing.id));
  };

  const addAllAISuggestions = () => {
    const newLines = aiSuggestions.map(s => {
      const unit = s.unit || s.ingredient.usable_unit || s.ingredient.purchase_unit || 'each';
      return {
        ingredient_id: s.ingredient.id,
        ingredient_name: s.ingredient.name,
        quantity: s.quantity || 0,
        unit,
        line_cost: calcLineCost(s.quantity, unit, s.ingredient),
      };
    });
    onChange([...lines, ...newLines]);
    setAiSuggestions([]);
  };

  return (
    <div className="bg-card border border-border rounded-xl p-6 space-y-4">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <h3 className="text-lg font-semibold">Ingredients</h3>
        <div className="flex items-center gap-3">
          <p className="text-sm text-muted-foreground">
            Total: <span className="text-primary font-semibold">${totalCost.toFixed(2)}</span>
          </p>
          {recipeName && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleAISuggest}
              disabled={aiLoading}
              className="gap-1.5 text-xs border-purple-200 text-purple-700 hover:bg-purple-50"
            >
              {aiLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
              AI Suggest
            </Button>
          )}
        </div>
      </div>

      {/* AI Suggestions Panel */}
      {aiSuggestions.length > 0 && (
        <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-purple-800 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> AI Suggested Ingredients
            </p>
            <Button size="sm" variant="outline" onClick={addAllAISuggestions} className="text-xs border-purple-300 text-purple-700 hover:bg-purple-100">
              Add All
            </Button>
          </div>
          <div className="space-y-1.5">
            {aiSuggestions.map((s) => (
              <div key={s.ingredient.id} className="flex items-center justify-between gap-2 bg-white rounded-md px-3 py-2 border border-purple-100">
                <span className="text-sm font-medium">{s.ingredient.name}</span>
                <span className="text-xs text-muted-foreground">{s.quantity} {s.unit}</span>
                <Button size="sm" variant="ghost" onClick={() => addAISuggestion(s)} className="text-xs h-6 px-2 text-purple-700 hover:bg-purple-50">
                  <Plus className="w-3 h-3 mr-1" /> Add
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Ingredient lines */}
      <div className="space-y-2">
        {lines.map((line, index) => {
          const ing = combinedList.find(ig => ig.id === line.ingredient_id);
          const isSubRecipe = line.ingredient_id?.startsWith('recipe:');
          const baseUnit = ing ? (ing.usable_unit || ing.purchase_unit) : null;
          const compatibleUnits = getCompatibleUnits(baseUnit);

          return (
            <div key={index} className={`flex items-center gap-2 rounded-lg p-2 ${isSubRecipe ? 'bg-primary/8 border border-primary/20' : 'bg-secondary/50'}`}>
              <GripVertical className="w-4 h-4 text-muted-foreground shrink-0 cursor-grab" />
              {isSubRecipe && <ChefHat className="w-3.5 h-3.5 text-primary shrink-0" />}
              <span className="text-sm font-medium min-w-[100px] truncate flex-1">{line.ingredient_name}</span>
              <Input
                type="number"
                min="0"
                step="0.01"
                value={line.quantity || ''}
                onChange={e => updateLine(index, 'quantity', parseFloat(e.target.value) || 0)}
                className="w-20 h-8 text-sm shrink-0"
                placeholder="Qty"
              />
              <Select
                value={line.unit || baseUnit || 'each'}
                onValueChange={val => updateLine(index, 'unit', val)}
              >
                <SelectTrigger className="w-24 h-8 text-xs shrink-0">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {compatibleUnits.map(u => (
                    <SelectItem key={u} value={u}>{u}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <span className="text-sm font-medium text-primary shrink-0 w-14 text-right">
                ${(line.line_cost || 0).toFixed(2)}
              </span>
              <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0" onClick={() => removeLine(index)}>
                <X className="w-3.5 h-3.5" />
              </Button>
            </div>
          );
        })}
      </div>

      {/* Add ingredient search */}
      <div className="relative" ref={searchRef}>
        <div className="flex gap-2">
          <Input
            placeholder="Search ingredient to add..."
            value={searchTerm}
            onChange={e => { setSearchTerm(e.target.value); setShowSearch(true); }}
            onFocus={() => setShowSearch(true)}
            className="flex-1"
          />
          <Button variant="outline" size="icon" onClick={() => setShowSearch(!showSearch)}>
            <Plus className="w-4 h-4" />
          </Button>
        </div>
        {showSearch && searchResults.length > 0 && (
          <div className="absolute z-10 top-full mt-1 w-full bg-popover border border-border rounded-lg shadow-lg max-h-48 overflow-y-auto">
            {searchResults.map(item => (
              <button
                key={item.id}
                className="w-full text-left px-4 py-2.5 hover:bg-secondary transition-colors text-sm flex justify-between items-center gap-2"
                onClick={() => addIngredient(item)}
              >
                <span className="flex items-center gap-1.5">
                  {item._is_recipe && <ChefHat className="w-3 h-3 text-primary shrink-0" />}
                  {item.name}
                </span>
                <span className="text-xs text-muted-foreground shrink-0">
                  ${(item.cost_per_usable_unit || 0).toFixed(4)}/{item.usable_unit || item.purchase_unit}
                </span>
              </button>
            ))}
          </div>
        )}
        {showSearch && searchTerm && searchResults.length === 0 && (
          <div className="absolute z-10 top-full mt-1 w-full bg-popover border border-border rounded-lg shadow-lg p-4 text-sm text-muted-foreground text-center">
            No ingredients found. Add it in the Ingredients page first.
          </div>
        )}
      </div>
    </div>
  );
}