import React, { useState, useRef, useEffect } from 'react';
import { CircuitComponent, Wire } from '../../types/circuit';
import { Bot, Send, X, Sparkles, Loader2, User, Lightbulb, Copy, Check } from 'lucide-react';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

interface AIChatDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  components: CircuitComponent[];
  wires: Wire[];
  code: string;
}

export const AIChatDrawer: React.FC<AIChatDrawerProps> = ({
  isOpen,
  onClose,
  components,
  wires,
  code,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'm1',
      role: 'assistant',
      content:
        "Hello! I'm your AI Circuit Copilot. I can help you debug wiring connections, calculate resistor values, recommend sensors, and optimize Arduino/ESP32 C++ firmware. What are you building today?",
      timestamp: Date.now(),
    },
  ]);
  const [inputVal, setInputVal] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  if (!isOpen) return null;

  const handleSend = async (textToSend?: string) => {
    const text = textToSend || inputVal;
    if (!text.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputVal('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/circuit/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          context: {
            componentCount: components.length,
            wireCount: wires.length,
            componentList: components.map((c) => `${c.label || c.type} (id: ${c.id})`).join(', '),
            codeSnippet: code.slice(0, 1500),
          },
        }),
      });

      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error || 'Failed to receive AI response');
      }

      const botMsg: ChatMessage = {
        id: `b_${Date.now()}`,
        role: 'assistant',
        content: data.reply,
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch (err: any) {
      const errorMsg: ChatMessage = {
        id: `err_${Date.now()}`,
        role: 'assistant',
        content: `Error: ${err.message || 'Unable to communicate with AI model. Please verify your connection.'}`,
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const suggestedQuestions = [
    'How do I calculate the current-limiting resistor for my LED?',
    'What are the correct I2C pins for Arduino Uno and ESP32?',
    'Why do I need a flyback diode on inductive relay coils?',
    'How to read analog voltage with map() in Arduino?',
  ];

  return (
    <div className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md bg-[#161616] border-l border-gray-800 shadow-2xl flex-col animate-in slide-in-from-right duration-200">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 bg-[#1e1e1e] border-b border-gray-800">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded bg-blue-600/10 text-blue-400 border border-blue-500/20">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-gray-100 flex items-center gap-2">
              Circuit Copilot AI
              <span className="text-[10px] px-2 py-0.5 rounded bg-green-500/20 text-green-400 font-semibold border border-green-500/30">
                Online
              </span>
            </h3>
            <p className="text-xs text-gray-400">Context aware of current canvas & firmware</p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 rounded text-gray-400 hover:text-gray-200 hover:bg-[#222] transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 text-xs bg-[#0F0F0F]">
        {messages.map((m) => {
          const isUser = m.role === 'user';
          return (
            <div
              key={m.id}
              className={`flex gap-2.5 ${isUser ? 'justify-end' : 'justify-start'}`}
            >
              {!isUser && (
                <div className="w-6 h-6 rounded-full bg-blue-500/20 border border-blue-500/30 flex items-center justify-center text-blue-400 shrink-0 mt-0.5">
                  <Sparkles className="w-3.5 h-3.5" />
                </div>
              )}

              <div
                className={`p-3.5 rounded-lg max-w-[85%] leading-relaxed ${
                  isUser
                    ? 'bg-blue-600 text-white rounded-br-none'
                    : 'bg-[#1e1e1e] text-gray-200 rounded-bl-none border border-gray-800'
                }`}
              >
                <div className="whitespace-pre-wrap">{m.content}</div>

                {!isUser && (
                  <div className="flex justify-end mt-2 pt-1 border-t border-gray-800">
                    <button
                      onClick={() => handleCopy(m.id, m.content)}
                      className="text-gray-400 hover:text-gray-200 flex items-center gap-1 text-[10px]"
                    >
                      {copiedId === m.id ? (
                        <>
                          <Check className="w-3 h-3 text-green-400" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>

              {isUser && (
                <div className="w-6 h-6 rounded-full bg-[#222] border border-gray-700 flex items-center justify-center text-gray-300 shrink-0 mt-0.5">
                  <User className="w-3.5 h-3.5" />
                </div>
              )}
            </div>
          );
        })}

        {isLoading && (
          <div className="flex items-center gap-2 text-gray-400 text-xs">
            <Loader2 className="w-4 h-4 animate-spin text-blue-400" />
            <span>AI Copilot is thinking...</span>
          </div>
        )}
      </div>

      {/* Suggested Questions */}
      {messages.length < 4 && !isLoading && (
        <div className="p-3 bg-[#161616] border-t border-gray-800 space-y-1.5">
          <div className="flex items-center gap-1 text-[11px] font-semibold text-gray-400">
            <Lightbulb className="w-3 h-3 text-amber-400" />
            <span className="text-[11px] uppercase tracking-wider">Suggested questions:</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {suggestedQuestions.map((q, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(q)}
                className="text-left px-2.5 py-1 rounded bg-[#1e1e1e] hover:bg-[#282828] text-gray-300 text-[11px] border border-gray-800 transition-colors"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input bar */}
      <div className="p-3 bg-[#161616] border-t border-gray-800">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            placeholder="Ask about circuits, pinouts, code..."
            className="flex-1 px-3 py-2 bg-[#0F0F0F] border border-gray-700 rounded text-xs text-gray-200 focus:outline-none focus:border-blue-500"
          />
          <button
            type="submit"
            disabled={!inputVal.trim() || isLoading}
            className="p-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white rounded transition-colors shadow-md"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
