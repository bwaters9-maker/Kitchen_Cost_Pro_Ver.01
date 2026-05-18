import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Download, ArrowLeft, AlertCircle } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import RecipePrintCard from '@/components/recipes/RecipePrintCard';
import ChefCard from '@/components/profiles/ChefCard';

export default function SharedRecipe() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [recipe, setRecipe] = useState(null);
  const [chef, setChef] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchRecipe = async () => {
      try {
        // Find recipe by share_token
        const recipes = await base44.entities.Recipe.list('-updated_date', 100);
        const shared = recipes.find(r => r.share_token === token);

        if (!shared) {
          setError('Recipe not found or link has expired.');
          setLoading(false);
          return;
        }

        setRecipe(shared);
        // Fetch chef info
        const users = await base44.entities.User.list();
        const recipeChef = users.find(u => u.email === shared.created_by);
        setChef(recipeChef);
        } catch (err) {
        setError('Failed to load recipe.');
        console.error(err);
        } finally {
        setLoading(false);
        }
    };

    fetchRecipe();
  }, [token]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background p-4 md:p-8">
        <div className="max-w-4xl mx-auto space-y-6">
          <Skeleton className="h-10 w-32" />
          <Skeleton className="h-96" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background p-4 md:p-8 flex items-center justify-center">
        <div className="max-w-md text-center">
          <AlertCircle className="w-12 h-12 mx-auto text-destructive mb-4" />
          <h1 className="text-2xl font-bold mb-2">Unable to Load Recipe</h1>
          <p className="text-muted-foreground mb-6">{error}</p>
          <Button variant="outline" onClick={() => window.history.back()}>
            <ArrowLeft className="w-4 h-4 mr-2" /> Go Back
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold font-display">{recipe.name}</h1>
            <p className="text-muted-foreground mt-1">Shared recipe • Read-only</p>
          </div>
          <Button variant="outline" onClick={() => window.history.back()}>
            <ArrowLeft className="w-4 h-4 mr-2" /> Back
          </Button>
        </div>

        <RecipePrintCard recipe={recipe} isShared={true} chef={chef} />

        {chef && (
          <div className="mt-8">
            <h2 className="text-xl font-semibold font-display mb-4">About the Chef</h2>
            <ChefCard user={chef} />
          </div>
        )}
        </div>
        </div>
        );
        }