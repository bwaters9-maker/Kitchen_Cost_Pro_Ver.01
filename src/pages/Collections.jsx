import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, Plus, Edit2, Trash2, CheckCircle2, Circle, Calendar, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { Skeleton } from '@/components/ui/skeleton';

const COLLECTION_TYPES = [
  { value: 'seasonal', label: 'Seasonal' },
  { value: 'event', label: 'Event' },
  { value: 'holiday', label: 'Holiday' },
  { value: 'custom', label: 'Custom' }
];

const SEASONS = [
  { value: 'spring', label: '🌸 Spring' },
  { value: 'summer', label: '☀️ Summer' },
  { value: 'fall', label: '🍂 Fall' },
  { value: 'winter', label: '❄️ Winter' }
];

export default function Collections() {
  const queryClient = useQueryClient();
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    type: 'seasonal',
    season: '',
    event_date: '',
    recipe_ids: [],
    notes: ''
  });
  const [selectedRecipes, setSelectedRecipes] = useState([]);
  const [openDialog, setOpenDialog] = useState(false);

  const { data: collections = [], isLoading: loadingCollections } = useQuery({
    queryKey: ['collections'],
    queryFn: () => base44.entities.RecipeCollection.list('-updated_date', 50),
  });

  const { data: recipes = [] } = useQuery({
    queryKey: ['recipes'],
    queryFn: () => base44.entities.Recipe.filter({ is_active: true }),
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      const data = {
        ...formData,
        recipe_ids: selectedRecipes
      };
      if (editingId) {
        await base44.entities.RecipeCollection.update(editingId, data);
      } else {
        await base44.entities.RecipeCollection.create(data);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['collections'] });
      resetForm();
      setOpenDialog(false);
      toast.success(editingId ? 'Collection updated' : 'Collection created');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.RecipeCollection.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['collections'] });
      toast.success('Collection deleted');
    },
  });

  const toggleActiveMutation = useMutation({
    mutationFn: async (collection) => {
      // Deactivate all other collections first
      const activeCollections = collections.filter(c => c.is_active && c.id !== collection.id);
      for (const c of activeCollections) {
        await base44.entities.RecipeCollection.update(c.id, { is_active: false });
      }
      // Toggle the selected collection
      await base44.entities.RecipeCollection.update(collection.id, { is_active: !collection.is_active });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['collections'] });
      toast.success('Menu rotation updated');
    },
  });

  const resetForm = () => {
    setEditingId(null);
    setFormData({
      name: '',
      description: '',
      type: 'seasonal',
      season: '',
      event_date: '',
      recipe_ids: [],
      notes: ''
    });
    setSelectedRecipes([]);
  };

  const handleEdit = (collection) => {
    setEditingId(collection.id);
    setFormData({
      name: collection.name,
      description: collection.description || '',
      type: collection.type,
      season: collection.season || '',
      event_date: collection.event_date || '',
      notes: collection.notes || ''
    });
    setSelectedRecipes(collection.recipe_ids || []);
    setOpenDialog(true);
  };

  const toggleRecipe = (recipeId) => {
    setSelectedRecipes(prev =>
      prev.includes(recipeId)
        ? prev.filter(id => id !== recipeId)
        : [...prev, recipeId]
    );
  };

  if (loadingCollections) {
    return <div className="space-y-4"><Skeleton className="h-10 w-48" /><Skeleton className="h-64" /></div>;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold font-display">Menu Collections</h1>
          <p className="text-muted-foreground mt-1">Create seasonal and event-based menu rotations</p>
        </div>
        <Dialog open={openDialog} onOpenChange={setOpenDialog}>
          <DialogTrigger asChild>
            <Button onClick={() => { resetForm(); setOpenDialog(true); }}>
              <Plus className="w-4 h-4 mr-2" /> New Collection
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingId ? 'Edit Collection' : 'Create Collection'}</DialogTitle>
            </DialogHeader>
            <div className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="name">Collection Name *</Label>
                <Input
                  id="name"
                  placeholder="e.g., Spring Menu, Thanksgiving Specials"
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Describe the theme and purpose of this collection"
                  rows={3}
                  value={formData.description}
                  onChange={e => setFormData({ ...formData, description: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="type">Type *</Label>
                  <Select value={formData.type} onValueChange={type => setFormData({ ...formData, type })}>
                    <SelectTrigger id="type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {COLLECTION_TYPES.map(t => (
                        <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {formData.type === 'seasonal' && (
                  <div className="space-y-2">
                    <Label htmlFor="season">Season</Label>
                    <Select value={formData.season} onValueChange={season => setFormData({ ...formData, season })}>
                      <SelectTrigger id="season">
                        <SelectValue placeholder="Select season" />
                      </SelectTrigger>
                      <SelectContent>
                        {SEASONS.map(s => (
                          <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                {(formData.type === 'event' || formData.type === 'holiday') && (
                  <div className="space-y-2">
                    <Label htmlFor="event_date">Event Date</Label>
                    <Input
                      id="event_date"
                      type="date"
                      value={formData.event_date}
                      onChange={e => setFormData({ ...formData, event_date: e.target.value })}
                    />
                  </div>
                )}
              </div>

              <div className="space-y-3">
                <Label>Select Recipes ({selectedRecipes.length}/{recipes.length})</Label>
                <div className="border border-border rounded-lg p-4 max-h-64 overflow-y-auto space-y-2">
                  {recipes.length === 0 ? (
                    <p className="text-muted-foreground text-sm">No active recipes available</p>
                  ) : (
                    recipes.map(recipe => (
                      <div key={recipe.id} className="flex items-center gap-3 p-2 hover:bg-secondary rounded cursor-pointer"
                        onClick={() => toggleRecipe(recipe.id)}>
                        <input
                          type="checkbox"
                          checked={selectedRecipes.includes(recipe.id)}
                          onChange={() => {}}
                          className="w-4 h-4"
                        />
                        <div className="flex-1">
                          <p className="text-sm font-medium">{recipe.name}</p>
                          <p className="text-xs text-muted-foreground capitalize">{recipe.category}</p>
                        </div>
                        {recipe.menu_price && <span className="text-sm font-semibold">${recipe.menu_price.toFixed(2)}</span>}
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  placeholder="Any additional notes about this collection..."
                  rows={2}
                  value={formData.notes}
                  onChange={e => setFormData({ ...formData, notes: e.target.value })}
                />
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <Button variant="outline" onClick={() => setOpenDialog(false)}>Cancel</Button>
                <Button
                  onClick={() => saveMutation.mutate()}
                  disabled={!formData.name || saveMutation.isPending}
                >
                  {saveMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  {editingId ? 'Update' : 'Create'} Collection
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Collections Grid */}
      {collections.length === 0 ? (
        <Card className="p-12 text-center">
          <Sparkles className="w-8 h-8 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground mb-4">No collections yet. Create your first one to organize recipes by season or event.</p>
          <Button onClick={() => { resetForm(); setOpenDialog(true); }}>
            <Plus className="w-4 h-4 mr-2" /> Create Collection
          </Button>
        </Card>
      ) : (
        <div className="grid gap-4">
          {collections.map(collection => (
            <Card key={collection.id} className={`p-6 transition-all ${collection.is_active ? 'border-accent border-2 bg-accent/5' : 'border-border'}`}>
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-bold">{collection.name}</h3>
                    <span className="text-xs font-semibold px-2 py-1 rounded bg-secondary text-secondary-foreground capitalize">
                      {collection.type}
                    </span>
                    {collection.season && <span className="text-sm">{SEASONS.find(s => s.value === collection.season)?.label}</span>}
                    {collection.event_date && (
                      <span className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Calendar className="w-4 h-4" /> {new Date(collection.event_date).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                  {collection.description && <p className="text-sm text-muted-foreground mb-3">{collection.description}</p>}
                  <div className="text-sm">
                    <p className="font-medium mb-2">{collection.recipe_ids?.length || 0} recipes in this collection</p>
                    <div className="flex flex-wrap gap-2">
                      {collection.recipe_ids?.slice(0, 5).map(recipeId => {
                        const recipe = recipes.find(r => r.id === recipeId);
                        return recipe ? (
                          <span key={recipeId} className="text-xs bg-primary/10 text-primary px-2 py-1 rounded">
                            {recipe.name}
                          </span>
                        ) : null;
                      })}
                      {(collection.recipe_ids?.length || 0) > 5 && (
                        <span className="text-xs bg-muted text-muted-foreground px-2 py-1 rounded">
                          +{(collection.recipe_ids?.length || 0) - 5} more
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex gap-2 ml-4">
                  <Button
                    variant={collection.is_active ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => toggleActiveMutation.mutate(collection)}
                    disabled={toggleActiveMutation.isPending}
                    className="gap-2"
                  >
                    {collection.is_active ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" /> Active
                      </>
                    ) : (
                      <>
                        <Circle className="w-4 h-4" /> Activate
                      </>
                    )}
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => handleEdit(collection)}
                  >
                    <Edit2 className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => deleteMutation.mutate(collection.id)}
                    disabled={deleteMutation.isPending}
                    className="text-destructive hover:text-destructive"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {collection.notes && (
                <div className="text-xs text-muted-foreground bg-secondary/50 p-2 rounded mt-3">
                  <strong>Notes:</strong> {collection.notes}
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}