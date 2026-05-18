import { useState } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, X, GripVertical, Sparkles, Loader2, ClipboardCheck, ChevronDown, ChevronUp, Thermometer, CheckSquare, Type, Hash } from 'lucide-react';
import { base44 } from '@/api/base44Client';

const CONDITION_TYPES = [
  { value: 'temperature_check', label: 'Temperature Check', icon: Thermometer, placeholder: 'e.g. Min 165°F internal temp' },
  { value: 'number_input',      label: 'Number Input',       icon: Hash,         placeholder: 'e.g. Enter weight in grams' },
  { value: 'text_input',        label: 'Text Input',         icon: Type,         placeholder: 'e.g. Describe texture' },
  { value: 'checkbox',          label: 'Checkbox Confirm',   icon: CheckSquare,  placeholder: 'e.g. Confirm gloves worn' },
  { value: 'pass_fail',         label: 'Pass / Fail',        icon: ClipboardCheck, placeholder: 'e.g. Visual quality check' },
];

function StepConditionEditor({ condition, onChange, onRemove }) {
  const typeConfig = CONDITION_TYPES.find(t => t.value === condition.type) || CONDITION_TYPES[0];
  return (
    <div className="mt-2 ml-8 bg-secondary/40 border border-border rounded-lg p-3 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-primary uppercase tracking-wide flex items-center gap-1">
          <ClipboardCheck className="w-3 h-3" /> Task Condition
        </span>
        <Button variant="ghost" size="icon" className="h-5 w-5" onClick={onRemove}>
          <X className="w-3 h-3" />
        </Button>
      </div>
      <div className="flex flex-col gap-2">
        <Select value={condition.type} onValueChange={val => onChange({ ...condition, type: val })}>
          <SelectTrigger className="h-7 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {CONDITION_TYPES.map(t => (
              <SelectItem key={t.value} value={t.value} className="text-xs">
                {t.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Input
          value={condition.prompt || ''}
          onChange={e => onChange({ ...condition, prompt: e.target.value })}
          placeholder={typeConfig.placeholder}
          className="h-7 text-xs"
        />
        {(condition.type === 'temperature_check' || condition.type === 'number_input') && (
          <div className="flex gap-2">
            <Input
              type="number"
              value={condition.min_value || ''}
              onChange={e => onChange({ ...condition, min_value: e.target.value })}
              placeholder="Min value"
              className="h-7 text-xs w-1/2"
            />
            <Input
              type="number"
              value={condition.max_value || ''}
              onChange={e => onChange({ ...condition, max_value: e.target.value })}
              placeholder="Max value"
              className="h-7 text-xs w-1/2"
            />
          </div>
        )}
      </div>
    </div>
  );
}

export default function RecipeSteps({ steps, onChange, recipe }) {
  const [loadingAI, setLoadingAI] = useState(false);

  const [expandedConditions, setExpandedConditions] = useState({});

  const addStep = () => {
    onChange([...steps, { order: steps.length + 1, instruction: '', conditions: [] }]);
  };

  const updateStep = (index, instruction) => {
    onChange(steps.map((s, i) => i === index ? { ...s, instruction } : s));
  };

  const removeStep = (index) => {
    const updated = steps.filter((_, i) => i !== index).map((s, i) => ({ ...s, order: i + 1 }));
    onChange(updated);
  };

  const addCondition = (stepIndex) => {
    const updated = steps.map((s, i) => i === stepIndex
      ? { ...s, conditions: [...(s.conditions || []), { type: 'temperature_check', prompt: '', min_value: '', max_value: '' }] }
      : s
    );
    onChange(updated);
    setExpandedConditions(prev => ({ ...prev, [stepIndex]: true }));
  };

  const updateCondition = (stepIndex, condIndex, updated) => {
    onChange(steps.map((s, i) => i === stepIndex
      ? { ...s, conditions: (s.conditions || []).map((c, ci) => ci === condIndex ? updated : c) }
      : s
    ));
  };

  const removeCondition = (stepIndex, condIndex) => {
    onChange(steps.map((s, i) => i === stepIndex
      ? { ...s, conditions: (s.conditions || []).filter((_, ci) => ci !== condIndex) }
      : s
    ));
  };

  const handleAIFill = async () => {
    setLoadingAI(true);
    const ingredientList = (recipe?.ingredients || [])
      .map(l => `${l.quantity} ${l.unit} ${l.ingredient_name}`)
      .join(', ');

    const prompt = `You are a professional chef. Write clear, concise step-by-step cooking instructions for the following recipe.

Recipe name: ${recipe?.name || 'Untitled Recipe'}
Category: ${recipe?.category || ''}
Station: ${recipe?.station || ''}
Yield: ${recipe?.yield_quantity || ''} ${recipe?.yield_unit || ''}
Ingredients: ${ingredientList || 'not specified'}

Respond with a JSON array of instruction strings, one per step. Keep each step focused and actionable. Example: ["Preheat oven to 375°F.", "Mix flour and sugar in a bowl."]`;

    const result = await base44.integrations.Core.InvokeLLM({
      prompt,
      response_json_schema: {
        type: 'object',
        properties: {
          steps: { type: 'array', items: { type: 'string' } },
        },
      },
    });

    const generated = result?.steps || [];
    if (generated.length > 0) {
      onChange(generated.map((instruction, i) => ({ order: i + 1, instruction })));
    }
    setLoadingAI(false);
  };

  return (
    <div className="bg-card border border-border rounded-xl p-6 space-y-4">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <h3 className="text-lg font-semibold">Instructions</h3>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleAIFill}
            disabled={loadingAI}
            className="text-primary border-primary/40 hover:bg-primary/10"
          >
            {loadingAI
              ? <Loader2 className="w-4 h-4 mr-1 animate-spin" />
              : <Sparkles className="w-4 h-4 mr-1" />}
            {loadingAI ? 'Generating...' : 'AI Fill'}
          </Button>
          <Button variant="outline" size="sm" onClick={addStep}>
            <Plus className="w-4 h-4 mr-1" /> Add Step
          </Button>
        </div>
      </div>

      <div className="space-y-4">
        {steps.map((step, index) => {
          const conditions = step.conditions || [];
          const isExpanded = expandedConditions[index];
          return (
            <div key={index} className="space-y-0">
              <div className="flex gap-2 items-start">
                <div className="flex items-center gap-1 pt-2.5">
                  <GripVertical className="w-4 h-4 text-muted-foreground cursor-grab" />
                  <span className="text-sm font-bold text-primary w-6">{index + 1}</span>
                </div>
                <div className="flex-1 space-y-1">
                  <Textarea
                    value={step.instruction}
                    onChange={e => updateStep(index, e.target.value)}
                    placeholder={`Step ${index + 1}...`}
                    rows={2}
                    className="resize-none"
                  />
                  {/* Condition toggle row */}
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 text-xs text-muted-foreground hover:text-primary px-2 gap-1"
                      onClick={() => addCondition(index)}
                    >
                      <ClipboardCheck className="w-3 h-3" />
                      + Add Task Condition
                    </Button>
                    {conditions.length > 0 && (
                      <button
                        onClick={() => setExpandedConditions(prev => ({ ...prev, [index]: !isExpanded }))}
                        className="text-xs text-primary flex items-center gap-1 hover:underline"
                      >
                        {conditions.length} condition{conditions.length !== 1 ? 's' : ''}
                        {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                      </button>
                    )}
                  </div>
                </div>
                <Button variant="ghost" size="icon" className="shrink-0 mt-1" onClick={() => removeStep(index)}>
                  <X className="w-4 h-4" />
                </Button>
              </div>

              {/* Conditions list */}
              {isExpanded && conditions.map((cond, ci) => (
                <StepConditionEditor
                  key={ci}
                  condition={cond}
                  onChange={(updated) => updateCondition(index, ci, updated)}
                  onRemove={() => removeCondition(index, ci)}
                />
              ))}
            </div>
          );
        })}
        {steps.length === 0 && (
          <p className="text-sm text-muted-foreground text-center py-4">
            No instructions yet. Click "AI Fill" to generate them or "Add Step" to write manually.
          </p>
        )}
      </div>
    </div>
  );
}