import React, { useState } from 'react';
import { Bot, X, Send, Sparkles, MessageSquare, Mail, Globe } from 'lucide-react';

interface AIChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultLang?: 'ar' | 'en' | 'zh';
}

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export default function AIChatModal({ isOpen, onClose, defaultLang = 'zh' }: AIChatModalProps) {
  const [lang, setLang] = useState<'ar' | 'en' | 'zh'>(defaultLang);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: lang === 'ar' 
        ? 'أهلاً بك في منصة China–Africa Smart Trade AI. أنا وكيلك الذكي لربط الشركات والصناعات الصينية بالأسواق السودانية والإفريقية (تجارة الذهب، الصمغ العربي، الآليات، والطاقة). كيف يمكنني مساعدتك اليوم؟'
        : lang === 'en'
        ? 'Welcome to China–Africa Smart Trade AI. I am your intelligent trade agent connecting Chinese enterprises with African & Sudanese markets for gold, gum arabic, machinery, and energy. How can I assist you today?'
        : '欢迎使用 China–Africa Smart Trade AI。我是您的智能贸易代理，专为中非及苏丹间的黄金、阿拉伯胶、机械和新能源贸易提供对接服务。今天有什么我可以帮您的？'
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setLoading(true);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMsg, language: lang })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setMessages(prev => [...prev, { role: 'assistant', content: data.reply }]);
      } else {
        setMessages(prev => [...prev, { role: 'assistant', content: lang === 'ar' ? 'عذراً، حدث خطأ في الاتصال بالخادم الذكي.' : lang === 'en' ? 'Sorry, connection error with AI agent.' : '抱歉，与AI代理连接出错。' }]);
      }
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, { role: 'assistant', content: 'Connection failed. Please contact WhatsApp 00249919980435' }]);
    } finally {
      setLoading(false);
    }
  };

  const quickPrompts = lang === 'ar' ? [
    'ما هي شروط استيراد الذهب من السودان؟',
    'كيف أتواصل مع المصانع الصينية للآليات الزراعية؟',
    'أريد شراء صمغ عربي بالجملة'
  ] : lang === 'en' ? [
    'What are the gold import requirements from Sudan?',
    'How to connect with Chinese agricultural machinery plants?',
    'I want to buy bulk Gum Arabic'
  ] : [
    '苏丹黄金进口流程是什么？',
    '如何联系中国农业机械工厂？',
    '我想批量采购阿拉伯胶'
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm">
      <div 
        dir={lang === 'ar' ? 'rtl' : 'ltr'} 
        className={`w-full max-w-2xl bg-slate-900 border border-slate-700 rounded-3xl shadow-2xl flex flex-col h-[650px] overflow-hidden ${lang === 'ar' ? 'font-arabic' : ''}`}
      >
        {/* Header */}
        <div className="bg-slate-950 px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-600 flex items-center justify-center text-white shadow-lg">
              <Bot className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-white text-base flex items-center gap-2">
                <span>China–Africa Smart Trade AI</span>
                <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 text-[10px]">Online</span>
              </h3>
              <p className="text-xs text-slate-400">
                {lang === 'ar' ? 'الوكيل التجاري الذكي متعدد اللغات' : lang === 'en' ? 'Multilingual Intelligent Trade Agent' : '多语言智能贸易代理'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Language Selector */}
            <div className="flex bg-slate-800 p-1 rounded-xl text-xs font-semibold">
              <button 
                onClick={() => setLang('zh')} 
                className={`px-2.5 py-1 rounded-lg transition-all ${lang === 'zh' ? 'bg-amber-600 text-white' : 'text-slate-400 hover:text-white'}`}
              >
                中文
              </button>
              <button 
                onClick={() => setLang('en')} 
                className={`px-2.5 py-1 rounded-lg transition-all ${lang === 'en' ? 'bg-amber-600 text-white' : 'text-slate-400 hover:text-white'}`}
              >
                EN
              </button>
              <button 
                onClick={() => setLang('ar')} 
                className={`px-2.5 py-1 rounded-lg transition-all ${lang === 'ar' ? 'bg-amber-600 text-white' : 'text-slate-400 hover:text-white'}`}
              >
                عربي
              </button>
            </div>

            <button 
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white rounded-xl bg-slate-800 hover:bg-slate-700 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Chat Messages */}
        <div className="flex-1 p-6 overflow-y-auto space-y-4 bg-slate-900/50">
          {messages.map((m, idx) => (
            <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[85%] p-4 rounded-2xl text-sm leading-relaxed ${
                m.role === 'user' 
                  ? 'bg-amber-600 text-white rounded-br-none shadow-md' 
                  : 'bg-slate-800 border border-slate-700 text-slate-100 rounded-bl-none shadow-sm'
              }`}>
                {m.content}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="bg-slate-800 border border-slate-700 p-4 rounded-2xl text-slate-400 text-xs flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-500 animate-spin" />
                <span>{lang === 'ar' ? 'جاري تحليل السوق ومطابقة الشركات...' : lang === 'en' ? 'Analyzing market & matching suppliers...' : '正在分析市场并匹配供应商...'}</span>
              </div>
            </div>
          )}
        </div>

        {/* Quick Prompt Chips */}
        <div className="px-6 py-2 bg-slate-950/40 border-t border-slate-800 flex gap-2 overflow-x-auto">
          {quickPrompts.map((qp, i) => (
            <button
              key={i}
              onClick={() => { setInput(qp); }}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs rounded-xl whitespace-nowrap transition-colors"
            >
              {qp}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <form onSubmit={handleSend} className="p-4 bg-slate-950 border-t border-slate-800 flex items-center gap-3">
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder={lang === 'ar' ? 'اسأل الوكیل عن المنتجات، الشركات، أو فرص الاستثمار...' : lang === 'en' ? 'Ask agent about products, suppliers, or investments...' : '向代理询问产品、供应商或投资机会...'}
            className="flex-1 bg-slate-900 border border-slate-700 rounded-2xl px-4 py-3 text-white text-sm focus:outline-none focus:border-amber-500"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="p-3 bg-amber-600 hover:bg-amber-500 text-white rounded-2xl transition-all shadow-md disabled:opacity-50"
          >
            <Send className="w-5 h-5" />
          </button>
        </form>

        {/* Footer Direct Contact */}
        <div className="bg-slate-950 px-6 py-2.5 border-t border-slate-900 flex items-center justify-between text-xs text-slate-400">
          <span className="flex items-center gap-1.5">
            <MessageSquare className="w-3.5 h-3.5 text-emerald-400" /> WhatsApp: <strong className="text-white font-mono" dir="ltr">00249919980435</strong>
          </span>
          <span className="flex items-center gap-1.5">
            <Mail className="w-3.5 h-3.5 text-amber-400" /> Email: <strong className="text-white font-mono" dir="ltr">info@mojamaalnor.com</strong>
          </span>
        </div>
      </div>
    </div>
  );
}
