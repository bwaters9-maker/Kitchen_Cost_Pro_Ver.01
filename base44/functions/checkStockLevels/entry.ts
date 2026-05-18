import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const inventory = await base44.entities.InventoryItem.list();
    const alerts = await base44.entities.StockAlert.list();
    const ingredients = await base44.entities.Ingredient.list();

    const createdAlerts = [];
    const resolvedAlerts = [];

    for (const inventoryItem of inventory) {
      const ingredient = ingredients.find(i => i.id === inventoryItem.ingredient_id);
      if (!ingredient) continue;

      const existingAlert = alerts.find(
        a => a.ingredient_id === inventoryItem.ingredient_id && a.status === 'active'
      );

      // Check for critical stock
      if (inventoryItem.current_stock === 0) {
        if (!existingAlert || existingAlert.alert_type !== 'critical') {
          const alert = await base44.entities.StockAlert.create({
            ingredient_id: inventoryItem.ingredient_id,
            ingredient_name: inventoryItem.ingredient_name,
            current_stock: inventoryItem.current_stock,
            reorder_point: inventoryItem.reorder_point,
            par_level: inventoryItem.par_level,
            alert_type: 'critical',
            status: 'active'
          });
          createdAlerts.push(alert);
        }
      }
      // Check for low stock
      else if (inventoryItem.current_stock <= inventoryItem.reorder_point) {
        if (!existingAlert || existingAlert.alert_type !== 'low_stock') {
          const alert = await base44.entities.StockAlert.create({
            ingredient_id: inventoryItem.ingredient_id,
            ingredient_name: inventoryItem.ingredient_name,
            current_stock: inventoryItem.current_stock,
            reorder_point: inventoryItem.reorder_point,
            par_level: inventoryItem.par_level,
            alert_type: 'low_stock',
            status: 'active'
          });
          createdAlerts.push(alert);
        }
      }
      // Check for overstock
      else if (inventoryItem.current_stock > inventoryItem.par_level * 1.5) {
        if (!existingAlert || existingAlert.alert_type !== 'overstock') {
          const alert = await base44.entities.StockAlert.create({
            ingredient_id: inventoryItem.ingredient_id,
            ingredient_name: inventoryItem.ingredient_name,
            current_stock: inventoryItem.current_stock,
            reorder_point: inventoryItem.reorder_point,
            par_level: inventoryItem.par_level,
            alert_type: 'overstock',
            status: 'active'
          });
          createdAlerts.push(alert);
        }
      }
      // Resolve if levels are healthy and alert exists
      else if (existingAlert) {
        await base44.entities.StockAlert.update(existingAlert.id, {
          status: 'resolved',
          resolution_notes: 'Stock levels returned to healthy range'
        });
        resolvedAlerts.push(existingAlert.id);
      }
    }

    return Response.json({
      success: true,
      createdAlerts: createdAlerts.length,
      resolvedAlerts: resolvedAlerts.length,
      alerts: createdAlerts
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});