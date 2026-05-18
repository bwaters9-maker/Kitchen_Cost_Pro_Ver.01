/**
 * FDA-Compliant Nutrition Facts Label
 * Based on FDA 21 CFR 101.9 standard format (2020+ vertical format)
 */

// FDA Daily Values (2020 standard)
const DAILY_VALUES = {
  fat: 78,          // g
  saturatedFat: 20, // g
  cholesterol: 300, // mg
  sodium: 2300,     // mg
  carbs: 275,       // g
  fiber: 28,        // g
  sugars: 50,       // g (added sugars DV)
  protein: 50,      // g
  vitaminD: 20,     // mcg
  calcium: 1300,    // mg
  iron: 18,         // mg
  potassium: 4700,  // mg
};

const pct = (val, dv) => {
  if (!val || !dv) return 0;
  return Math.round((val / dv) * 100);
};

const fmt = (val, decimals = 0) => {
  if (val === null || val === undefined) return '0';
  return parseFloat(val.toFixed(decimals)).toString();
};

export default function NutritionLabel({ recipe, servings = 1 }) {
  // Aggregate nutrition from ingredients — each ingredient stores per-100g values
  // We use the ingredient's line_cost ratio to estimate proportional weight
  // In practice, the recipe stores per-100g macros on each ingredient already
  // We compute totals for the WHOLE recipe, then divide by servings

  const ingredients = recipe.ingredients || [];

  // Sum nutrients across all ingredients proportionally
  // Each ingredient line has: quantity, unit, and the ingredient object has per-100g macros
  // Since we don't have ingredient weights here (only cost data), we aggregate from recipe-level
  // fields if present, or compute from ingredient lines using grams conversion hints.

  // Use recipe-level nutrition if present (user-entered or AI-generated)
  const totalCalories    = recipe.calories_total       || 0;
  const totalFat         = recipe.fat_total_g          || 0;
  const totalSatFat      = recipe.saturated_fat_g      || 0;
  const totalTransFat    = recipe.trans_fat_g          || 0;
  const totalCholesterol = recipe.cholesterol_mg       || 0;
  const totalSodium      = recipe.sodium_mg            || 0;
  const totalCarbs       = recipe.carbs_total_g        || 0;
  const totalFiber       = recipe.fiber_g              || 0;
  const totalSugars      = recipe.sugars_g             || 0;
  const totalProtein     = recipe.protein_g            || 0;
  const totalVitD        = recipe.vitamin_d_mcg        || 0;
  const totalCalcium     = recipe.calcium_mg           || 0;
  const totalIron        = recipe.iron_mg              || 0;
  const totalPotassium   = recipe.potassium_mg         || 0;

  const sv = servings > 0 ? servings : 1;

  const cal    = Math.round(totalCalories / sv);
  const fat    = Math.round(totalFat / sv * 10) / 10;
  const satFat = Math.round(totalSatFat / sv * 10) / 10;
  const transFat = Math.round(totalTransFat / sv * 10) / 10;
  const chol   = Math.round(totalCholesterol / sv);
  const sodium = Math.round(totalSodium / sv);
  const carbs  = Math.round(totalCarbs / sv * 10) / 10;
  const fiber  = Math.round(totalFiber / sv * 10) / 10;
  const sugars = Math.round(totalSugars / sv * 10) / 10;
  const protein = Math.round(totalProtein / sv * 10) / 10;
  const vitD   = Math.round(totalVitD / sv * 10) / 10;
  const calcium = Math.round(totalCalcium / sv);
  const iron   = Math.round(totalIron / sv * 10) / 10;
  const potassium = Math.round(totalPotassium / sv);

  const yieldQty = recipe.yield_quantity || 1;
  const yieldUnit = recipe.yield_unit || 'serving';

  return (
    <div
      id="fda-nutrition-label"
      style={{
        fontFamily: 'Arial, Helvetica, sans-serif',
        border: '2px solid #000',
        width: '280px',
        padding: '4px 6px',
        backgroundColor: '#fff',
        color: '#000',
        fontSize: '11px',
        lineHeight: '1.2',
      }}
    >
      {/* Title */}
      <div style={{ fontSize: '28px', fontWeight: '900', lineHeight: '1', borderBottom: '1px solid #000', paddingBottom: '2px', marginBottom: '2px' }}>
        Nutrition Facts
      </div>

      {/* Servings */}
      <div style={{ borderBottom: '8px solid #000', paddingBottom: '4px', marginBottom: '4px' }}>
        <div style={{ fontSize: '11px' }}>{sv} serving{sv !== 1 ? 's' : ''} per container</div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: 'bold' }}>
          <span>Serving size</span>
          <span>1 {yieldUnit} ({fmt(yieldQty / sv)})</span>
        </div>
      </div>

      {/* Calories */}
      <div style={{ borderBottom: '4px solid #000', paddingBottom: '4px', marginBottom: '4px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <div>
            <div style={{ fontSize: '11px', fontWeight: 'bold' }}>Amount per serving</div>
            <div style={{ fontSize: '36px', fontWeight: '900', lineHeight: '1' }}>Calories</div>
          </div>
          <div style={{ fontSize: '42px', fontWeight: '900', lineHeight: '1' }}>{cal}</div>
        </div>
      </div>

      {/* % DV header */}
      <div style={{ textAlign: 'right', fontSize: '10px', fontWeight: 'bold', borderBottom: '1px solid #000', paddingBottom: '1px', marginBottom: '1px' }}>
        % Daily Value*
      </div>

      {/* Nutrient rows */}
      {[
        { label: <><strong>Total Fat</strong> {fmt(fat)}g</>, dv: pct(fat, DAILY_VALUES.fat), bold: true },
        { label: <>Saturated Fat {fmt(satFat)}g</>, dv: pct(satFat, DAILY_VALUES.saturatedFat), indent: true },
        { label: <><em>Trans</em> Fat {fmt(transFat)}g</>, dv: null, indent: true },
        { label: <><strong>Cholesterol</strong> {fmt(chol)}mg</>, dv: pct(chol, DAILY_VALUES.cholesterol), bold: true },
        { label: <><strong>Sodium</strong> {fmt(sodium)}mg</>, dv: pct(sodium, DAILY_VALUES.sodium), bold: true },
        { label: <><strong>Total Carbohydrate</strong> {fmt(carbs)}g</>, dv: pct(carbs, DAILY_VALUES.carbs), bold: true },
        { label: <>Dietary Fiber {fmt(fiber)}g</>, dv: pct(fiber, DAILY_VALUES.fiber), indent: true },
        { label: <>Total Sugars {fmt(sugars)}g</>, dv: null, indent: true },
        { label: <><strong>Protein</strong> {fmt(protein)}g</>, dv: null, bold: true },
      ].map((row, i) => (
        <div key={i} style={{
          display: 'flex',
          justifyContent: 'space-between',
          borderBottom: '0.5px solid #000',
          padding: '1px 0',
          paddingLeft: row.indent ? '12px' : '0',
        }}>
          <span>{row.label}</span>
          {row.dv !== null && row.dv !== undefined ? <strong>{row.dv}%</strong> : <span></span>}
        </div>
      ))}

      {/* Thick separator before vitamins */}
      <div style={{ borderBottom: '6px solid #000', margin: '2px 0' }} />

      {/* Vitamins / Minerals */}
      {[
        { label: 'Vitamin D', val: fmt(vitD), unit: 'mcg', dv: pct(vitD, DAILY_VALUES.vitaminD) },
        { label: 'Calcium', val: fmt(calcium), unit: 'mg', dv: pct(calcium, DAILY_VALUES.calcium) },
        { label: 'Iron', val: fmt(iron), unit: 'mg', dv: pct(iron, DAILY_VALUES.iron) },
        { label: 'Potassium', val: fmt(potassium), unit: 'mg', dv: pct(potassium, DAILY_VALUES.potassium) },
      ].map((row, i, arr) => (
        <div key={i} style={{
          display: 'flex',
          justifyContent: 'space-between',
          borderBottom: i < arr.length - 1 ? '0.5px solid #000' : 'none',
          padding: '1px 0',
        }}>
          <span>{row.label} {row.val}{row.unit}</span>
          <strong>{row.dv}%</strong>
        </div>
      ))}

      {/* Footer footnote */}
      <div style={{ borderTop: '1px solid #000', marginTop: '3px', paddingTop: '2px', fontSize: '9px', lineHeight: '1.3' }}>
        * The % Daily Value (DV) tells you how much a nutrient in a serving of food contributes to a daily diet. 2,000 calories a day is used for general nutrition advice.
      </div>
    </div>
  );
}