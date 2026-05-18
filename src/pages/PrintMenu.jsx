import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Printer, ChefHat } from 'lucide-react';

const CATEGORIES = [
  { value: 'appetizer', label: 'Appetizers' },
  { value: 'entree', label: 'Entrées' },
  { value: 'side', label: 'Sides' },
  { value: 'bread', label: 'Bread' },
  { value: 'dessert', label: 'Desserts' },
  { value: 'beverage', label: 'Beverages' },
  { value: 'sauce', label: 'Sauces' },
  { value: 'other', label: 'Other' },
];

export default function PrintMenu() {
  const { data: recipes = [], isLoading } = useQuery({
    queryKey: ['recipes'],
    queryFn: () => base44.entities.Recipe.filter({ is_active: true }, 'name'),
  });

  const grouped = CATEGORIES.reduce((acc, cat) => {
    const items = recipes.filter(r => r.category === cat.value && r.menu_price > 0);
    if (items.length > 0) acc.push({ ...cat, items });
    return acc;
  }, []);

  return (
    <div>
      {/* Screen-only toolbar */}
      <div className="print:hidden flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold font-display">Print Menu</h1>
          <p className="text-muted-foreground mt-1">Bacchus Wine Bar — elegant print-ready layout</p>
        </div>
        <Button onClick={() => window.print()} className="gap-2">
          <Printer className="w-4 h-4" />
          Print Menu
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-4 print:hidden">
          {Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-32 rounded-xl" />)}
        </div>
      ) : grouped.length === 0 ? (
        <div className="text-center py-20 text-muted-foreground print:hidden">
          <ChefHat className="w-14 h-14 mx-auto mb-4 opacity-30" />
          <p className="text-lg font-medium">No priced menu items found</p>
          <p className="text-sm mt-1">Set a menu price on recipes to see them here.</p>
        </div>
      ) : (
        <>
          {/* ─── PRINT SHEET ─── */}
          <style>{`
            @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400;1,600&family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400&display=swap');

            @media print {
              @page { margin: 18mm 16mm; size: A4; }
              body { background: white !important; }
              .print\\:hidden { display: none !important; }
              .page-break { page-break-before: always; }
            }
          `}</style>

          <div
            className="mx-auto max-w-2xl bg-white text-[#1a1008] shadow-2xl print:shadow-none print:max-w-none"
            style={{ fontFamily: "'Cormorant Garamond', serif" }}
          >
            {/* Header */}
            <div className="text-center py-14 px-10 border-b-2 border-[#7a4f2e]">
              {/* Decorative rule */}
              <div className="flex items-center justify-center gap-4 mb-6">
                <div className="h-px flex-1 bg-[#7a4f2e]/40" />
                <span className="text-[#7a4f2e] text-xl">✦</span>
                <div className="h-px flex-1 bg-[#7a4f2e]/40" />
              </div>

              <h1
                className="uppercase tracking-[0.35em] text-4xl font-bold mb-1"
                style={{ fontFamily: "'Playfair Display', serif", color: '#3b1f0e' }}
              >
                Bacchus
              </h1>
              <p
                className="uppercase tracking-[0.5em] text-base font-normal mb-6"
                style={{ color: '#7a4f2e' }}
              >
                Wine Bar
              </p>

              <div className="flex items-center justify-center gap-4">
                <div className="h-px flex-1 bg-[#7a4f2e]/40" />
                <span className="text-[#7a4f2e] text-xl">✦</span>
                <div className="h-px flex-1 bg-[#7a4f2e]/40" />
              </div>
            </div>

            {/* Menu sections */}
            <div className="px-12 py-10 space-y-10">
              {grouped.map(({ value, label, items }) => (
                <section key={value}>
                  {/* Section heading */}
                  <div className="text-center mb-6">
                    <h2
                      className="uppercase tracking-[0.3em] text-sm font-semibold mb-1"
                      style={{ color: '#7a4f2e', fontFamily: "'Playfair Display', serif" }}
                    >
                      — {label} —
                    </h2>
                  </div>

                  {/* Items */}
                  <div className="space-y-5">
                    {items.map(recipe => (
                      <div key={recipe.id}>
                        <div className="flex items-baseline gap-2">
                          <span
                            className="font-semibold text-lg leading-tight flex-1"
                            style={{ fontFamily: "'Playfair Display', serif", color: '#1a1008' }}
                          >
                            {recipe.name}
                          </span>
                          {/* Dot leader */}
                          <span className="flex-1 border-b border-dotted border-[#7a4f2e]/40 mb-1 mx-2" />
                          <span
                            className="font-semibold text-base shrink-0"
                            style={{ color: '#3b1f0e' }}
                          >
                            ${recipe.menu_price.toFixed(2)}
                          </span>
                        </div>
                        {recipe.notes && (
                          <p
                            className="text-sm italic mt-0.5 leading-snug"
                            style={{ color: '#6b5040' }}
                          >
                            {recipe.notes}
                          </p>
                        )}
                        {recipe.station && !recipe.notes && (
                          <p
                            className="text-xs mt-0.5 uppercase tracking-widest"
                            style={{ color: '#9c7a5a' }}
                          >
                            {recipe.station}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Section divider */}
                  <div className="mt-8 flex items-center justify-center gap-3">
                    <div className="h-px flex-1 bg-[#7a4f2e]/20" />
                    <span className="text-[#7a4f2e]/50 text-xs">✦</span>
                    <div className="h-px flex-1 bg-[#7a4f2e]/20" />
                  </div>
                </section>
              ))}
            </div>

            {/* Footer */}
            <div className="text-center px-10 pb-12">
              <p
                className="text-xs uppercase tracking-[0.3em]"
                style={{ color: '#9c7a5a' }}
              >
                56 W Chippewa Street · Buffalo, NY
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  );
}