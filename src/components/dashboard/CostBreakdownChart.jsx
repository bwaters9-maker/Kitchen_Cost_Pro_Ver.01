import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

const COLORS = [
  'hsl(28, 62%, 54%)',
  'hsl(160, 50%, 42%)',
  'hsl(200, 50%, 50%)',
  'hsl(45, 70%, 55%)',
  'hsl(350, 60%, 55%)',
  'hsl(280, 50%, 55%)',
  'hsl(100, 45%, 45%)',
  'hsl(20, 70%, 45%)',
];

const CATEGORY_LABELS = {
  produce: 'Produce', protein: 'Protein', dairy: 'Dairy',
  dry_goods: 'Dry Goods', spices: 'Spices', oils_fats: 'Oils & Fats',
  sauces: 'Sauces', beverages: 'Beverages', frozen: 'Frozen',
  bakery: 'Bakery', other: 'Other',
};

export default function CostBreakdownChart({ ingredients }) {
  const categoryTotals = {};
  ingredients.forEach(ing => {
    const cat = ing.category || 'other';
    const label = CATEGORY_LABELS[cat] || cat;
    categoryTotals[label] = (categoryTotals[label] || 0) + (ing.purchase_cost || 0);
  });

  const data = Object.entries(categoryTotals)
    .map(([name, value]) => ({ name, value: Math.round(value * 100) / 100 }))
    .sort((a, b) => b.value - a.value);

  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-muted-foreground text-sm">
        No ingredient data yet
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={280}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={100}
          paddingAngle={3}
          dataKey="value"
          stroke="none"
        >
          {data.map((_, index) => (
            <Cell key={index} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip
          formatter={(value) => `$${value.toFixed(2)}`}
          contentStyle={{
            background: 'hsl(20, 6%, 14%)',
            border: '1px solid hsl(20, 6%, 22%)',
            borderRadius: '8px',
            color: 'hsl(30, 20%, 94%)',
          }}
        />
        <Legend
          wrapperStyle={{ fontSize: '12px', color: 'hsl(30, 8%, 55%)' }}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}