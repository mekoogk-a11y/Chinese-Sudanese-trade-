import React, { useState } from 'react';
import { ShieldCheck, Lock, User, ArrowLeft, AlertCircle } from 'lucide-react';

interface AdminLoginProps {
  onLoginSuccess: (token: string) => void;
  onBackToPublic: () => void;
}

export default function AdminLogin({ onLoginSuccess, onBackToPublic }: AdminLoginProps) {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('sudan2026@admin');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        onLoginSuccess(data.token);
      } else {
        setError(data.error || 'اسم المستخدم أو كلمة المرور غير صحيحة');
      }
    } catch (err) {
      setError('حدث خطأ في الاتصال بالخادم. يجدر التحقق من الاتصال.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div dir="rtl" className="min-h-screen bg-slate-900 font-arabic text-slate-100 flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-slate-800 border border-slate-700 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10">
          <div className="flex items-center justify-between mb-8">
            <button
              onClick={onBackToPublic}
              className="px-3 py-1.5 text-xs font-medium text-slate-400 bg-slate-700 hover:text-white rounded-lg transition-colors flex items-center gap-1.5"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>العودة للموقع العام (الصينية)</span>
            </button>
            <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center text-white shadow-md">
              <ShieldCheck className="w-5 h-5" />
            </div>
          </div>

          <div className="text-right mb-8">
            <h1 className="text-2xl font-bold text-white mb-2">لوحة تحكم المشرفين</h1>
            <p className="text-sm text-slate-400">النظام الإداري الآمن لإدارة المحتوى والترجمة والإعلانات</p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-950/80 border border-red-500/40 rounded-xl flex items-center gap-3 text-red-200 text-sm">
              <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-2">اسم المستخدم الإداري</label>
              <div className="relative">
                <input
                  type="text"
                  required
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm pr-11 focus:outline-none focus:border-emerald-500"
                  placeholder="admin"
                />
                <User className="w-5 h-5 text-slate-400 absolute right-3.5 top-3.5" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-2">كلمة المرور المشفرة</label>
              <div className="relative">
                <input
                  type="password"
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm pr-11 focus:outline-none focus:border-emerald-500"
                  placeholder="••••••••••••"
                />
                <Lock className="w-5 h-5 text-slate-400 absolute right-3.5 top-3.5" />
              </div>
            </div>

            <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-700 text-xs text-slate-400">
              <span className="font-semibold text-emerald-400 block mb-1">بيانات تجريبية جاهزة للاختبار:</span>
              <span>اسم المستخدم: <code className="text-white font-mono">admin</code> | كلمة المرور: <code className="text-white font-mono">sudan2026@admin</code></span>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl transition-all shadow-lg shadow-emerald-600/20 disabled:opacity-50"
            >
              {loading ? 'جاري التحقق وتسجيل الدخول...' : 'تسجيل الدخول الآمن'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
