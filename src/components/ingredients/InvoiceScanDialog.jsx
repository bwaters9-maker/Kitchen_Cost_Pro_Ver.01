import { useState, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Camera, Upload, Loader2, CheckCircle2, AlertCircle, Sparkles, RefreshCw } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { calculateCostPerUsableUnit } from '@/lib/costEngine';
import { useToast } from '@/components/ui/use-toast';

export default function InvoiceScanDialog({ open, onClose, ingredients }) {
  const [imageUrl, setImageUrl] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [lineItems, setLineItems] = useState(null); // extracted from invoice
  const [matched, setMatched] = useState([]); // { extracted, ingredient, newCost, accepted }
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleFile = async (file) => {
    if (!file) return;
    setUploading(true);
    setLineItems(null);
    setMatched([]);
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    setImageUrl(file_url);
    setUploading(false);
    await scanInvoice(file_url);
  };

  const scanInvoice = async (url) => {
    setScanning(true);
    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `You are a restaurant invoice parser. Analyze this invoice image and extract all line items with their prices.
For each item, return the ingredient/product name and the unit price (cost per purchase unit).
Match common food service terminology (e.g. "82/85 shrimp" = shrimp, "EVOO" = olive oil).
Return only items that appear to be food/beverage ingredients.`,
      file_urls: [url],
      response_json_schema: {
        type: 'object',
        properties: {
          vendor: { type: 'string' },
          invoice_date: { type: 'string' },
          items: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                name: { type: 'string' },
                unit_price: { type: 'number' },
                unit: { type: 'string' },
                quantity: { type: 'number' },
              },
            },
          },
        },
      },
    });

    setLineItems(result);

    // Match extracted items to existing ingredients
    if (result?.items?.length) {
      const matches = result.items.map(item => {
        // fuzzy match: find ingredient whose name is a substring or vice versa
        const normalise = s => (s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
        const needle = normalise(item.name);
        const match = ingredients.find(ing => {
          const hay = normalise(ing.name);
          return hay.includes(needle) || needle.includes(hay);
        });
        return {
          extracted: item,
          ingredient: match || null,
          newCost: item.unit_price ?? null,
          accepted: !!match,
        };
      });
      setMatched(matches);
    }
    setScanning(false);
  };

  const handleSaveAll = async () => {
    const toUpdate = matched.filter(m => m.accepted && m.ingredient && m.newCost != null);
    if (!toUpdate.length) return;
    setSaving(true);
    for (const m of toUpdate) {
      const updated = { ...m.ingredient, purchase_cost: m.newCost };
      const costPerUnit = calculateCostPerUsableUnit(updated);
      await base44.entities.Ingredient.update(m.ingredient.id, {
        purchase_cost: m.newCost,
        cost_per_usable_unit: costPerUnit,
      });
    }
    queryClient.invalidateQueries({ queryKey: ['ingredients'] });
    setSaving(false);
    toast({ title: `${toUpdate.length} price${toUpdate.length !== 1 ? 's' : ''} updated`, description: 'Ingredient costs have been synced from the invoice.' });
    handleClose();
  };

  const handleClose = () => {
    setImageUrl(null);
    setLineItems(null);
    setMatched([]);
    setScanning(false);
    setUploading(false);
    onClose();
  };

  const acceptedCount = matched.filter(m => m.accepted && m.ingredient).length;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Camera className="w-5 h-5 text-primary" />
            Scan Invoice to Update Prices
          </DialogTitle>
        </DialogHeader>

        <p className="text-sm text-muted-foreground -mt-2">
          Take a photo or upload an invoice and AI will extract prices and match them to your ingredients.
        </p>

        {/* Upload area */}
        {!imageUrl && !uploading && (
          <div
            role="region"
            aria-label="Invoice upload area"
            className="border-2 border-dashed border-border hover:border-primary/40 focus-within:border-primary/60 rounded-xl p-10 text-center space-y-4 transition-colors"
          >
            <Sparkles className="w-10 h-10 mx-auto text-primary/40" aria-hidden="true" />
            <p className="font-medium">Upload or photograph your invoice</p>
            <p className="text-xs text-muted-foreground">Supports JPG, PNG, PDF</p>
            <div className="flex justify-center gap-3 flex-wrap">
              <Button variant="outline" onClick={() => cameraInputRef.current?.click()} className="gap-2">
                <Camera className="w-4 h-4" aria-hidden="true" /> Take Photo
              </Button>
              <Button variant="outline" onClick={() => fileInputRef.current?.click()} className="gap-2">
                <Upload className="w-4 h-4" aria-hidden="true" /> Upload File
              </Button>
            </div>
            <input ref={cameraInputRef} type="file" accept="image/*" capture="environment" className="hidden" aria-hidden="true" onChange={e => handleFile(e.target.files?.[0])} />
            <input ref={fileInputRef} type="file" accept="image/*,application/pdf" className="hidden" aria-hidden="true" onChange={e => handleFile(e.target.files?.[0])} />
          </div>
        )}

        {/* Loading */}
        {(uploading || scanning) && (
          <div className="text-center py-12 space-y-3">
            <Loader2 className="w-10 h-10 animate-spin mx-auto text-primary" />
            <p className="font-medium">{uploading ? 'Uploading invoice…' : 'Scanning with AI…'}</p>
            <p className="text-sm text-muted-foreground">This takes a few seconds</p>
          </div>
        )}

        {/* Results */}
        {imageUrl && !scanning && !uploading && matched.length > 0 && (
          <div className="space-y-4">
            {/* Invoice meta */}
            {lineItems?.vendor && (
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <span className="font-medium text-foreground">{lineItems.vendor}</span>
                {lineItems.invoice_date && <span>{lineItems.invoice_date}</span>}
                <Button size="sm" variant="ghost" className="ml-auto gap-1.5 h-7 text-xs" onClick={() => scanInvoice(imageUrl)}>
                  <RefreshCw className="w-3 h-3" /> Re-scan
                </Button>
              </div>
            )}

            {/* Matched items table */}
            <div className="bg-secondary/20 rounded-xl overflow-hidden border border-border">
              <div className="px-4 py-2.5 border-b border-border bg-secondary/30 text-xs font-semibold uppercase tracking-wider text-muted-foreground grid grid-cols-[1fr_auto_auto_auto] gap-3">
                <span>Invoice Item</span>
                <span>Matched To</span>
                <span>New Price</span>
                <span>Apply</span>
              </div>
              <div className="divide-y divide-border">
                {matched.map((m, i) => (
                  <div key={i} className="px-4 py-3 grid grid-cols-[1fr_auto_auto_auto] gap-3 items-center text-sm">
                    <div>
                      <p className="font-medium">{m.extracted.name}</p>
                      {m.extracted.unit && <p className="text-xs text-muted-foreground">per {m.extracted.unit}</p>}
                    </div>
                    <div className="w-36">
                      {m.ingredient ? (
                        <Badge variant="secondary" className="text-xs truncate max-w-full">{m.ingredient.name}</Badge>
                      ) : (
                        <span className="text-xs text-muted-foreground italic">No match</span>
                      )}
                    </div>
                    <div className="w-24">
                      <div className="relative">
                        <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground text-xs">$</span>
                        <Input
                          type="number"
                          min={0}
                          step="0.01"
                          className="h-7 text-xs pl-6"
                          value={m.newCost ?? ''}
                          onChange={e => {
                            const copy = [...matched];
                            copy[i] = { ...m, newCost: parseFloat(e.target.value) || null };
                            setMatched(copy);
                          }}
                        />
                      </div>
                    </div>
                    <div className="flex justify-center">
                      <Checkbox
                        checked={m.accepted && !!m.ingredient}
                        disabled={!m.ingredient}
                        aria-label={`Apply price update for ${m.extracted.name}`}
                        onCheckedChange={checked => {
                          const copy = [...matched];
                          copy[i] = { ...m, accepted: !!checked };
                          setMatched(copy);
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <p className="text-sm text-muted-foreground">
                {acceptedCount} of {matched.length} items will be updated
              </p>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()}>
                  <Upload className="w-3.5 h-3.5 mr-1.5" /> New Invoice
                </Button>
                <Button size="sm" onClick={handleSaveAll} disabled={saving || acceptedCount === 0} className="gap-2">
                  {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                  Update {acceptedCount} Price{acceptedCount !== 1 ? 's' : ''}
                </Button>
              </div>
            </div>
            <input ref={fileInputRef} type="file" accept="image/*,application/pdf" className="hidden" onChange={e => handleFile(e.target.files?.[0])} />
          </div>
        )}

        {imageUrl && !scanning && !uploading && matched.length === 0 && (
          <div className="text-center py-10 space-y-3 text-muted-foreground">
            <AlertCircle className="w-10 h-10 mx-auto opacity-30" />
            <p className="font-medium">No items extracted</p>
            <p className="text-sm">The AI couldn't find any ingredient prices in this image. Try a clearer photo.</p>
            <Button variant="outline" onClick={() => { setImageUrl(null); setLineItems(null); }}>Try Again</Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}