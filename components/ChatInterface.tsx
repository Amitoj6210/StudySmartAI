
import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage } from '../types';

interface ChatInterfaceProps {
  chat: any;
}

export const ChatInterface: React.FC<ChatInterfaceProps> = ({ chat }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg: ChatMessage = { role: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const response = await chat.sendMessage({ message: input });
      const modelMsg: ChatMessage = { role: 'model', text: response.text || "SYSTEM ERROR: FAILED TO RETRIEVE RESPONSE." };
      setMessages(prev => [...prev, modelMsg]);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-950 border-2 border-indigo-500/30 rounded-3xl overflow-hidden shadow-[0_0_50px_-12px_rgba(79,70,229,0.3)]">
      <div className="p-4 bg-slate-900 border-b border-indigo-500/20 flex items-center justify-between">
        <h3 className="font-black text-white text-xs uppercase tracking-[0.2em] flex items-center gap-2">
          <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
          Study Commander
        </h3>
        <div className="flex gap-1">
          <div className="w-2 h-2 rounded-full bg-slate-700"></div>
          <div className="w-2 h-2 rounded-full bg-slate-700"></div>
        </div>
      </div>
      
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-hide">
        {messages.length === 0 && (
          <div className="text-center py-10">
            <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest opacity-60">Ready for Command</p>
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[90%] p-4 rounded-2xl text-sm leading-relaxed transition-all duration-200 ${
              m.role === 'user' 
                ? 'bg-indigo-600 text-white font-bold rounded-tr-none shadow-lg shadow-indigo-500/20' 
                : 'bg-slate-900 border border-indigo-500/30 text-indigo-50 font-medium rounded-tl-none shadow-xl'
            }`}>
              {m.text}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-slate-900 border border-indigo-500/30 p-4 rounded-2xl rounded-tl-none shadow-sm flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-ping"></span>
              <span className="text-[10px] font-black text-indigo-400 uppercase tracking-tighter">Processing...</span>
            </div>
          </div>
        )}
      </div>

      <form onSubmit={sendMessage} className="p-4 bg-slate-900 border-t border-indigo-500/20 flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="ENTER COMMAND..."
          className="flex-1 bg-slate-950 border border-indigo-500/20 rounded-xl px-4 py-3 text-xs font-black text-indigo-400 placeholder:text-slate-700 focus:outline-none focus:border-indigo-500/50 transition-all uppercase tracking-wider"
        />
        <button 
          type="submit"
          className="bg-indigo-600 text-white w-12 h-12 rounded-xl flex items-center justify-center hover:bg-indigo-500 hover:scale-105 active:scale-95 transition-all shadow-lg shadow-indigo-600/20"
        >
          <i className="fas fa-bolt"></i>
        </button>
      </form>
    </div>
  );
};
