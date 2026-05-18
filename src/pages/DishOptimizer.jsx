import { useState } from 'react';
import { Sparkles, RefreshCw } from 'lucide-react';
import TestKitchenPanel from '@/components/testkitchen/TestKitchenPanel';

export default function DishOptimizer() {
  const [activeSection, setActiveSection] = useState('new');

  return (
    <div className="space-y-6 h-full flex flex-col">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold font-display text-foreground">Test Kitchen</h1>
        <p className="text-sm text-muted-foreground mt-1">Develop new dishes and reform existing recipes with AI assistance</p>
      </div>

      {/* Section Tabs */}
      <div className="flex gap-2">
        <button
          onClick={() => setActiveSection('new')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-lg font-medium text-sm transition-all ${
            activeSection === 'new'
              ? 'bg-primary text-primary-foreground shadow'
              : 'bg-secondary text-foreground hover:bg-secondary/80'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          New Dishes in Development
        </button>
        <button
          onClick={() => setActiveSection('reform')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-lg font-medium text-sm transition-all ${
            activeSection === 'reform'
              ? 'bg-primary text-primary-foreground shadow'
              : 'bg-secondary text-foreground hover:bg-secondary/80'
          }`}
        >
          <RefreshCw className="w-4 h-4" />
          Recipe Reform Center
        </button>
      </div>

      {/* Panel */}
      <div className="flex-1 min-h-0">
        {activeSection === 'new' ? (
          <TestKitchenPanel
            key="new"
            section="new"
            title="New Dishes in Development"
            description="Brainstorm and develop brand-new dishes from scratch. Get AI guidance on trending ingredients, flavor pairings, and pricing."
            placeholder="Describe a dish concept you want to develop, ingredients you want to work with, or a cuisine style you're exploring..."
            welcomeMessage="Welcome to the New Dishes lab! 🍽️ Tell me about a dish concept you'd like to develop — a flavor profile you're excited about, an ingredient you want to showcase, or a cuisine direction you're exploring. Let's build something great together."
          />
        ) : (
          <TestKitchenPanel
            key="reform"
            section="reform"
            title="Recipe Reform Center"
            description="Rework and elevate your existing recipes. Improve margins, modernize techniques, and adapt dishes to current trends."
            placeholder="Describe an existing dish you want to rework — what's not working, what you want to improve, or paste in the recipe details..."
            welcomeMessage="Welcome to the Recipe Reform Center! 🔄 Tell me about an existing dish you'd like to rework — something that needs a margin boost, a technique update, or a flavor refresh. I'll help you elevate it while keeping what makes it special."
          />
        )}
      </div>
    </div>
  );
}