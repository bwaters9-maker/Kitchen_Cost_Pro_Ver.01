import { useState, useRef, forwardRef } from 'react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Printer, FileDown, Loader2 } from 'lucide-react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { toast } from 'sonner';

const PrintContent = forwardRef(({ recipe, showCosts, chef }, ref) => {
  const totalTime = (recipe.prep_time_minutes || 0) + (recipe.cook_time_minutes || 0);

  return (
    <div
      ref={ref}
      style={{
        fontFamily: 'Georgia, serif',
        color: '#1a1a1a',
        background: '#fff',
        padding: '48px',
        maxWidth: '800px',
        margin: '0 auto',
        boxSizing: 'border-box',
      }}
    >
      {/* Header */}
      <div style={{ borderBottom: '3px solid #c8894a', paddingBottom: '20px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div style={{ fontSize: '11px', fontFamily: 'sans-serif', letterSpacing: '3px', textTransform: 'uppercase', color: '#c8894a', marginBottom: '6px' }}>
              Kitchen Cost Pro
            </div>
            <h1 style={{ fontSize: '32px', fontWeight: '700', margin: '0 0 6px 0', lineHeight: 1.2 }}>
              {recipe.name}
            </h1>
            <div style={{ fontSize: '13px', fontFamily: 'sans-serif', color: '#666', display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
              {recipe.category && <span style={{ textTransform: 'capitalize' }}>📂 {recipe.category.replace(/_/g, ' ')}</span>}
              {recipe.station && <span>🍳 Station: {recipe.station}</span>}
              {totalTime > 0 && <span>⏱ {totalTime} min total</span>}
              {recipe.yield_quantity && <span>🍽 Yield: {recipe.yield_quantity} {recipe.yield_unit || 'portions'}</span>}
            </div>
          </div>
          {/* Bacchus Wine Bar logo */}
          <div style={{
            textAlign: 'center', flexShrink: 0,
            borderLeft: '1px solid #e0c9a8', paddingLeft: '20px', marginLeft: '8px',
          }}>
            <div style={{ fontSize: '22px', fontFamily: 'Georgia, serif', fontWeight: '700', letterSpacing: '4px', textTransform: 'uppercase', color: '#3b1f0e', lineHeight: 1 }}>
              Bacchus
            </div>
            <div style={{ fontSize: '9px', fontFamily: 'Georgia, serif', letterSpacing: '5px', textTransform: 'uppercase', color: '#7a4f2e', marginTop: '3px' }}>
              Wine Bar
            </div>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px' }}>
        {/* Left: Ingredients */}
        <div>
          <h2 style={{ fontSize: '14px', fontFamily: 'sans-serif', fontWeight: '700', letterSpacing: '2px', textTransform: 'uppercase', color: '#c8894a', marginBottom: '12px', marginTop: 0 }}>
            Ingredients
          </h2>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', fontFamily: 'sans-serif' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #ddd' }}>
                <th style={{ textAlign: 'left', paddingBottom: '6px', color: '#888', fontWeight: '600', fontSize: '11px' }}>INGREDIENT</th>
                <th style={{ textAlign: 'right', paddingBottom: '6px', color: '#888', fontWeight: '600', fontSize: '11px' }}>QTY</th>
                {showCosts && <th style={{ textAlign: 'right', paddingBottom: '6px', color: '#888', fontWeight: '600', fontSize: '11px' }}>COST</th>}
              </tr>
            </thead>
            <tbody>
              {(recipe.ingredients || []).map((line, i) => (
                <tr key={i} style={{ borderBottom: '1px solid #f0f0f0' }}>
                  <td style={{ padding: '7px 0', color: '#1a1a1a' }}>{line.ingredient_name}</td>
                  <td style={{ padding: '7px 0', textAlign: 'right', color: '#555' }}>{line.quantity} {line.unit}</td>
                  {showCosts && <td style={{ padding: '7px 0', textAlign: 'right', color: '#555' }}>${(line.line_cost || 0).toFixed(2)}</td>}
                </tr>
              ))}
            </tbody>
          </table>

          {/* Cost summary */}
          {showCosts && (
            <div style={{ marginTop: '16px', paddingTop: '12px', borderTop: '2px solid #c8894a', fontFamily: 'sans-serif', fontSize: '13px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                <span style={{ color: '#555' }}>Total Recipe Cost</span>
                <strong>${(recipe.total_cost || 0).toFixed(2)}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                <span style={{ color: '#555' }}>Cost per Portion</span>
                <strong>${(recipe.cost_per_portion || 0).toFixed(2)}</strong>
              </div>
              {recipe.menu_price > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                  <span style={{ color: '#555' }}>Menu Price</span>
                  <strong>${recipe.menu_price.toFixed(2)}</strong>
                </div>
              )}
              {recipe.food_cost_percent > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#555' }}>Food Cost %</span>
                  <strong style={{ color: recipe.food_cost_percent <= 30 ? '#16a34a' : recipe.food_cost_percent <= 35 ? '#ca8a04' : '#dc2626' }}>
                    {recipe.food_cost_percent}%
                  </strong>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right: Instructions */}
        <div>
          <h2 style={{ fontSize: '14px', fontFamily: 'sans-serif', fontWeight: '700', letterSpacing: '2px', textTransform: 'uppercase', color: '#c8894a', marginBottom: '12px', marginTop: 0 }}>
            Instructions
          </h2>
          <ol style={{ margin: 0, padding: 0, listStyle: 'none', fontFamily: 'sans-serif', fontSize: '13px' }}>
            {(recipe.steps || []).map((step, i) => (
              <li key={i} style={{ display: 'flex', gap: '12px', marginBottom: '14px', alignItems: 'flex-start' }}>
                <span style={{
                  minWidth: '24px', height: '24px', borderRadius: '50%',
                  background: '#c8894a', color: '#fff',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '11px', fontWeight: '700', flexShrink: 0,
                }}>
                  {i + 1}
                </span>
                <span style={{ color: '#333', lineHeight: 1.6 }}>{step.instruction}</span>
              </li>
            ))}
          </ol>

          {recipe.notes && (
            <div style={{ marginTop: '20px', padding: '14px', background: '#fff8f2', borderLeft: '3px solid #c8894a', borderRadius: '4px' }}>
              <div style={{ fontSize: '11px', fontFamily: 'sans-serif', fontWeight: '700', letterSpacing: '2px', textTransform: 'uppercase', color: '#c8894a', marginBottom: '6px' }}>
                Chef's Notes
              </div>
              <p style={{ margin: 0, fontSize: '13px', fontFamily: 'sans-serif', color: '#444', lineHeight: 1.6 }}>
                {recipe.notes}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Chef signature section (if available) */}
      {chef && (
        <div style={{ marginTop: '32px', paddingTop: '24px', borderTop: '2px solid #c8894a' }}>
          <div style={{ fontFamily: 'sans-serif', fontSize: '13px' }}>
            <p style={{ margin: 0, fontWeight: '700', color: '#1a1a1a' }}>{chef.full_name}</p>
            {chef.title && <p style={{ margin: '2px 0 0 0', color: '#666', fontSize: '12px' }}>{chef.title}</p>}
          </div>
        </div>
      )}

      {/* Footer */}
      <div style={{ marginTop: '32px', paddingTop: '12px', borderTop: '1px solid #eee', display: 'flex', justifyContent: 'space-between', fontFamily: 'sans-serif', fontSize: '11px', color: '#aaa' }}>
        <span>Bacchus Wine Bar — Recipe Card</span>
        <span>{new Date().toLocaleDateString()}</span>
      </div>
    </div>
  );
});

export default function RecipePrintCard({ recipe, isShared = false, chef = null }) {
  const [open, setOpen] = useState(false);
  const [showCosts, setShowCosts] = useState(isShared); // Always show costs on shared view
  const [downloading, setDownloading] = useState(false);
  const printRef = useRef(null);

  const handleDownloadPDF = async () => {
    const content = printRef.current;
    if (!content) return;
    setDownloading(true);
    try {
      const canvas = await html2canvas(content, { scale: 2, useCORS: true, backgroundColor: '#ffffff' });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'letter' });
      const pageW = pdf.internal.pageSize.getWidth();
      const pageH = pdf.internal.pageSize.getHeight();
      const margin = 12.7;
      const imgW = pageW - margin * 2;
      const imgH = (canvas.height * imgW) / canvas.width;
      let y = margin;
      let remaining = imgH;
      const contentH = pageH - margin * 2;
      let srcY = 0;
      while (remaining > 0) {
        const sliceH = Math.min(remaining, contentH);
        const sliceCanvas = document.createElement('canvas');
        sliceCanvas.width = canvas.width;
        sliceCanvas.height = (sliceH / imgH) * canvas.height;
        const ctx = sliceCanvas.getContext('2d');
        ctx.drawImage(canvas, 0, srcY * (canvas.height / imgH), canvas.width, sliceCanvas.height, 0, 0, canvas.width, sliceCanvas.height);
        pdf.addImage(sliceCanvas.toDataURL('image/png'), 'PNG', margin, y, imgW, sliceH);
        remaining -= sliceH;
        srcY += sliceH;
        if (remaining > 0) { pdf.addPage(); y = margin; }
      }
      const safeName = recipe.name.replace(/[^a-z0-9]/gi, '_').toLowerCase();
      const date = new Date().toISOString().split('T')[0];
      pdf.save(`${safeName}_${date}.pdf`);
      toast.success('PDF downloaded successfully');
    } catch {
      toast.error('Failed to generate PDF. Please try again.');
    } finally {
      setDownloading(false);
    }
  };

  const handlePrint = () => {
    const content = printRef.current;
    if (!content) return;

    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>${recipe.name} — Recipe Card</title>
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { background: #fff; }
            @page { margin: 0.5in; size: letter; }
            @media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
          </style>
        </head>
        <body>${content.innerHTML}</body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => { printWindow.print(); printWindow.close(); }, 300);
  };

  return (
    <>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        <Printer className="w-4 h-4 mr-2" /> Print / Export
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
         <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
           <DialogHeader>
             <div className="flex items-center justify-between pr-6">
               <DialogTitle>Recipe Card Preview</DialogTitle>
               <div className="flex items-center gap-4">
                 {!isShared && (
                   <div className="flex items-center gap-2">
                     <Switch id="show-costs" checked={showCosts} onCheckedChange={setShowCosts} />
                     <Label htmlFor="show-costs" className="text-sm cursor-pointer">Show Costs</Label>
                   </div>
                 )}
                <Button size="sm" variant="outline" onClick={handlePrint}>
                  <Printer className="w-4 h-4 mr-2" /> Print
                </Button>
                <Button
                  size="sm"
                  onClick={handleDownloadPDF}
                  disabled={downloading}
                  aria-label="Download recipe as PDF"
                >
                  {downloading
                    ? <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    : <FileDown className="w-4 h-4 mr-2" />}
                  {downloading ? 'Generating…' : 'Download PDF'}
                </Button>
              </div>
            </div>
          </DialogHeader>

          <div className="border border-border rounded-lg overflow-hidden bg-white mt-2 shadow-inner">
            <PrintContent ref={printRef} recipe={recipe} showCosts={showCosts} chef={chef} />
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}