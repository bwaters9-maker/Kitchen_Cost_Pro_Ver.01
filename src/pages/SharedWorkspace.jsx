import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { MessageCircle, Send, CheckCircle2, Loader2, Trash2, Check, Plus, Sparkles, RefreshCw, X } from 'lucide-react';
import { toast } from 'sonner';
import { Skeleton } from '@/components/ui/skeleton';

const STATUS_CONFIG = {
  draft: { label: 'Draft', icon: '📝' },
  pending: { label: 'Pending Review', icon: '⏳' },
  live: { label: 'Live', icon: '✅' }
};

const COMMENT_TYPES = [
  { value: 'feedback', label: 'Feedback' },
  { value: 'suggestion', label: 'Suggestion' },
  { value: 'approval', label: 'Approval' },
  { value: 'revision_needed', label: 'Revision Needed' }
];

function RecipeListItem({ recipe, selected, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`w-full text-left p-3 rounded-lg transition-all text-sm ${
        selected ? 'bg-primary text-primary-foreground' : 'bg-secondary hover:bg-secondary/80'
      }`}
    >
      <p className="font-medium truncate">{recipe.name}</p>
      <p className="text-xs mt-0.5 opacity-70 capitalize">{recipe.category || 'uncategorized'}</p>
      <div className="mt-1">
        <Badge variant="outline" className="text-xs">
          {STATUS_CONFIG[recipe.version_status || 'draft'].icon} {STATUS_CONFIG[recipe.version_status || 'draft'].label}
        </Badge>
      </div>
    </button>
  );
}

function AddToWorkspaceDialog({ allRecipes, workspaceRecipeIds, onAdd, onClose, onCreateNew }) {
  const [section, setSection] = useState('new');
  const [showCreate, setShowCreate] = useState(false);
  const [newRecipeName, setNewRecipeName] = useState('');
  const [newRecipeCategory, setNewRecipeCategory] = useState('entree');
  const [creating, setCreating] = useState(false);
  const available = allRecipes.filter(r => !workspaceRecipeIds.has(r.id));

  const handleCreateRecipe = async () => {
    if (!newRecipeName.trim()) return;
    setCreating(true);
    await onCreateNew(newRecipeName, newRecipeCategory, section);
    setCreating(false);
    setShowCreate(false);
    setNewRecipeName('');
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold">{showCreate ? 'Create New Recipe' : 'Add Recipe to Workspace'}</h3>
          <button onClick={onClose}><X className="w-4 h-4 text-muted-foreground" /></button>
        </div>

        {!showCreate ? (
          <>
            <div>
              <Label className="text-xs mb-1 block">Add to section</Label>
              <Select value={section} onValueChange={setSection}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="new">✨ New Recipes in Development</SelectItem>
                  <SelectItem value="rework">🔄 Reworking Existing Dishes</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2 max-h-72 overflow-y-auto">
              {available.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">All recipes are already in the workspace</p>
              ) : (
                available.map(recipe => (
                  <button
                    key={recipe.id}
                    onClick={() => { onAdd(recipe.id, section); onClose(); }}
                    className="w-full text-left p-3 rounded-lg bg-secondary hover:bg-secondary/80 transition-all text-sm"
                  >
                    <p className="font-medium">{recipe.name}</p>
                    <p className="text-xs text-muted-foreground capitalize">{recipe.category}</p>
                  </button>
                ))
              )}
            </div>

            <div className="flex gap-2">
              <Button variant="outline" className="w-full" onClick={onClose}>Cancel</Button>
              <Button onClick={() => setShowCreate(true)} className="w-full gap-1">
                <Plus className="w-4 h-4" /> Create New
              </Button>
            </div>
          </>
        ) : (
          <>
            <div className="space-y-4">
              <div>
                <Label htmlFor="name" className="text-xs">Recipe Name</Label>
                <input
                  id="name"
                  type="text"
                  value={newRecipeName}
                  onChange={e => setNewRecipeName(e.target.value)}
                  placeholder="e.g., Roasted Beet Salad"
                  className="w-full mt-1 px-3 py-2 border border-input rounded-md text-sm"
                  autoFocus
                />
              </div>
              <div>
                <Label htmlFor="category" className="text-xs">Category</Label>
                <Select value={newRecipeCategory} onValueChange={setNewRecipeCategory}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="appetizer">Appetizer</SelectItem>
                    <SelectItem value="entree">Entree</SelectItem>
                    <SelectItem value="side">Side</SelectItem>
                    <SelectItem value="dessert">Dessert</SelectItem>
                    <SelectItem value="sauce">Sauce</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex gap-2">
              <Button variant="outline" className="w-full" onClick={() => setShowCreate(false)}>Back</Button>
              <Button onClick={handleCreateRecipe} disabled={!newRecipeName.trim() || creating} className="w-full gap-1">
                {creating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                Create
              </Button>
            </div>
          </>
        )}
      </Card>
    </div>
  );
}

