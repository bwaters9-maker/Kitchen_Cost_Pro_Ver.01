import { useState, useEffect, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { TrendingUp, Send, X, Minimize2, Maximize2 } from 'lucide-react';
import MessageBubble from '@/components/agents/MessageBubble';

const STARTERS = [
  'What ingredients are trending in fine dining right now?',
  'What spring/summer produce should I be sourcing?',
  'Suggest protein alternatives that are gaining popularity',
  'What specialty pantry items are chefs excited about?',
];

export default function IngredientAdvisorChat() {
  const [open, setOpen] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [conversation, setConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    if (!open || conversation) return;
    base44.agents.createConversation({
      agent_name: 'ingredientAdvisor',
      metadata: { name: 'Ingredient Market Analysis' },
    }).then(conv => {
      setConversation(conv);
      setMessages(conv.messages || []);
    });
  }, [open]);

  useEffect(() => {
    if (!conversation?.id) return;
    const unsub = base44.agents.subscribeToConversation(conversation.id, (data) => {
      setMessages(data.messages || []);
    });
    return unsub;
  }, [conversation?.id]);

  useEffect(() => {
    if (open && !minimized) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open, minimized]);

  const handleSend = async () => {
    if (!input.trim() || !conversation || isSending) return;
    const text = input.trim();
    setInput('');
    setIsSending(true);
    await base44.agents.addMessage(conversation, { role: 'user', content: text });
    setIsSending(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <>
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2 bg-accent text-accent-foreground px-4 py-3 rounded-full shadow-lg hover:bg-accent/90 transition-all hover:scale-105"
        >
          <TrendingUp className="w-5 h-5" />
          <span className="text-sm font-semibold">Market Advisor AI</span>
        </button>
      )}

      {open && (
        <div
          className={`fixed bottom-6 right-6 z-50 bg-card border border-border rounded-2xl shadow-xl flex flex-col transition-all duration-200 ${
            minimized ? 'w-72 h-14' : 'w-96 h-[580px]'
          }`}
        >
          {/* Header */}
          <div className="flex items-center gap-3 px-4 py-3 border-b border-border bg-accent text-accent-foreground rounded-t-2xl">
            <TrendingUp className="w-5 h-5 shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm truncate">Market Ingredient Advisor</p>
              {!minimized && <p className="text-xs text-accent-foreground/80">Live market trends & suggestions</p>}
            </div>
            <button onClick={() => setMinimized(m => !m)} className="hover:opacity-70 transition-opacity">
              {minimized ? <Maximize2 className="w-4 h-4" /> : <Minimize2 className="w-4 h-4" />}
            </button>
            <button onClick={() => setOpen(false)} className="hover:opacity-70 transition-opacity">
              <X className="w-4 h-4" />
            </button>
          </div>

          {!minimized && (
            <>
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {messages.length === 0 && (
                  <div className="text-center py-6 text-muted-foreground">
                    <TrendingUp className="w-10 h-10 mx-auto mb-3 opacity-30" />
                    <p className="text-sm font-medium">Ingredient Market Advisor</p>
                    <p className="text-xs mt-1 mb-4">Ask me what's trending, seasonal, or worth sourcing right now.</p>
                    <div className="flex flex-col gap-1.5">
                      {STARTERS.map(q => (
                        <button
                          key={q}
                          onClick={() => setInput(q)}
                          className="text-xs px-3 py-1.5 rounded-lg border border-border hover:border-accent hover:text-accent transition-colors text-left"
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                {messages.map((msg, i) => (
                  <MessageBubble key={i} message={msg} />
                ))}
                <div ref={bottomRef} />
              </div>

              <div className="p-3 border-t border-border">
                <div className="flex gap-2">
                  <Input
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Ask about market trends…"
                    disabled={isSending || !conversation}
                    className="flex-1 text-sm"
                  />
                  <Button
                    onClick={handleSend}
                    disabled={isSending || !input.trim() || !conversation}
                    size="icon"
                    className="shrink-0 bg-accent hover:bg-accent/90"
                  >
                    <Send className="w-4 h-4" />
                  </Button>
                </div>
                <p className="text-[10px] text-muted-foreground text-center mt-1.5">Searches live market data · Results may vary</p>
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
}