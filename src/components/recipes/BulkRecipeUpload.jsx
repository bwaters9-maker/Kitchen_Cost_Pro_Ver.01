import { useState, useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Upload, Download, CheckCircle2, AlertCircle, Loader2, X, FileText } from 'lucide-react';
import { base44 } from '@/api/base44Client';

// ── CSV template ──────────────────────────────────────────────────────────────
const TEMPLATE_HEADERS = [
  'recipe_name',
  'category',
  'station',
  'yield_quantity',
  'yield_unit',
  'menu_price',
  'target_food_cost_percent',
  'prep_time_minutes',
  'cook_time_minutes',
  'notes',
  // Ingredient columns (up to 10): ingredient_name_1, ingredient_qty_1, ingredient_unit_1, ...
  'ingredient_name_1', 'ingredient_qty_1', 'ingredient_unit_1',
  'ingredient_name_2', 'ingredient_qty_2', 'ingredient_unit_2',
  'ingredient_name_3', 'ingredient_qty_3', 'ingredient_unit_3',
  // Step columns (up to 8)
  'step_1', 'step_2', 'step_3', 'step_4',
];

const EXAMPLE_ROWS = [
  [
    'Classic Caesar Salad', 'appetizer', 'Cold', '4', 'portions', '14.00', '28', '10', '0',
    'Chill plates before serving',
    'Romaine Lettuce', '200', 'g',
    'Parmesan', '40', 'g',
    'Caesar Dressing', '80', 'ml',
    'How to make a classic caesar: Tear romaine into bite-size pieces.',
    'Add dressing and toss to coat.',
    'Top with shaved parmesan and croutons.',
    '',
  ],
  [
    'Grilled Salmon', 'entree', 'Grill', '2', 'portions', '28.00', '30', '5', '12',
    'Use fresh never frozen',
    'Salmon Fillet', '300', 'g',
    'Olive Oil', '15', 'ml',
    'Lemon', '1', 'each',
    'Season salmon with salt and pepper.',
    'Brush with olive oil and grill 6 min per side.',
    'Serve with lemon wedges.',
    '',
  ],
];

