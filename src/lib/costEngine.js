// Unit conversion factors to grams (weight) or ml (volume)
const WEIGHT_TO_GRAMS = {
  g: 1,
  oz: 28.3495,
  lb: 453.592,
  kg: 1000,
};

const VOLUME_TO_ML = {
  ml: 1,
  tsp: 4.929,
  tbsp: 14.787,
  cup: 236.588,
  liter: 1000,
  gallon: 3785.41,
};

function getConversionFactor(fromUnit, toUnit) {
  // Same unit
  if (fromUnit === toUnit) return 1;

  // "each" to "each"
  if (fromUnit === 'each' && toUnit === 'each') return 1;

  // Weight conversions
  if (WEIGHT_TO_GRAMS[fromUnit] && WEIGHT_TO_GRAMS[toUnit]) {
    return WEIGHT_TO_GRAMS[fromUnit] / WEIGHT_TO_GRAMS[toUnit];
  }

  // Volume conversions
  if (VOLUME_TO_ML[fromUnit] && VOLUME_TO_ML[toUnit]) {
    return VOLUME_TO_ML[fromUnit] / VOLUME_TO_ML[toUnit];
  }

  // Non-convertible — treat as 1:1 (user is responsible)
  return 1;
}

/**
 * Calculate cost per usable unit for an ingredient
 */
export function calculateCostPerUsableUnit(ingredient) {
  const { purchase_cost, purchase_quantity, purchase_unit, yield_percent, usable_unit } = ingredient;
  
  if (!purchase_cost || !purchase_quantity || purchase_quantity === 0) return 0;

  const costPerPurchaseUnit = purchase_cost / purchase_quantity;
  const yieldFactor = (yield_percent && yield_percent > 0) ? yield_percent / 100 : 1;
  const conversionFactor = getConversionFactor(purchase_unit, usable_unit || purchase_unit);

  if (conversionFactor === 0) return 0;

  // Cost per usable unit = (cost per purchase unit) / (yield * conversion factor)
  return costPerPurchaseUnit / (yieldFactor * conversionFactor);
}

/**
 * Calculate line item cost for a recipe ingredient
 */
export function calculateLineCost(quantity, costPerUsableUnit) {
  return (quantity || 0) * (costPerUsableUnit || 0);
}

/**
 * Calculate full recipe costs
 */
export function calculateRecipeCosts(recipe, ingredientsMap) {
  let totalCost = 0;
  const updatedIngredients = (recipe.ingredients || []).map(line => {
    const ing = ingredientsMap[line.ingredient_id];
    // For sub-recipes the cost_per_usable_unit is already set on the virtual ingredient object
    const costPerUnit = ing
      ? (ing.cost_per_usable_unit != null ? ing.cost_per_usable_unit : calculateCostPerUsableUnit(ing))
      : 0;
    // Apply unit conversion: recipe line unit → ingredient's usable/purchase unit
    const baseUnit = ing ? (ing.usable_unit || ing.purchase_unit) : null;
    const convFactor = (line.unit && baseUnit) ? getConversionFactor(line.unit, baseUnit) : 1;
    const lineCost = (parseFloat(line.quantity) || 0) * costPerUnit * convFactor;
    totalCost += lineCost;
    return { ...line, line_cost: Math.round(lineCost * 10000) / 10000 };
  });

  const yieldQty = recipe.yield_quantity || 1;
  const costPerPortion = totalCost / yieldQty;
  const foodCostPercent = recipe.menu_price && recipe.menu_price > 0
    ? (costPerPortion / recipe.menu_price) * 100
    : 0;
  const targetPct = recipe.target_food_cost_percent || 30;
  const suggestedPrice = targetPct > 0 ? costPerPortion / (targetPct / 100) : 0;

  const profitPerPortion = recipe.menu_price && recipe.menu_price > 0
    ? recipe.menu_price - costPerPortion
    : null;
  const profitMarginPercent = profitPerPortion !== null && recipe.menu_price > 0
    ? (profitPerPortion / recipe.menu_price) * 100
    : null;

  return {
    ingredients: updatedIngredients,
    total_cost: Math.round(totalCost * 100) / 100,
    cost_per_portion: Math.round(costPerPortion * 100) / 100,
    food_cost_percent: Math.round(foodCostPercent * 10) / 10,
    suggested_price: Math.round(suggestedPrice * 100) / 100,
    profit_per_portion: profitPerPortion !== null ? Math.round(profitPerPortion * 100) / 100 : null,
    profit_margin_percent: profitMarginPercent !== null ? Math.round(profitMarginPercent * 10) / 10 : null,
  };
}