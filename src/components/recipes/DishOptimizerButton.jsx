import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Sparkles } from 'lucide-react';

export default function DishOptimizerButton({ recipe, variant = 'outline', size = 'sm' }) {
  const navigate = useNavigate();

  const handleClick = () => {
    navigate(`/dish-optimizer?recipeId=${recipe.id}&recipeName=${encodeURIComponent(recipe.name)}`);
  };

  return (
    <Button
      onClick={handleClick}
      variant={variant}
      size={size}
      className="gap-2"
      aria-label={`Optimize ${recipe.name} with AI assistant`}
    >
      <Sparkles className="w-4 h-4" />
      Optimize
    </Button>
  );
}