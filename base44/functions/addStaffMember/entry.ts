import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user || user.role !== 'admin') {
      return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }

    const { name, role, email, phone, hourly_rate, notes } = await req.json();

    if (!name || !role) {
      return Response.json({ error: 'Name and role are required' }, { status: 400 });
    }

    const staffMember = await base44.entities.StaffMember.create({
      name,
      role,
      email: email || '',
      phone: phone || '',
      hourly_rate: hourly_rate || 0,
      notes: notes || '',
      is_active: true,
    });

    return Response.json({ success: true, staffMember });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});