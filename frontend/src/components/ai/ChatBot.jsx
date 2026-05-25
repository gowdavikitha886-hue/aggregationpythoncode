import React, { useState, useRef, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { setChatOpen } from '../../redux/slices/uiSlice';
import { aiAPI } from '../../utils/api';
import { FiMessageCircle, FiX, FiSend, FiUser, FiCpu } from 'react-icons/fi';

const quickReplies = ['What sizes do you have?', 'Return policy?', 'Track my order', 'Best sellers'];

export default function ChatBot() {
  const dispatch = useDispatch();
  const isOpen = useSelector((state) => state.ui.chatOpen);
  const [messages, setMessages] = useState([{ role: 'assistant', text: "Hi! I'm StyleCart AI. How can I help you today? 😊" }]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (text) => {
    const message = text || input;
    if (!message.trim() || loading) return;
    setMessages((prev) => [...prev, { role: 'user', text: message }]);
    setInput('');
    setLoading(true);
    try {
      const res = await aiAPI.chatbot(message);
      setMessages((prev) => [...prev, { role: 'assistant', text: res.data.reply }]);
    } catch {
      setMessages((prev) => [...prev, { role: 'assistant', text: "Sorry, I'm having trouble connecting. Please try again." }]);
    }
    setLoading(false);
  };

  return (
    <>
      <button onClick={() => dispatch(setChatOpen(true))} className="fixed bottom-6 right-6 z-40 w-14 h-14 bg-gradient-to-r from-primary-600 to-primary-500 text-white rounded-full shadow-xl hover:shadow-primary-500/40 hover:scale-105 transition-all duration-300 flex items-center justify-center">
        <FiMessageCircle size={24} />
      </button>
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/30 z-50" onClick={() => dispatch(setChatOpen(false))} />
            <motion.div
              initial={{ opacity: 0, y: 50, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 50, scale: 0.95 }}
              className="fixed bottom-24 right-6 z-50 w-80 sm:w-96 h-[500px] glass rounded-2xl shadow-2xl border border-dark-100 dark:border-dark-700 flex flex-col overflow-hidden"
            >
              <div className="flex items-center justify-between p-4 border-b border-dark-100 dark:border-dark-700 bg-gradient-to-r from-primary-600 to-primary-500">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center"><FiCpu size={16} className="text-white" /></div>
                  <div><h3 className="font-semibold text-white text-sm">StyleCart AI</h3><p className="text-xs text-white/70">Online</p></div>
                </div>
                <button onClick={() => dispatch(setChatOpen(false))} className="p-1.5 hover:bg-white/20 rounded-lg transition-colors"><FiX size={18} className="text-white" /></button>
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {messages.map((msg, i) => (
                  <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={`flex gap-2 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${msg.role === 'user' ? 'bg-primary-100 dark:bg-primary-900/40' : 'bg-purple-100 dark:bg-purple-900/40'}`}>
                      {msg.role === 'user' ? <FiUser size={14} className="text-primary-600" /> : <FiCpu size={14} className="text-purple-600" />}
                    </div>
                    <div className={`max-w-[80%] px-3.5 py-2.5 rounded-2xl text-sm ${msg.role === 'user' ? 'bg-primary-500 text-white rounded-tr-sm' : 'bg-dark-50 dark:bg-dark-800 text-dark-700 dark:text-dark-200 rounded-tl-sm'}`}>
                      {msg.text}
                    </div>
                  </motion.div>
                ))}
                {loading && (
                  <div className="flex gap-2">
                    <div className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 bg-purple-100 dark:bg-purple-900/40"><FiCpu size={14} className="text-purple-600" /></div>
                    <div className="bg-dark-50 dark:bg-dark-800 rounded-2xl rounded-tl-sm px-4 py-3"><div className="flex gap-1"><span className="w-2 h-2 bg-dark-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} /><span className="w-2 h-2 bg-dark-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} /><span className="w-2 h-2 bg-dark-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} /></div></div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
              {messages.length === 1 && (
                <div className="px-4 pb-2 flex flex-wrap gap-2">
                  {quickReplies.map((qr) => (
                    <button key={qr} onClick={() => handleSend(qr)} className="px-3 py-1.5 text-xs font-medium bg-dark-50 dark:bg-dark-800 text-dark-600 dark:text-dark-300 rounded-full hover:bg-dark-100 dark:hover:bg-dark-700 transition-colors border border-dark-200 dark:border-dark-700">{qr}</button>
                  ))}
                </div>
              )}
              <div className="p-4 border-t border-dark-100 dark:border-dark-700">
                <form onSubmit={(e) => { e.preventDefault(); handleSend(); }} className="flex items-center gap-2">
                  <input type="text" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Type a message..." className="flex-1 px-4 py-2.5 bg-dark-50 dark:bg-dark-800 border border-dark-200 dark:border-dark-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/50 text-dark-900 dark:text-white placeholder:text-dark-400" />
                  <button type="submit" disabled={loading || !input.trim()} className="p-2.5 bg-primary-500 hover:bg-primary-600 disabled:opacity-50 text-white rounded-xl transition-colors"><FiSend size={18} /></button>
                </form>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