function RecipePanel({ recipe, comments, currentUser, onStatusChange, onRemove, addCommentMutation, resolveCommentMutation, deleteCommentMutation }) {
  const [commentText, setCommentText] = useState('');
  const [commentType, setCommentType] = useState('feedback');
  const pendingComments = comments.filter(c => !c.resolved);

  const handlePost = () => {
    addCommentMutation.mutate({ text: commentText, type: commentType }, {
      onSuccess: () => { setCommentText(''); setCommentType('feedback'); }
    });
  };

  return (
    <div className="space-y-6">
      {/* Recipe Header */}
      <Card className="p-6 space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold">{recipe.name}</h2>
            <p className="text-sm text-muted-foreground mt-1 capitalize">{recipe.category}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Select
              value={recipe.version_status || 'draft'}
              onValueChange={(status) => onStatusChange(recipe.id, status)}
            >
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="draft">📝 Draft</SelectItem>
                <SelectItem value="pending">⏳ Pending Review</SelectItem>
                <SelectItem value="live">✅ Live</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="sm" onClick={() => onRemove(recipe.id)} className="text-muted-foreground hover:text-destructive">
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 pt-4 border-t border-border">
          <div>
            <p className="text-xs text-muted-foreground">Yield</p>
            <p className="font-semibold">{recipe.yield_quantity} {recipe.yield_unit}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Price</p>
            <p className="font-semibold">${recipe.menu_price?.toFixed(2) || 'TBD'}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Food Cost</p>
            <p className="font-semibold">{recipe.food_cost_percent?.toFixed(1) || 'TBD'}%</p>
          </div>
        </div>
      </Card>

      {/* Comments Section */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <MessageCircle className="w-5 h-5" />
          <h3 className="font-semibold">Team Comments ({pendingComments.length} pending)</h3>
        </div>

        <Card className="p-4 space-y-3">
          <Label htmlFor="comment">Add Comment</Label>
          <Textarea
            id="comment"
            placeholder="Share feedback, suggestions, or approval..."
            rows={3}
            value={commentText}
            onChange={e => setCommentText(e.target.value)}
            disabled={addCommentMutation.isPending}
          />
          <div className="flex gap-2 items-end">
            <div className="flex-1">
              <Label className="text-xs">Type</Label>
              <Select value={commentType} onValueChange={setCommentType}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {COMMENT_TYPES.map(t => (
                    <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button onClick={handlePost} disabled={!commentText.trim() || addCommentMutation.isPending} className="gap-2">
              {addCommentMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              Post
            </Button>
          </div>
        </Card>

        <div className="space-y-3">
          {comments.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">No comments yet. Start the conversation!</p>
          ) : (
            comments.map(comment => (
              <Card key={comment.id} className={`p-4 ${comment.resolved ? 'opacity-60 bg-secondary/30' : ''}`}>
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="font-medium text-sm">{comment.author_name}</p>
                    <p className="text-xs text-muted-foreground">{new Date(comment.created_date).toLocaleDateString()} at {new Date(comment.created_date).toLocaleTimeString()}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-xs capitalize">{comment.type}</Badge>
                    {comment.resolved && <CheckCircle2 className="w-4 h-4 text-accent" />}
                  </div>
                </div>
                <p className="text-sm leading-relaxed mb-3">{comment.content}</p>
                {!comment.resolved && (
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => resolveCommentMutation.mutate(comment.id)} disabled={resolveCommentMutation.isPending} className="text-xs gap-1">
                      <Check className="w-3 h-3" /> Mark Resolved
                    </Button>
                    {comment.created_by === currentUser?.email && (
                      <Button variant="outline" size="sm" onClick={() => deleteCommentMutation.mutate(comment.id)} disabled={deleteCommentMutation.isPending} className="text-xs text-destructive hover:text-destructive">
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    )}
                  </div>
                )}
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default function SharedWorkspace() {
  const queryClient = useQueryClient();
  const [selectedRecipeId, setSelectedRecipeId] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [showAddDialog, setShowAddDialog] = useState(false);

  useEffect(() => {
    base44.auth.me().then(setCurrentUser);
  }, []);

  const { data: allRecipes = [], isLoading } = useQuery({
    queryKey: ['recipes-workspace'],
    queryFn: () => base44.entities.Recipe.list('-updated_date', 100),
  });

  const { data: comments = [] } = useQuery({
    queryKey: ['comments', selectedRecipeId],
    queryFn: () => base44.entities.RecipeComment.filter({ recipe_id: selectedRecipeId }, '-created_date'),
    enabled: !!selectedRecipeId,
  });

  // Only show recipes explicitly added to the workspace (with workspace_type set)
  const workspaceRecipes = allRecipes.filter(r => r.workspace_type === 'new' || r.workspace_type === 'rework');
  const newRecipes = workspaceRecipes.filter(r => r.workspace_type === 'new');
  const reworkRecipes = workspaceRecipes.filter(r => r.workspace_type === 'rework');
  const workspaceRecipeIds = new Set(workspaceRecipes.map(r => r.id));
  const selectedRecipe = workspaceRecipes.find(r => r.id === selectedRecipeId);

  const updateRecipeMutation = useMutation({
    mutationFn: (data) => base44.entities.Recipe.update(data.id, data.fields),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['recipes-workspace'] }),
  });

  const addCommentMutation = useMutation({
    mutationFn: ({ text, type }) => base44.entities.RecipeComment.create({
      recipe_id: selectedRecipeId,
      content: text,
      author_email: currentUser.email,
      author_name: currentUser.full_name,
      type,
      resolved: false
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', selectedRecipeId] });
      toast.success('Comment added');
    },
  });

  const resolveCommentMutation = useMutation({
    mutationFn: (commentId) => base44.entities.RecipeComment.update(commentId, { resolved: true }),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['comments', selectedRecipeId] }); toast.success('Resolved'); },
  });

  const deleteCommentMutation = useMutation({
    mutationFn: (commentId) => base44.entities.RecipeComment.delete(commentId),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['comments', selectedRecipeId] }); },
  });

  const handleAddToWorkspace = (recipeId, section) => {
    updateRecipeMutation.mutate({ id: recipeId, fields: { workspace_type: section } });
    toast.success(`Added to ${section === 'new' ? 'New Recipes' : 'Reworking'} section`);
  };

  const handleRemoveFromWorkspace = (recipeId) => {
    updateRecipeMutation.mutate({ id: recipeId, fields: { workspace_type: null } });
    if (selectedRecipeId === recipeId) setSelectedRecipeId(null);
    toast.success('Removed from workspace');
  };

  const handleStatusChange = (recipeId, status) => {
    updateRecipeMutation.mutate({ id: recipeId, fields: { version_status: status } });
    toast.success('Status updated');
  };

  const handleCreateNewRecipe = async (name, category, section) => {
    try {
      const newRecipe = await base44.entities.Recipe.create({
        name,
        category,
        workspace_type: section,
        version_status: 'draft'
      });
      queryClient.invalidateQueries({ queryKey: ['recipes-workspace'] });
      setSelectedRecipeId(newRecipe.id);
      toast.success('Recipe created');
    } catch (err) {
      toast.error('Failed to create recipe');
    }
  };

  if (isLoading) {
    return <div className="space-y-4"><Skeleton className="h-10 w-48" /><Skeleton className="h-64" /></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold font-display">Test Kitchen</h1>
          <p className="text-muted-foreground mt-1">Collaborate on recipes in development and reworks</p>
        </div>
        <Button onClick={() => setShowAddDialog(true)} className="gap-2">
          <Plus className="w-4 h-4" /> Add Recipe
        </Button>
      </div>

      {showAddDialog && (
        <AddToWorkspaceDialog
          allRecipes={allRecipes}
          workspaceRecipeIds={workspaceRecipeIds}
          onAdd={handleAddToWorkspace}
          onClose={() => setShowAddDialog(false)}
          onCreateNew={handleCreateNewRecipe}
        />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar with two sections */}
        <div className="lg:col-span-1 space-y-4">
          {/* New Recipes Section */}
          <div className="bg-card border border-border rounded-xl p-4 space-y-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-accent" />
              <h3 className="font-semibold text-sm">New in Development</h3>
              <Badge variant="outline" className="text-xs ml-auto">{newRecipes.length}</Badge>
            </div>
            {newRecipes.length === 0 ? (
              <p className="text-xs text-muted-foreground">No new recipes yet</p>
            ) : (
              <div className="space-y-2">
                {newRecipes.map(r => (
                  <RecipeListItem key={r.id} recipe={r} selected={selectedRecipeId === r.id} onClick={() => setSelectedRecipeId(r.id)} />
                ))}
              </div>
            )}
          </div>

          {/* Rework Section */}
          <div className="bg-card border border-border rounded-xl p-4 space-y-3">
            <div className="flex items-center gap-2">
              <RefreshCw className="w-4 h-4 text-primary" />
              <h3 className="font-semibold text-sm">Reworking Dishes</h3>
              <Badge variant="outline" className="text-xs ml-auto">{reworkRecipes.length}</Badge>
            </div>
            {reworkRecipes.length === 0 ? (
              <p className="text-xs text-muted-foreground">No dishes being reworked</p>
            ) : (
              <div className="space-y-2">
                {reworkRecipes.map(r => (
                  <RecipeListItem key={r.id} recipe={r} selected={selectedRecipeId === r.id} onClick={() => setSelectedRecipeId(r.id)} />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Main Panel */}
        <div className="lg:col-span-3">
          {!selectedRecipe ? (
            <Card className="p-12 text-center">
              <MessageCircle className="w-8 h-8 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground mb-2">Select a recipe to start collaborating</p>
              {workspaceRecipes.length === 0 && (
                <Button variant="outline" className="mt-4 gap-2" onClick={() => setShowAddDialog(true)}>
                  <Plus className="w-4 h-4" /> Add your first recipe
                </Button>
              )}
            </Card>
          ) : (
            <RecipePanel
              recipe={selectedRecipe}
              comments={comments}
              currentUser={currentUser}
              onStatusChange={handleStatusChange}
              onRemove={handleRemoveFromWorkspace}
              addCommentMutation={addCommentMutation}
              resolveCommentMutation={resolveCommentMutation}
              deleteCommentMutation={deleteCommentMutation}
            />
          )}
        </div>
      </div>
    </div>
  );
}