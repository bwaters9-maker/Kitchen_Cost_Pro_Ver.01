import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Mail, Phone, Globe, Truck, DollarSign, Pencil, Trash2, Package } from 'lucide-react';

const CATEGORY_LABELS = {
  produce: 'Produce', protein: 'Protein', dairy: 'Dairy',
  dry_goods: 'Dry Goods', beverage: 'Beverage', bakery: 'Bakery',
  general: 'General', other: 'Other',
};

export default function VendorCard({ vendor, ingredientCount, onEdit, onDelete }) {
  return (
    <div className="bg-card border border-border rounded-xl p-5 space-y-4 hover:border-primary/30 transition-all">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="font-semibold text-lg">{vendor.name}</h3>
          <div className="flex items-center gap-2 mt-1 flex-wrap">
            <Badge variant="secondary" className="text-xs capitalize">
              {CATEGORY_LABELS[vendor.category] || vendor.category}
            </Badge>
            {ingredientCount > 0 && (
              <Badge variant="outline" className="text-xs">
                <Package className="w-3 h-3 mr-1" />{ingredientCount} ingredient{ingredientCount !== 1 ? 's' : ''}
              </Badge>
            )}
          </div>
        </div>
        <div className="flex gap-1 shrink-0">
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => onEdit(vendor)}>
            <Pencil className="w-3.5 h-3.5" />
          </Button>
          <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => onDelete(vendor)}>
            <Trash2 className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>

      <div className="space-y-1.5 text-sm text-muted-foreground">
        {vendor.contact_name && <p className="text-foreground font-medium">{vendor.contact_name}</p>}
        {vendor.phone && (
          <a href={`tel:${vendor.phone}`} className="flex items-center gap-2 hover:text-primary transition-colors">
            <Phone className="w-3.5 h-3.5" />{vendor.phone}
          </a>
        )}
        {vendor.email && (
          <a href={`mailto:${vendor.email}`} className="flex items-center gap-2 hover:text-primary transition-colors">
            <Mail className="w-3.5 h-3.5" />{vendor.email}
          </a>
        )}
        {vendor.website && (
          <a href={vendor.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-primary transition-colors">
            <Globe className="w-3.5 h-3.5" />Website
          </a>
        )}
      </div>

      {(vendor.delivery_days || vendor.minimum_order || vendor.payment_terms) && (
        <div className="border-t border-border pt-3 grid grid-cols-2 gap-2 text-xs">
          {vendor.delivery_days && (
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <Truck className="w-3.5 h-3.5" />
              <span>{vendor.delivery_days}</span>
            </div>
          )}
          {vendor.minimum_order && (
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <DollarSign className="w-3.5 h-3.5" />
              <span>Min ${vendor.minimum_order}</span>
            </div>
          )}
          {vendor.payment_terms && (
            <div className="col-span-2 text-muted-foreground">{vendor.payment_terms}</div>
          )}
        </div>
      )}
    </div>
  );
}