
import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage } from '../types';
import { aiHelper } from '../lib/aiHelper';
import { useLanguage } from '../lib/LanguageContext';

const Chat: React.FC = () => {
  const { language } = useLanguage();
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'model', content: language === 'tr' ? "Merhaba! Ben öğretmeninim. Sorularını sorabilirsin." : "Hello! I am your teacher. Ask me anything.", ts: Date.now() }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg: ChatMessage = { role: 'user', content: input, ts: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      // Backend yerine Client-Side AI çağrısı
      const reply = await aiHelper.chat(userMsg.content, messages, "", language);
      
      setMessages(prev => [...prev, { role: 'model', content: reply, ts: Date.now() }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'model', content: "Bağlantı hatası.", ts: Date.now() }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-[calc(100vh-120px)] flex flex-col bg-[var(--bg-card)] rounded-[var(--card-radius)] border border-[var(--glass-border)]">
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] rounded-2xl p-4 ${msg.role === 'user' ? 'bg-[var(--primary-indigo)] text-white' : 'bg-[var(--glass)] border border-[var(--glass-border)] text-[var(--text-paragraph)]'}`}>
              <p className="whitespace-pre-wrap">{msg.content}</p>
            </div>
          </div>
        ))}
        {loading && <div className="p-4 text-gray-500 italic">Düşünüyor...</div>}
        <div ref={bottomRef} />
      </div>
      <div className="p-4 border-t border-[var(--glass-border)] bg-[var(--bg-card)]">
        <form onSubmit={handleSend} className="relative">
          <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Bir soru sor..." className="w-full bg-[var(--bg-main)] border border-[var(--glass-border)] rounded-xl py-4 pl-4 pr-16 text-[var(--text-title)] outline-none" />
          <button type="submit" disabled={loading} className="absolute right-2 top-2 bottom-2 w-12 rounded-lg bg-[var(--primary-indigo)] text-white"><i className="fas fa-paper-plane"></i></button>
        </form>
      </div>
    </div>
  );
};

export default Chat;
