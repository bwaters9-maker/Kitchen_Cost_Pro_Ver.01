import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ClipboardCheck, CheckCircle2, Circle, Thermometer, Hash, Type, CheckSquare, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';

const TYPE_ICONS = {
  temperature_check: Thermometer,
  number_input: Hash,
  text_input: Type,
  checkbox: CheckSquare,
  pass_fail: ClipboardCheck,
};

function ConditionInput({ condition, response, onChange }) {
  const Icon = TYPE_ICONS[condition.type] || ClipboardCheck;

  const isOutOfRange = () => {
    if (condition.type !== 'temperature_check' && condition.type !== 'number_input') return false;
    const val = parseFloat(response);
    if (isNaN(val)) return false;
    if (condition.min_value !== '' && condition.min_value !== undefined && val < parseFloat(condition.min_value)) return true;
    if (condition.max_value !== '' && condition.max_value !== undefined && val > parseFloat(condition.max_value)) return true;
    return false;
  };

  const outOfRange = isOutOfRange();

  return (
    <div className={cn(
      'mt-2 ml-8 rounded-lg border p-3 space-y-1.5',
      outOfRange ? 'bg-red-500/10 border-red-500/30' : 'bg-secondary/40 border-border'
    )}>
      <div className="flex items-center gap-1.5 text-xs font-semibold text-primary">
        <Icon className="w-3 h-3" />
        {condition.prompt || 'Complete this check'}
        {condition.min_value && condition.max_value && (
          <span className="ml-auto text-muted-foreground font-normal">
            Range: {condition.min_value} – {condition.max_value}
          </span>
        )}
      </div>

      {(condition.type === 'temperature_check' || condition.type === 'number_input') && (
        <div className="flex items-center gap-2">
          <Input
            type="number"
            value={response || ''}
            onChange={e => onChange(e.target.value)}
            placeholder={condition.type === 'temperature_check' ? 'Enter °F' : 'Enter value'}
            className={cn('h-7 text-sm w-32', outOfRange && 'border-red-500 text-red-400')}
          />
          {outOfRange && (
            <span className="text-xs text-red-400 flex items-center gap-1">
              <AlertTriangle className="w-3 h-3" /> Out of range!
            </span>
          )}
        </div>
      )}

      {condition.type === 'text_input' && (
        <Input
          value={response || ''}
          onChange={e => onChange(e.target.value)}
          placeholder="Enter your response..."
          className="h-7 text-sm"
        />
      )}

      {condition.type === 'checkbox' && (
        <label className="flex items-center gap-2 cursor-pointer text-sm">
          <input
            type="checkbox"
            checked={response === 'checked'}
            onChange={e => onChange(e.target.checked ? 'checked' : '')}
            className="accent-primary w-4 h-4"
          />
          <span className={response === 'checked' ? 'text-green-400' : 'text-muted-foreground'}>
            {response === 'checked' ? 'Confirmed' : 'Tap to confirm'}
          </span>
        </label>
      )}

      {condition.type === 'pass_fail' && (
        <div className="flex gap-2">
          <Button
            size="sm"
            variant={response === 'pass' ? 'default' : 'outline'}
            className={cn('h-7 text-xs', response === 'pass' && 'bg-green-600 hover:bg-green-700')}
            onClick={() => onChange('pass')}
          >
            ✓ Pass
          </Button>
          <Button
            size="sm"
            variant={response === 'fail' ? 'destructive' : 'outline'}
            className="h-7 text-xs"
            onClick={() => onChange('fail')}
          >
            ✗ Fail
          </Button>
        </div>
      )}
    </div>
  );
}

function isConditionComplete(condition, response) {
  if (!response && response !== 0) return false;
  if (condition.type === 'checkbox') return response === 'checked';
  if (condition.type === 'pass_fail') return response === 'pass' || response === 'fail';
  return String(response).trim().length > 0;
}

function isConditionBlocking(condition, response) {
  if (condition.type === 'pass_fail' && response === 'fail') return true;
  if ((condition.type === 'temperature_check' || condition.type === 'number_input') && response) {
    const val = parseFloat(response);
    if (!isNaN(val)) {
      if (condition.min_value !== '' && condition.min_value !== undefined && val < parseFloat(condition.min_value)) return true;
      if (condition.max_value !== '' && condition.max_value !== undefined && val > parseFloat(condition.max_value)) return true;
    }
  }
  return false;
}

