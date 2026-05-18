import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const [recipes, ingredients] = await Promise.all([
      base44.entities.Recipe.filter({ is_active: true }),
      base44.entities.Ingredient.filter({ is_active: true }),
    ]);

    if (!recipes || recipes.length === 0) {
      return Response.json({ error: 'No recipes found' }, { status: 400 });
    }

    const today = new Date().toISOString().split('T')[0];

    const recipeList = recipes.map(r =>
      `- ${r.name} (${r.category || 'other'}) | menu price: $${(r.menu_price || 0).toFixed(2)} | food cost: ${(r.food_cost_percent || 0).toFixed(1)}% | cost/portion: $${(r.cost_per_portion || 0).toFixed(2)}`
    ).join('\n');

    const ingredientList = ingredients.map(i =>
      `- ${i.name} (${i.category || 'other'}) | purchase cost: $${(i.purchase_cost || 0).toFixed(2)}/${i.purchase_unit}`
    ).join('\n');

    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `You are a food industry analyst specializing in restaurant menu trends AND ingredient cost forecasting. Today is ${today}.

You are analyzing "Bacchus Wine Bar" — an upscale wine bar restaurant.

== MENU ITEMS ==
${recipeList}

== INGREDIENTS IN USE ==
${ingredientList}

Please provide a comprehensive analysis covering both FOOD TRENDS and COST/PRICING intelligence.

PART 1 — TREND ANALYSIS:
1. A brief overall trend summary (2-3 sentences) about what's hot in the restaurant industry right now
2. Top 5 hot/trending food concepts (single phrases)
3. Top 3 declining food concepts (single phrases)
4. For EACH menu item: trend_status (hot/trending/stable/declining), trend_score (1-10), 1-sentence trend_insight
5. 3-5 new on-trend menu item suggestions for a wine bar

PART 2 — COST & PRICING ANALYSIS:
6. A 2-3 sentence cost environment summary covering current market conditions for restaurant ingredients
7. For EACH menu item with a price: assess whether the menu price looks underpriced, fair, or overpriced relative to typical market pricing for this dish style; suggest a recommended price; and note expected price direction (e.g. "beef prices rising, may need to increase price in 60 days")
8. For EACH ingredient listed: assess its current market price trend as one of: high, rising, steady, falling, low — with a 1-sentence note on why
9. List 3-5 "cost watch" alerts — specific ingredients or dishes that need pricing attention soon

Be specific and opinionated. Use current market knowledge.`,
      add_context_from_internet: true,
      model: 'gemini_3_flash',
      response_json_schema: {
        type: 'object',
        properties: {
          summary: { type: 'string' },
          hot_trends: { type: 'array', items: { type: 'string' } },
          declining_trends: { type: 'array', items: { type: 'string' } },
          recipe_scores: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                recipe_name: { type: 'string' },
                trend_status: { type: 'string' },
                trend_score: { type: 'number' },
                trend_insight: { type: 'string' }
              }
            }
          },
          new_menu_suggestions: { type: 'array', items: { type: 'string' } },
          cost_summary: { type: 'string' },
          menu_pricing_analysis: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                recipe_name: { type: 'string' },
                price_status: { type: 'string' },
                price_note: { type: 'string' },
                recommended_price: { type: 'number' }
              }
            }
          },
          ingredient_price_trends: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                ingredient_name: { type: 'string' },
                price_trend: { type: 'string' },
                price_note: { type: 'string' }
              }
            }
          },
          cost_watch_alerts: { type: 'array', items: { type: 'string' } }
        }
      }
    });

    // Build lookup maps
    const recipeMap = {};
    recipes.forEach(r => { recipeMap[r.name.toLowerCase()] = r; });
    const ingredientMap = {};
    ingredients.forEach(i => { ingredientMap[i.name.toLowerCase()] = i; });

    // Update each recipe with trend data
    const recipeScoresWithIds = [];
    for (const score of (result.recipe_scores || [])) {
      const matched = recipeMap[score.recipe_name.toLowerCase()];
      if (matched) {
        await base44.entities.Recipe.update(matched.id, {
          trend_status: score.trend_status,
          trend_score: score.trend_score,
          trend_insight: score.trend_insight,
          trend_updated: today
        });
        recipeScoresWithIds.push({ ...score, recipe_id: matched.id });
      } else {
        recipeScoresWithIds.push(score);
      }
    }

    // Enrich menu_pricing_analysis with recipe data and write back to recipes
    const enrichedPricing = [];
    for (const p of (result.menu_pricing_analysis || [])) {
      const matched = recipeMap[p.recipe_name.toLowerCase()];
      if (matched) {
        await base44.entities.Recipe.update(matched.id, {
          price_status: p.price_status || 'fair',
          price_note: p.price_note || '',
          recommended_price: p.recommended_price || 0,
        });
      }
      enrichedPricing.push({
        ...p,
        current_price: matched?.menu_price || 0,
        food_cost_percent: matched?.food_cost_percent || 0,
      });
    }

    // Update each ingredient with its price trend
    for (const ipt of (result.ingredient_price_trends || [])) {
      const matched = ingredientMap[ipt.ingredient_name.toLowerCase()];
      if (matched) {
        await base44.entities.Ingredient.update(matched.id, {
          price_trend: ipt.price_trend,
          price_trend_note: ipt.price_note
        });
      }
    }

    // Save the combined report
    const report = await base44.entities.TrendReport.create({
      report_date: today,
      summary: result.summary,
      hot_trends: result.hot_trends || [],
      declining_trends: result.declining_trends || [],
      recipe_scores: recipeScoresWithIds,
      new_menu_suggestions: result.new_menu_suggestions || [],
      cost_summary: result.cost_summary || '',
      menu_pricing_analysis: enrichedPricing,
      ingredient_price_trends: result.ingredient_price_trends || [],
      cost_watch_alerts: result.cost_watch_alerts || []
    });

    return Response.json({ success: true, report_id: report.id, report });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});