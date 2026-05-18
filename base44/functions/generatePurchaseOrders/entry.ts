import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Fetch inventory and usage data
    const inventory = await base44.entities.InventoryItem.list();
    const productionRuns = await base44.entities.ProductionRun.list();
    const vendors = await base44.entities.Vendor.list();
    const ingredients = await base44.entities.Ingredient.list();

    // Calculate usage trends for last 7 days
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const usageByIngredient = {};
    productionRuns.forEach(run => {
      if (new Date(run.created_date) >= sevenDaysAgo) {
        // This is simplified - in reality you'd parse recipe ingredients
        const key = run.recipe_id;
        usageByIngredient[key] = (usageByIngredient[key] || 0) + (run.portions || 1);
      }
    });

    // Generate POs for vendors with low stock items
    const generatedOrders = [];

    for (const vendor of vendors) {
      const vendorIngredients = ingredients.filter(ing => ing.vendor === vendor.name);
      const itemsToOrder = [];

      for (const ingredient of vendorIngredients) {
        const inventoryItem = inventory.find(inv => inv.ingredient_id === ingredient.id);
        
        if (!inventoryItem) continue;

        // Check if below reorder point
        if (inventoryItem.current_stock <= inventoryItem.reorder_point) {
          // Calculate quantity based on par level
          const quantityNeeded = Math.max(
            inventoryItem.par_level - inventoryItem.current_stock,
            ingredient.purchase_quantity || 10
          );

          itemsToOrder.push({
            ingredient_id: ingredient.id,
            ingredient_name: ingredient.name,
            quantity: quantityNeeded,
            unit: ingredient.purchase_unit,
            unit_price: ingredient.purchase_cost,
            total: quantityNeeded * ingredient.purchase_cost,
            reason: 'restock'
          });
        }
      }

      // Create PO if there are items to order
      if (itemsToOrder.length > 0) {
        const subtotal = itemsToOrder.reduce((sum, item) => sum + item.total, 0);
        const tax = subtotal * 0.08;
        const poNumber = `PO-${new Date().toISOString().split('T')[0].replace(/-/g, '')}-AUTO`;

        const po = await base44.entities.PurchaseOrder.create({
          po_number: poNumber,
          vendor_id: vendor.id,
          vendor_name: vendor.name,
          order_date: new Date().toISOString().split('T')[0],
          expected_delivery_date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          line_items: itemsToOrder,
          subtotal,
          tax,
          total: subtotal + tax,
          status: 'draft',
          notes: 'Auto-generated based on inventory levels',
          automated: true
        });

        generatedOrders.push(po);
      }
    }

    return Response.json({
      success: true,
      ordersGenerated: generatedOrders.length,
      orders: generatedOrders
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});