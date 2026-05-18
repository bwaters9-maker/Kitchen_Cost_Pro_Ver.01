import { useState, useEffect, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Bot, Send, X, Minimize2, Maximize2 } from 'lucide-react';
import MessageBubble from '@/components/agents/MessageBubble';

export default function CateringPlannerChat() {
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
      agent_name: 'cateringPlanner',
      metadata: { name: 'Catering Menu Planning Session' },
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
      {/* Floating trigger button */}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2 bg-primary text-primary-foreground px-4 py-3 rounded-full shadow-lg hover:bg-primary/90 transition-all hover:scale-105"
        >
          <Bot className="w-5 h-5" />
          <span className="text-sm font-semibold">Menu Planner AI</span>
        </button>
      )}

      {/* Chat panel */}
      {open && (
        <div
          className={`fixed bottom-6 right-6 z-50 bg-card border border-border rounded-2xl shadow-xl flex flex-col transition-all duration-200 ${
            minimized ? 'w-72 h-14' : 'w-96 h-[580px]'
          }`}
        >
          {/* Header */}
          <div className="flex items-center gap-3 px-4 py-3 border-b border-border bg-primary text-primary-foreground rounded-t-2xl">
            <Bot className="w-5 h-5 shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm truncate">Catering Menu Planner</p>
              {!minimized && <p className="text-xs text-primary-foreground/70">AI-powered recipe selection</p>}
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
              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {messages.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    <Bot className="w-10 h-10 mx-auto mb-3 opacity-30" />
                    <p className="text-sm font-medium">Ready to plan your catering menu!</p>
                    <p className="text-xs mt-1">Tell me about your event and I'll recommend the perfect recipes.</p>
                    <div className="flex flex-col gap-1.5 mt-4">
                      {[
                        'Wedding for 120 guests, plated dinner',
                        'Corporate cocktail party, 50 people',
                        'Birthday buffet, 30 guests, no gluten',
                      ].map(q => (
                        <button
                          key={q}
                          onClick={() => setInput(q)}
                          className="text-xs px-3 py-1.5 rounded-lg border border-border hover:border-primary hover:text-primary transition-colors text-left"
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

              {/* Input */}
              <div className="p-3 border-t border-border">
                <div className="flex gap-2">
                  <Input
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Describe your event…"
                    disabled={isSending || !conversation}
                    className="flex-1 text-sm"
                  />
                  <Button
                    onClick={handleSend}
                    disabled={isSending || !input.trim() || !conversation}
                    size="icon"
                    className="shrink-0"
                  >
                    <Send className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
}