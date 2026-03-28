import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Bot } from 'lucide-react';
import { GoogleGenAI } from '@google/genai';
import { GlassCard, NeonButton } from './UI';
import { cn } from '../lib/utils';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export const Chatbot: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{ role: 'user' | 'bot', text: string }[]>([
    { role: 'bot', text: 'Hello! How can I help you with your health today?' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setIsLoading(true);

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: userMessage,
        config: {
          systemInstruction: "You are a helpful, empathetic, and knowledgeable health assistant. You can provide general information about health, wellness, nutrition, and fitness. If a user asks for a solution to a health issue, provide helpful, general suggestions based on standard health practices. **CRITICAL:** Always include a clear disclaimer that you are an AI assistant, not a doctor, and that the user must consult a professional for medical advice, diagnosis, or treatment, especially for serious or persistent symptoms."
        }
      });
      
      setMessages(prev => [...prev, { role: 'bot', text: response.text || 'Sorry, I could not generate a response.' }]);
    } catch (error) {
      console.error('Chatbot error:', error);
      setMessages(prev => [...prev, { role: 'bot', text: 'Sorry, I encountered an error. Please try again later.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed bottom-24 right-6 z-50">
      {isOpen ? (
        <GlassCard className="w-80 h-96 flex flex-col shadow-2xl border-accent/20">
          <div className="p-4 border-b border-white/10 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <Bot className="text-accent" />
              <h3 className="font-bold">Health Assistant</h3>
            </div>
            <button onClick={() => setIsOpen(false)} className="text-white/40 hover:text-white">
              <X size={20} />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((msg, i) => (
              <div key={i} className={cn("p-3 rounded-2xl text-sm", msg.role === 'user' ? "bg-accent/20 ml-auto max-w-[80%]" : "bg-white/5 mr-auto max-w-[80%]")}>
                {msg.text}
              </div>
            ))}
            {isLoading && <div className="text-white/40 text-sm">Assistant is thinking...</div>}
            <div ref={chatEndRef} />
          </div>
          <div className="p-4 border-t border-white/10 flex gap-2">
            <input 
              className="flex-1 bg-white/5 border border-white/10 rounded-xl p-2 text-sm focus:outline-none focus:border-accent"
              placeholder="Ask a question..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            />
            <NeonButton onClick={handleSend} className="p-2">
              <Send size={18} />
            </NeonButton>
          </div>
        </GlassCard>
      ) : (
        <button 
          onClick={() => setIsOpen(true)}
          className="w-14 h-14 rounded-full bg-accent text-black flex items-center justify-center shadow-lg hover:scale-110 transition-transform"
        >
          <MessageCircle size={28} />
        </button>
      )}
    </div>
  );
};
