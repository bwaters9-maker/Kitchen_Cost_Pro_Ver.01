import { useState, useEffect, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Loader2, Send, Plus, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';
import MessageBubble from '@/components/agents/MessageBubble';

const AGENT_NAME = 'dishOptimizer';

export default function TestKitchenPanel({ section, title, description, placeholder, welcomeMessage }) {
  const [conversation, setConversation] = useState(null);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    startConversation();
  }, [section]);

  const startConversation = async () => {
    setLoading(true);
    setConversation(null);
    try {
      const conv = await base44.agents.createConversation({
        agent_name: AGENT_NAME,
        metadata: { name: title, description, section }
      });

      // Send welcome message immediately
      const updated = await base44.agents.addMessage(conv, {
        role: 'assistant',
        content: welcomeMessage
      });

      setConversation(updated);
    } catch (error) {
      console.error('Failed to start conversation:', error);
      toast.error('Failed to start session');
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!message.trim() || !conversation) return;
    setSending(true);
    try {
      const updated = await base44.agents.addMessage(conversation, {
        role: 'user',
        content: message.trim()
      });
      setConversation(updated);
      setMessage('');
      setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
    } catch (error) {
      toast.error('Failed to send message');
    } finally {
      setSending(false);
    }
  };

  useEffect(() => {
    if (!conversation) return;
    const unsubscribe = base44.agents.subscribeToConversation(conversation.id, (updated) => {
      setConversation(updated);
      setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
    });
    return unsubscribe;
  }, [conversation?.id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 bg-card border border-border rounded-xl">
        <div className="text-center space-y-2">
          <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto" />
          <p className="text-sm text-muted-foreground">Starting session...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-260px)] bg-card border border-border rounded-xl overflow-hidden">
      {/* Panel Header */}
      <div className="px-5 py-4 border-b border-border flex items-center justify-between bg-secondary/30">
        <p className="text-sm text-muted-foreground">{description}</p>
        <Button variant="ghost" size="sm" onClick={startConversation} className="gap-1.5 text-xs text-muted-foreground hover:text-foreground shrink-0 ml-4">
          <RotateCcw className="w-3 h-3" />
          New Session
        </Button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4">
        {(conversation?.messages || []).map((msg, idx) => (
          <MessageBubble key={idx} message={msg} />
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={sendMessage} className="flex gap-2 p-4 border-t border-border bg-background">
        <Input
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={placeholder}
          disabled={sending}
          className="flex-1"
        />
        <Button type="submit" disabled={!message.trim() || sending} size="icon">
          {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
        </Button>
      </form>
    </div>
  );
}