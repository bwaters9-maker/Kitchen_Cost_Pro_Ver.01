/**
 * Aggregates ingredient quantities across multiple recipe runs.
 * @param {Array} runs - Array of { recipe_id, portions, station }
 * @param {Object} recipeMap - Map of recipe_id -> recipe object
 * @returns {Array} Sorted array of { name, unit, quantity, sources }
 */
export function aggregateIngredients(runs, recipeMap) {
  const map = {};
  for (const run of runs) {
    const recipe = recipeMap[run.recipe_id];
    if (!recipe) continue;
    const scale = (run.portions || 1) / (recipe.yield_quantity || 1);
    for (const line of (recipe.ingredients || [])) {
      const key = line.ingredient_id || line.ingredient_name;
      if (!key) continue;
      if (!map[key]) {
        map[key] = { name: line.ingredient_name, unit: line.unit, quantity: 0, sources: [] };
      }
      map[key].quantity += (line.quantity || 0) * scale;
      const src = `${recipe.name} ×${run.portions}`;
      if (!map[key].sources.includes(src)) map[key].sources.push(src);
    }
  }
  return Object.values(map).sort((a, b) => a.name.localeCompare(b.name));
}

/**
 * Groups production runs by station.
 */
export function groupByStation(runs) {
  const groups = {};
  for (const run of runs) {
    const station = run.station || 'General';
    if (!groups[station]) groups[station] = [];
    groups[station].push(run);
  }
  return groups;
}