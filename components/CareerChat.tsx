
import React, { useState, useRef, useEffect } from 'react';
import { createGroundedChat } from '../services/geminiService';
import { ChatMessage } from '../types';
import { PaperAirplaneIcon } from '@heroicons/react/24/solid';

const CareerChat: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: '1', role: 'model', text: "Hello! I'm your Career Assistant. I can look up job market trends, find companies near you, and answer career questions with real-time data." }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  
  // Keep chat session ref to persist history
  const chatSession = useRef<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Initialize chat
    chatSession.current = createGroundedChat("You are a helpful career assistant.");
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;
    
    const userMsg: ChatMessage = { id: Date.now().toString(), role: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      // Correctly using sendMessage with named parameter
      const response = await chatSession.current.sendMessage({ message: userMsg.text });
      
      // Directly access properties on response object
      const groundingMetadata = response.candidates?.[0]?.groundingMetadata;
      const responseText = response.text; // Use .text property getter

      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: responseText,
        groundingMetadata
      }]);

    } catch (e) {
      setMessages(prev => [...prev, { id: Date.now().toString(), role: 'model', text: "Sorry, I encountered an error.", isError: true }]);
    } finally {
      setLoading(false);
    }
  };

  const renderGrounding = (metadata: any) => {
    if (!metadata) return null;
    const chunks = metadata.groundingChunks;
    if (!chunks || chunks.length === 0) return null;

    return (
      <div className="mt-2 pt-2 border-t border-slate-200 text-xs">
        <p className="font-semibold text-slate-500 mb-1">Sources:</p>
        <div className="flex flex-wrap gap-2">
          {chunks.map((chunk: any, i: number) => {
            if (chunk.web?.uri) {
              return (
                <a key={i} href={chunk.web.uri} target="_blank" rel="noopener noreferrer" className="px-2 py-1 bg-blue-50 text-blue-600 rounded hover:bg-blue-100 truncate max-w-[200px]">
                  {chunk.web.title || "Web Source"}
                </a>
              );
            }
            if (chunk.maps?.uri) {
               return (
                <a key={i} href={chunk.maps.uri} target="_blank" rel="noopener noreferrer" className="px-2 py-1 bg-green-50 text-green-600 rounded hover:bg-green-100 flex items-center gap-1">
                  📍 {chunk.maps.title || "Map Location"}
                </a>
              );
            }
            return null;
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] bg-white rounded-xl shadow-sm border overflow-hidden">
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] rounded-2xl p-4 ${
              msg.role === 'user' 
                ? 'bg-indigo-600 text-white rounded-br-none' 
                : 'bg-slate-100 text-slate-800 rounded-bl-none'
            }`}>
              <div className="whitespace-pre-wrap">{msg.text}</div>
              {msg.role === 'model' && renderGrounding(msg.groundingMetadata)}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
             <div className="bg-slate-100 rounded-2xl p-4 animate-pulse text-slate-400">Thinking...</div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>
      <div className="p-4 bg-slate-50 border-t">
        <div className="flex gap-2">
          <input 
            type="text" 
            className="flex-1 border border-slate-300 rounded-full px-4 py-2 focus:outline-none focus:border-indigo-500"
            placeholder="Ask about salary trends, jobs nearby..."
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSend()}
          />
          <button 
            onClick={handleSend}
            disabled={loading || !input.trim()}
            className="bg-indigo-600 text-white p-2 rounded-full hover:bg-indigo-700 disabled:opacity-50"
          >
            <PaperAirplaneIcon className="w-6 h-6" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default CareerChat;
