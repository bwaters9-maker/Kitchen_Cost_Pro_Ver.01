import { useState, useEffect, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Send, Sparkles } from 'lucide-react';
import MessageBubble from '@/components/agents/MessageBubble';

export default function HostessChat() {
  const [conversation, setConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    async function init() {
      const conv = await base44.agents.createConversation({
        agent_name: 'hostess',
        metadata: { name: 'Hostess Chat' },
      });
      setConversation(conv);
      setMessages(conv.messages || []);
    }
    init();
  }, []);

  useEffect(() => {
    if (!conversation?.id) return;
    const unsub = base44.agents.subscribeToConversation(conversation.id, (data) => {
      setMessages(data.messages || []);
    });
    return unsub;
  }, [conversation?.id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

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

  const VIVIENNE_IMAGE = "https://media.base44.com/images/public/69f93d21a89dece4e31e336c/36df60967_image.png";

  return (
    <div className="flex gap-6 h-[calc(100vh-6rem)] max-w-5xl mx-auto">

      {/* Vivienne Avatar Panel */}
      <div className="hidden lg:flex flex-col items-center w-56 shrink-0">
        <div className="bg-gradient-to-b from-amber-50 to-white border border-border rounded-2xl p-4 flex flex-col items-center gap-3 sticky top-0">
          <img
            src={VIVIENNE_IMAGE}
            alt="Vivienne"
            className="w-44 h-44 object-cover object-top rounded-xl"
          />
          <div className="text-center">
            <p className="font-bold font-display text-base">Vivienne</p>
            <p className="text-xs text-muted-foreground">FOH Director · Premier Hospitality</p>
          </div>
          <span className="flex items-center gap-1.5 text-xs text-green-600 font-medium bg-green-50 px-3 py-1 rounded-full border border-green-200">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
            On the floor
          </span>
          <div className="w-full border-t border-border pt-3 space-y-1.5 text-xs text-muted-foreground">
            <div className="flex items-center gap-1.5">🏆 <span>A-Team Standard</span></div>
            <div className="flex items-center gap-1.5">✨ <span>Enlightened Hospitality</span></div>
            <div className="flex items-center gap-1.5">🍷 <span>Guest Experience Expert</span></div>
            <div className="flex items-center gap-1.5">📋 <span>Strategic FOH Leader</span></div>
          </div>
        </div>
      </div>

      {/* Chat Panel */}
      <div className="flex flex-col flex-1 min-w-0">
        {/* Header */}
        <div className="flex items-center gap-4 pb-5 border-b border-border mb-4">
          <img
            src={VIVIENNE_IMAGE}
            alt="Vivienne"
            className="w-12 h-12 rounded-full object-cover object-top lg:hidden"
          />
          <div className="w-12 h-12 rounded-full bg-amber-50 flex items-center justify-center text-2xl shadow-sm lg:flex hidden">
            🍷
          </div>
          <div>
            <h1 className="text-2xl font-bold font-display">Vivienne</h1>
            <p className="text-sm text-muted-foreground">FOH Director · Premier Hospitality Guide</p>
          </div>
          <span className="ml-auto hidden lg:flex items-center gap-1.5 text-xs text-green-600 font-medium bg-green-50 px-3 py-1 rounded-full border border-green-200">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
            On the floor
          </span>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto space-y-4 pr-1">
          {messages.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <p className="font-medium text-base">Welcome. The goal is to ensure every guest feels like the center of the universe.</p>
              <p className="text-sm mt-1 italic">— Vivienne, FOH Director</p>
              <p className="text-xs mt-2 text-muted-foreground italic">If you need anything else, don't hesitate to ask.</p>
              <div className="flex flex-wrap justify-center gap-2 mt-6">
                {[
                  'How do I handle a VIP guest tonight?',
                  'Build me a daily station plan',
                  'Tips for a special occasion surprise',
                  'How do I recover a bad guest experience?',
                ].map((q) => (
                  <button
                    key={q}
                    onClick={() => setInput(q)}
                    className="text-xs px-3 py-1.5 rounded-full border border-border hover:border-primary hover:text-primary transition-colors"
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
        <div className="pt-4 border-t border-border mt-4">
          <div className="flex gap-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask Vivienne anything…"
              disabled={isSending || !conversation}
              className="flex-1"
            />
            <Button onClick={handleSend} disabled={isSending || !input.trim() || !conversation} size="icon">
              <Send className="w-4 h-4" />
            </Button>
          </div>
          <p className="text-[10px] text-muted-foreground text-center mt-2">AI-powered · Responses may not always be perfect</p>
        </div>
      </div>
    </div>
  );
}