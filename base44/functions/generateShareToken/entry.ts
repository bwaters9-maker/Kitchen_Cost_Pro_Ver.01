import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { recipeId } = await req.json();

    if (!recipeId) {
      return Response.json({ error: 'Recipe ID required' }, { status: 400 });
    }

    // Fetch recipe to verify ownership
    const recipe = await base44.entities.Recipe.get(recipeId);
    if (recipe.created_by !== user.email) {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Generate token if not exists
    const token = recipe.share_token || generateToken();
    
    // Update recipe with token
    await base44.entities.Recipe.update(recipeId, { share_token: token });

    return Response.json({ token, shareUrl: `/recipes/share/${token}` });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});

function generateToken() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let token = '';
  for (let i = 0; i < 16; i++) {
    token += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return token;
}