function downloadTemplate() {
  const rows = [TEMPLATE_HEADERS, ...EXAMPLE_ROWS];
  const csv = rows.map(row => row.map(v => `"${v}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'recipe_upload_template.csv';
  a.click();
  URL.revokeObjectURL(url);
}

// ── CSV parser ────────────────────────────────────────────────────────────────
function parseCSV(text) {
  const lines = text.trim().split(/\r?\n/);
  const headers = lines[0].split(',').map(h => h.replace(/^"|"$/g, '').trim());
  return lines.slice(1).filter(l => l.trim()).map(line => {
    // Handle quoted commas
    const cols = [];
    let cur = '', inQ = false;
    for (let i = 0; i < line.length; i++) {
      if (line[i] === '"') { inQ = !inQ; continue; }
      if (line[i] === ',' && !inQ) { cols.push(cur); cur = ''; continue; }
      cur += line[i];
    }
    cols.push(cur);
    return headers.reduce((obj, h, i) => { obj[h] = (cols[i] || '').trim(); return obj; }, {});
  });
}

function rowToRecipe(row, ingredientMap) {
  // Build ingredients array
  const ingredients = [];
  for (let n = 1; n <= 10; n++) {
    const name = row[`ingredient_name_${n}`];
    const qty = parseFloat(row[`ingredient_qty_${n}`]);
    const unit = row[`ingredient_unit_${n}`];
    if (!name) break;
    const matched = ingredientMap[name.toLowerCase()];
    ingredients.push({
      ingredient_id: matched?.id || '',
      ingredient_name: name,
      quantity: isNaN(qty) ? 1 : qty,
      unit: unit || matched?.usable_unit || '',
      line_cost: 0,
    });
  }

  // Build steps array
  const steps = [];
  for (let n = 1; n <= 20; n++) {
    const instruction = row[`step_${n}`];
    if (!instruction) break;
    steps.push({ order: n, instruction });
  }

  return {
    name: row.recipe_name || 'Untitled Recipe',
    category: row.category || 'other',
    station: row.station || '',
    yield_quantity: parseFloat(row.yield_quantity) || 1,
    yield_unit: row.yield_unit || 'portions',
    menu_price: parseFloat(row.menu_price) || 0,
    target_food_cost_percent: parseFloat(row.target_food_cost_percent) || 30,
    prep_time_minutes: parseInt(row.prep_time_minutes) || 0,
    cook_time_minutes: parseInt(row.cook_time_minutes) || 0,
    notes: row.notes || '',
    ingredients,
    steps,
    is_active: true,
    total_cost: 0,
    cost_per_portion: 0,
    food_cost_percent: 0,
  };
}

// ── Main component ────────────────────────────────────────────────────────────
export default function BulkRecipeUpload({ open, onClose, onSuccess }) {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null); // parsed rows preview
  const [status, setStatus] = useState('idle'); // idle | uploading | done | error
  const [results, setResults] = useState([]);
  const fileRef = useRef(null);

  const handleFile = (f) => {
    setFile(f);
    setResults([]);
    setStatus('idle');
    const reader = new FileReader();
    reader.onload = (e) => {
      const rows = parseCSV(e.target.result);
      setPreview(rows);
    };
    reader.readAsText(f);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const f = e.dataTransfer.files[0];
    if (f && f.name.endsWith('.csv')) handleFile(f);
  };

  const handleUpload = async () => {
    if (!preview?.length) return;
    setStatus('uploading');

    // Fetch all ingredients to match by name
    const allIngredients = await base44.entities.Ingredient.list('name', 500);
    const ingredientMap = {};
    allIngredients.forEach(ing => { ingredientMap[ing.name.toLowerCase()] = ing; });

    const res = [];
    for (const row of preview) {
      const recipe = rowToRecipe(row, ingredientMap);
      const created = await base44.entities.Recipe.create(recipe);
      res.push({ name: recipe.name, ok: !!created, id: created?.id });
    }

    setResults(res);
    setStatus('done');
    onSuccess();
  };

  const reset = () => {
    setFile(null);
    setPreview(null);
    setStatus('idle');
    setResults([]);
  };

  const handleClose = () => { reset(); onClose(); };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Bulk Import Recipes via CSV</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 pt-1">
          {/* Template download */}
          <div className="flex items-center justify-between bg-secondary/40 rounded-lg px-4 py-3">
            <div>
              <p className="text-sm font-medium">Download the CSV template</p>
              <p className="text-xs text-muted-foreground mt-0.5">Includes column headers + 2 example rows</p>
            </div>
            <Button variant="outline" size="sm" onClick={downloadTemplate}>
              <Download className="w-4 h-4 mr-2" /> Template
            </Button>
          </div>

          {/* Column guide */}
          <div className="text-xs text-muted-foreground bg-secondary/20 rounded-lg px-4 py-3 space-y-1">
            <p className="font-semibold text-foreground mb-1">CSV Column Guide</p>
            <p><span className="text-primary">Core:</span> recipe_name, category, station, yield_quantity, yield_unit, menu_price, target_food_cost_percent, prep_time_minutes, cook_time_minutes, notes</p>
            <p><span className="text-primary">Ingredients:</span> ingredient_name_1, ingredient_qty_1, ingredient_unit_1 … (up to _10)</p>
            <p><span className="text-primary">Steps:</span> step_1, step_2 … (up to _20)</p>
            <p className="text-muted-foreground/70 pt-1">Ingredient names are matched to your existing library. Unmatched ones will still be saved without cost data.</p>
          </div>

          {/* Drop zone */}
          {status !== 'done' && (
            <div
              onDragOver={e => e.preventDefault()}
              onDrop={handleDrop}
              onClick={() => fileRef.current?.click()}
              className="border-2 border-dashed border-border hover:border-primary/50 rounded-xl p-8 text-center cursor-pointer transition-colors"
            >
              <input
                ref={fileRef}
                type="file"
                accept=".csv"
                className="hidden"
                onChange={e => e.target.files[0] && handleFile(e.target.files[0])}
              />
              {file ? (
                <div className="flex items-center justify-center gap-3">
                  <FileText className="w-6 h-6 text-primary" />
                  <span className="text-sm font-medium">{file.name}</span>
                  <button onClick={e => { e.stopPropagation(); reset(); }} className="text-muted-foreground hover:text-foreground">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <>
                  <Upload className="w-8 h-8 mx-auto text-muted-foreground mb-2" />
                  <p className="text-sm font-medium">Drop your CSV here or click to browse</p>
                  <p className="text-xs text-muted-foreground mt-1">Only .csv files accepted</p>
                </>
              )}
            </div>
          )}

          {/* Preview table */}
          {preview && status !== 'done' && (
            <div>
              <p className="text-sm font-medium mb-2">{preview.length} recipe{preview.length !== 1 ? 's' : ''} found in file</p>
              <div className="border border-border rounded-lg overflow-hidden max-h-48 overflow-y-auto">
                <table className="w-full text-xs">
                  <thead className="bg-secondary/50 sticky top-0">
                    <tr>
                      <th className="text-left px-3 py-2 font-semibold">Recipe</th>
                      <th className="text-left px-3 py-2 font-semibold">Category</th>
                      <th className="text-left px-3 py-2 font-semibold">Yield</th>
                      <th className="text-left px-3 py-2 font-semibold">Ingredients</th>
                      <th className="text-left px-3 py-2 font-semibold">Steps</th>
                    </tr>
                  </thead>
                  <tbody>
                    {preview.map((row, i) => {
                      const ingCount = Array.from({ length: 10 }, (_, n) => row[`ingredient_name_${n + 1}`]).filter(Boolean).length;
                      const stepCount = Array.from({ length: 20 }, (_, n) => row[`step_${n + 1}`]).filter(Boolean).length;
                      return (
                        <tr key={i} className="border-t border-border">
                          <td className="px-3 py-2 font-medium">{row.recipe_name || '—'}</td>
                          <td className="px-3 py-2 capitalize text-muted-foreground">{row.category || '—'}</td>
                          <td className="px-3 py-2 text-muted-foreground">{row.yield_quantity} {row.yield_unit}</td>
                          <td className="px-3 py-2"><Badge variant="secondary">{ingCount}</Badge></td>
                          <td className="px-3 py-2"><Badge variant="secondary">{stepCount}</Badge></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Results */}
          {status === 'done' && (
            <div className="space-y-2">
              <p className="text-sm font-medium text-green-400 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" /> Import complete — {results.filter(r => r.ok).length} of {results.length} recipes created
              </p>
              <div className="border border-border rounded-lg overflow-hidden max-h-48 overflow-y-auto">
                {results.map((r, i) => (
                  <div key={i} className="flex items-center gap-2 px-3 py-2 border-b border-border last:border-0 text-sm">
                    {r.ok
                      ? <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0" />
                      : <AlertCircle className="w-4 h-4 text-destructive shrink-0" />}
                    <span>{r.name}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex justify-end gap-2 pt-1">
            <Button variant="outline" onClick={handleClose}>
              {status === 'done' ? 'Close' : 'Cancel'}
            </Button>
            {status !== 'done' && (
              <Button
                disabled={!preview?.length || status === 'uploading'}
                onClick={handleUpload}
              >
                {status === 'uploading'
                  ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Importing…</>
                  : <><Upload className="w-4 h-4 mr-2" /> Import {preview?.length || ''} Recipes</>}
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}