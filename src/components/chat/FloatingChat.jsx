import { useState, useEffect, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Send, X } from 'lucide-react';
import MessageBubble from '@/components/agents/MessageBubble';

const AGENTS = {
  hostess: {
    key: 'hostess',
    name: 'Vivienne',
    subtitle: 'FOH Director',
    symbol: '🍷',
    bg: 'bg-rose-600',
    hoverBg: 'hover:bg-rose-700',
    ringColor: 'ring-rose-300',
    placeholder: 'Ask Vivienne about service, scheduling, guest experience…',
    status: 'At the host stand',
  },
  chef: {
    key: 'chef',
    name: 'Chef Marco',
    subtitle: 'Executive Chef',
    symbol: '🔪',
    bg: 'bg-amber-700',
    hoverBg: 'hover:bg-amber-800',
    ringColor: 'ring-amber-300',
    placeholder: 'Ask Chef Marco about food, kitchen ops, BOH scheduling…',
    status: 'In the kitchen',
  },
};

function ChatWindow({ agentKey, onClose }) {
  const agent = AGENTS[agentKey];
  const [conversation, setConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    let unsub;
    base44.agents.createConversation({
      agent_name: agent.key,
      metadata: { name: `${agent.name} Chat` },
    }).then((conv) => {
      setConversation(conv);
      setMessages(conv.messages || []);
      unsub = base44.agents.subscribeToConversation(conv.id, (data) => {
        setMessages(data.messages || []);
      });
    });
    return () => unsub?.();
  }, [agent.key]);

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

  return (
    <div className="w-80 bg-card border border-border rounded-2xl shadow-xl flex flex-col overflow-hidden" style={{ height: '460px' }}>
      {/* Header */}
      <div className={`flex items-center gap-3 px-4 py-3 ${agent.bg} text-white shrink-0`}>
        <span className="text-2xl">{agent.symbol}</span>
        <div className="flex-1">
          <p className="font-bold text-sm leading-none">{agent.name}</p>
          <p className="text-xs opacity-80 mt-0.5">{agent.status}</p>
        </div>
        <button onClick={onClose} className="opacity-70 hover:opacity-100 transition-opacity">
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-3 p-4">
        {messages.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            <div className="text-4xl mb-3">{agent.symbol}</div>
            <p className="font-medium text-sm">{agent.name} is ready</p>
            <p className="text-xs mt-1">{agent.subtitle}</p>
          </div>
        )}
        {messages.map((msg, i) => (
          <MessageBubble key={i} message={msg} />
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="p-3 border-t border-border shrink-0">
        <div className="flex gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={agent.placeholder}
            disabled={isSending || !conversation}
            className="flex-1 text-sm h-8"
          />
          <Button
            onClick={handleSend}
            disabled={isSending || !input.trim() || !conversation}
            size="icon"
            className={`h-8 w-8 shrink-0 ${agent.bg} ${agent.hoverBg} border-0`}
          >
            <Send className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>
    </div>
  );
}

function AgentButton({ agent, isOpen, onClick }) {
  return (
    <div className="flex flex-col items-center gap-1">
      {!isOpen && (
        <div className="bg-popover border border-border text-foreground text-xs font-medium px-2 py-1 rounded-lg shadow-md whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
          {agent.name}
        </div>
      )}
      <button
        onClick={onClick}
        title={agent.name}
        className={`group relative w-13 h-13 w-[52px] h-[52px] rounded-full ${agent.bg} ${agent.hoverBg} text-white shadow-lg hover:scale-110 transition-all flex items-center justify-center text-xl ${isOpen ? `ring-2 ${agent.ringColor} ring-offset-2` : ''}`}
      >
        <span className="leading-none">{agent.symbol}</span>
        <span className="absolute -top-8 left-1/2 -translate-x-1/2 bg-popover border border-border text-foreground text-xs font-medium px-2 py-0.5 rounded-md shadow-sm whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
          {agent.name}
        </span>
      </button>
    </div>
  );
}

export default function FloatingChat() {
  const [openAgent, setOpenAgent] = useState(null); // 'hostess' | 'chef' | null

  const handleToggle = (agentKey) => {
    setOpenAgent((prev) => (prev === agentKey ? null : agentKey));
  };

  return (
    <>
      {/* Chat windows */}
      {openAgent && (
        <div className="fixed bottom-24 right-6 z-50">
          <ChatWindow agentKey={openAgent} onClose={() => setOpenAgent(null)} />
        </div>
      )}

      {/* Two floating buttons stacked at bottom-right */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col items-center gap-3">
        <AgentButton
          agent={AGENTS.hostess}
          isOpen={openAgent === 'hostess'}
          onClick={() => handleToggle('hostess')}
        />
        <AgentButton
          agent={AGENTS.chef}
          isOpen={openAgent === 'chef'}
          onClick={() => handleToggle('chef')}
        />
      </div>
    </>
  );
}