export default function RecipeChecklist({ recipe }) {
  const steps = recipe.steps || [];
  const [completed, setCompleted] = useState({});      // { stepIndex: true }
  const [responses, setResponses] = useState({});       // { `${stepIndex}-${condIndex}`: value }

  const toggleStep = (index) => {
    const conditions = steps[index]?.conditions || [];
    // Check all conditions are filled before allowing complete
    const allFilled = conditions.every((c, ci) => isConditionComplete(c, responses[`${index}-${ci}`]));
    const blocking = conditions.some((c, ci) => isConditionBlocking(c, responses[`${index}-${ci}`]));
    if (!allFilled || blocking) return;
    setCompleted(prev => ({ ...prev, [index]: !prev[index] }));
  };

  const setResponse = (stepIndex, condIndex, value) => {
    setResponses(prev => ({ ...prev, [`${stepIndex}-${condIndex}`]: value }));
    // un-complete the step if response changes
    setCompleted(prev => ({ ...prev, [stepIndex]: false }));
  };

  const completedCount = Object.values(completed).filter(Boolean).length;
  const allDone = steps.length > 0 && completedCount === steps.length;

  if (steps.length === 0) return null;

  return (
    <div className="bg-card border border-border rounded-xl p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ClipboardCheck className="w-5 h-5 text-primary" />
          <h3 className="font-semibold text-base">Prep Checklist</h3>
        </div>
        <span className="text-sm text-muted-foreground">{completedCount}/{steps.length} steps</span>
      </div>

      {/* Progress bar */}
      <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
        <div
          className="h-full bg-primary rounded-full transition-all duration-300"
          style={{ width: `${steps.length > 0 ? (completedCount / steps.length) * 100 : 0}%` }}
        />
      </div>

      <div className="space-y-3">
        {steps.map((step, index) => {
          const conditions = step.conditions || [];
          const isDone = !!completed[index];
          const allCondsFilled = conditions.every((c, ci) => isConditionComplete(c, responses[`${index}-${ci}`]));
          const hasBlocking = conditions.some((c, ci) => isConditionBlocking(c, responses[`${index}-${ci}`]));
          const canComplete = conditions.length === 0 || (allCondsFilled && !hasBlocking);

          return (
            <div key={index} className={cn(
              'rounded-lg border p-3 transition-colors',
              isDone ? 'border-green-500/30 bg-green-500/5' : 'border-border bg-secondary/20'
            )}>
              <div className="flex items-start gap-3">
                <button
                  onClick={() => toggleStep(index)}
                  disabled={!canComplete}
                  className={cn(
                    'mt-0.5 shrink-0 transition-colors',
                    isDone ? 'text-green-400' : canComplete ? 'text-muted-foreground hover:text-primary' : 'text-muted-foreground/40 cursor-not-allowed'
                  )}
                  title={!canComplete ? 'Complete all task conditions first' : ''}
                >
                  {isDone
                    ? <CheckCircle2 className="w-5 h-5" />
                    : <Circle className="w-5 h-5" />}
                </button>
                <div className="flex-1">
                  <div className="flex items-start gap-2">
                    <span className="text-xs font-bold text-primary mt-0.5 w-5 shrink-0">{index + 1}.</span>
                    <p className={cn('text-sm leading-snug', isDone && 'line-through text-muted-foreground')}>
                      {step.instruction}
                    </p>
                  </div>

                  {/* Condition inputs — always shown until step is complete */}
                  {!isDone && conditions.map((cond, ci) => (
                    <ConditionInput
                      key={ci}
                      condition={cond}
                      response={responses[`${index}-${ci}`]}
                      onChange={(val) => setResponse(index, ci, val)}
                    />
                  ))}

                  {/* Blocking warning */}
                  {hasBlocking && (
                    <div className="mt-2 ml-8 text-xs text-red-400 flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" /> A condition failed — escalate before proceeding.
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {allDone && (
        <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-3 text-center text-sm font-semibold text-green-400">
          ✓ All steps complete — recipe execution finished!
        </div>
      )}
    </div>
  );
}