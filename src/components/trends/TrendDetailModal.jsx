import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { base44 } from '@/api/base44Client';
import { Loader2 } from 'lucide-react';

export default function TrendDetailModal({ open, onOpenChange, topic }) {
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open && topic) {
      fetchTrendDetails();
    }
  }, [open, topic]);

  const fetchTrendDetails = async () => {
    setLoading(true);
    try {
      const response = await base44.integrations.Core.InvokeLLM({
        prompt: `Provide a detailed, professional analysis of the food/culinary trend: "${topic}". 
        
Include:
1. What is this trend?
2. Why is it gaining/declining popularity?
3. How does it affect restaurant menus and food costs?
4. Key statistics or market data (if known)
5. Recommendation for chefs/restaurants

Keep it concise but informative (2-3 paragraphs).`,
        add_context_from_internet: true,
      });
      setDetails(response);
    } catch (error) {
      setDetails('Unable to fetch details. Please try again.');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl">{topic}</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin text-primary" />
            </div>
          ) : (
            <div className="prose prose-sm dark:prose-invert max-w-none">
              <p className="text-foreground leading-relaxed whitespace-pre-wrap">{details}</p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}