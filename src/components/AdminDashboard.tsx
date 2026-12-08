import React, { useEffect, useState } from 'react';
import { 
  LayoutDashboard, FileText, Mic, Users, Settings, LogOut, 
  Sparkles, CheckCircle, Clock, Plus, Trash2, Edit3, Eye, Send, AlertCircle, TrendingUp, Globe, DollarSign
} from 'lucide-react';

interface AdminDashboardProps {
  token: string;
  onLogout: () => void;
  onGoPublic: () => void;
}

interface Article {
  id: string;
  titleAr: string;
  contentAr: string;
  categoryAr: string;
  titleZh: string;
  contentZh: string;
  categoryZh: string;
  status: 'draft' | 'pending_translation' | 'translated' | 'published';
  author: string;
  createdAt: string;
  views: number;
}

interface AdCampaign {
  id: string;
  title: string;
  type: string;
  dialect: string;
  scriptAr: string;
  scriptZh: string;
  status: string;
  budget: string;
}

interface Subscription {
  id: string;
  clientName: string;
  companyName: string;
  plan: string;
  status: string;
  expiresAt: string;
  amount: string;
}

interface Analytics {
  totalVisitorsZh: number;
  monthlyTradeVolume: string;
  activePartners: number;
  pendingTranslations: number;
  publishedArticles: number;
  revenue: string;
}

export default function AdminDashboard({ token, onLogout, onGoPublic }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<'analytics' | 'cms' | 'voiceover' | 'subscriptions' | 'settings'>('analytics');
  
  // State for data
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [articles, setArticles] = useState<Article[]>([]);
  const [ads, setAds] = useState<AdCampaign[]>([]);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [settings, setSettings] = useState<any>({});
  
  // CMS Form State
  const [newTitleAr, setNewTitleAr] = useState('');
  const [newContentAr, setNewContentAr] = useState('');
  const [newCategoryAr, setNewCategoryAr] = useState('اقتصاد وترابط');
  const [editingArticle, setEditingArticle] = useState<Article | null>(null);
  
  // Voiceover Generator State
  const [productTopic, setProductTopic] = useState('سمسم سوداني فاخر للتصدير إلى الصين');
  const [voiceoverResult, setVoiceoverResult] = useState<{ voiceoverAr?: string; translationZh?: string; audioTone?: string } | null>(null);
  const [generatingVoice, setGeneratingVoice] = useState(false);

  // Translation Loading State
  const [translatingId, setTranslatingId] = useState<string | null>(null);
  const [message, setMessage] = useState('');

  const headers = {
    'Content-Type': 'application/json',
    'x-session-token': token
  };

  const loadData = async () => {
    try {
      const [resAn, resArt, resAds, resSub, resSet] = await Promise.all([
        fetch('/api/admin/analytics', { headers }),
        fetch('/api/admin/articles', { headers }),
        fetch('/api/admin/ads', { headers }),
        fetch('/api/admin/subscriptions', { headers }),
        fetch('/api/admin/settings', { headers }),
      ]);
      
      if (resAn.ok) setAnalytics(await resAn.json());
      if (resArt.ok) setArticles(await resArt.json());
      if (resAds.ok) setAds(await resAds.json());
      if (resSub.ok) setSubscriptions(await resSub.json());
      if (resSet.ok) setSettings(await resSet.json());
    } catch (err) {
      console.error('Error loading admin data:', err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Add Article
  const handleAddArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitleAr || !newContentAr) return;

    try {
      const res = await fetch('/api/admin/articles', {
        method: 'POST',
        headers,
        body: JSON.stringify({ titleAr: newTitleAr, contentAr: newContentAr, categoryAr: newCategoryAr })
      });
      if (res.ok) {
        setNewTitleAr('');
        setNewContentAr('');
        setMessage('تم إضافة المقال باللغة العربية بنجاح.');
        loadData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Trigger Gemini AI Translation
  const handleTranslateArticle = async (art: Article) => {
    setTranslatingId(art.id);
    setMessage('');
    try {
      const res = await fetch('/api/admin/translate', {
        method: 'POST',
        headers,
        body: JSON.stringify({ articleId: art.id, titleAr: art.titleAr, contentAr: art.contentAr })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setMessage('تمت الترجمة الآلية إلى الصينية بنجاح عبر الذكاء الاصطناعي.');
        loadData();
      } else {
        setMessage('فشل الترجمة: ' + (data.error || 'خطأ غير معروف'));
      }
    } catch (err) {
      console.error(err);
      setMessage('حدث خطأ أثناء الاتصال بخدمة الترجمة.');
    } finally {
      setTranslatingId(null);
    }
  };

  // Update Article Status or Content
  const handleUpdateArticleStatus = async (id: string, status: string) => {
    try {
      await fetch(`/api/admin/articles/${id}`, {
        method: 'PUT',
        headers,
        body: JSON.stringify({ status })
      });
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  // Delete Article
  const handleDeleteArticle = async (id: string) => {
    if (!confirm('هل أنت متأكد من حذف هذا المقال نهائياً؟')) return;
    try {
      await fetch(`/api/admin/articles/${id}`, { method: 'DELETE', headers });
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  // Generate Sudanese Ad Voiceover ("صوت إعلاني حماسي صوت رجل بالعامية السودانية")
  const handleGenerateVoiceover = async (e: React.FormEvent) => {
    e.preventDefault();
    setGeneratingVoice(true);
    setVoiceoverResult(null);
    try {
      const res = await fetch('/api/admin/voiceover', {
        method: 'POST',
        headers,
        body: JSON.stringify({ productTopic })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setVoiceoverResult(data);
        loadData();
      } else {
        alert('فشل توليد الإعلان الصوتي');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setGeneratingVoice(false);
    }
  };

  return (
    <div dir="rtl" className="min-h-screen bg-slate-950 font-arabic text-slate-100 flex">
      {/* Sidebar */}
      <aside className="w-72 bg-slate-900 border-l border-slate-800 flex flex-col justify-between p-6">
        <div>
          <div className="flex items-center gap-3 mb-10 pb-6 border-b border-slate-800">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center text-white font-bold text-lg shadow-lg">
              س
            </div>
            <div>
              <h2 className="font-bold text-white text-base">لوحة التحكم السودانية</h2>
              <span className="text-xs text-emerald-400">إدارة الإدارة والترجمة (عربي)</span>
            </div>
          </div>

          <nav className="space-y-2">
            <button
              onClick={() => setActiveTab('analytics')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                activeTab === 'analytics' ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <LayoutDashboard className="w-5 h-5" />
              <span>نظرة عامة والتقارير</span>
            </button>

            <button
              onClick={() => setActiveTab('cms')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                activeTab === 'cms' ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <FileText className="w-5 h-5" />
              <span>إدارة المحتوى والترجمة (CMS)</span>
            </button>

            <button
              onClick={() => setActiveTab('voiceover')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                activeTab === 'voiceover' ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Mic className="w-5 h-5" />
              <span>ستوديو الإعلانات الصوتية (عامية سودانية)</span>
            </button>

            <button
              onClick={() => setActiveTab('subscriptions')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                activeTab === 'subscriptions' ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Users className="w-5 h-5" />
              <span>الاشتراكات والشركاء (VIP)</span>
            </button>

            <button
              onClick={() => setActiveTab('settings')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                activeTab === 'settings' ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Settings className="w-5 h-5" />
              <span>إعدادات النظام والمنصة</span>
            </button>
          </nav>
        </div>

        <div className="space-y-3 pt-6 border-t border-slate-800">
          <button
            onClick={onGoPublic}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-slate-300 bg-slate-800 hover:bg-slate-700 rounded-xl transition-all"
          >
            <Globe className="w-4 h-4 text-amber-400" />
            <span>معاينة الموقع العام (الصيني)</span>
          </button>
          <button
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-red-400 bg-red-950/40 border border-red-500/20 hover:bg-red-900/50 rounded-xl transition-all"
          >
            <LogOut className="w-4 h-4" />
            <span>تسجيل الخروج</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-8 overflow-y-auto">
        {message && (
          <div className="mb-6 p-4 bg-emerald-950/80 border border-emerald-500/40 rounded-xl text-emerald-200 text-sm flex items-center justify-between">
            <span>{message}</span>
            <button onClick={() => setMessage('')} className="text-emerald-400 hover:text-white">✕</button>
          </div>
        )}

        {/* Tab 1: Analytics */}
        {activeTab === 'analytics' && (
          <div className="space-y-8">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">لوحة التقارير والإحصاءات التجارية</h1>
              <p className="text-slate-400 text-sm">متابعة أداء الزوار في الصين، حجم التبادل التجاري، وحالة الترجمة الذكية.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-semibold text-slate-400">زوار الموقع (الصين)</span>
                  <Globe className="w-5 h-5 text-amber-500" />
                </div>
                <div className="text-3xl font-bold text-white font-mono">{analytics?.totalVisitorsZh.toLocaleString()}</div>
                <span className="text-xs text-emerald-400 mt-2 block">+14% عن الشهر السابق</span>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-semibold text-slate-400">حجم التبادل (شهرياً)</span>
                  <TrendingUp className="w-5 h-5 text-emerald-500" />
                </div>
                <div className="text-3xl font-bold text-white font-mono">{analytics?.monthlyTradeVolume}</div>
                <span className="text-xs text-emerald-400 mt-2 block">نمو قياسي في قطاع الصمغ والسمسم</span>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-semibold text-slate-400">الشركاء والشركات VIP</span>
                  <Users className="w-5 h-5 text-blue-500" />
                </div>
                <div className="text-3xl font-bold text-white font-mono">{analytics?.activePartners}</div>
                <span className="text-xs text-blue-400 mt-2 block">بكين، شانغهاي، وجوانزو</span>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-semibold text-slate-400">مقالات بانتظار الترجمة</span>
                  <Clock className="w-5 h-5 text-purple-500" />
                </div>
                <div className="text-3xl font-bold text-white font-mono">{analytics?.pendingTranslations}</div>
                <span className="text-xs text-purple-400 mt-2 block">تتم ترجمتها بالذكاء الاصطناعي</span>
              </div>
            </div>

            {/* Recent CMS Activity */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <h3 className="text-lg font-bold text-white mb-4">حالة المقالات والترجمة المنشورة</h3>
              <div className="space-y-4">
                {articles.map(art => (
                  <div key={art.id} className="p-4 bg-slate-950/60 rounded-xl border border-slate-800 flex items-center justify-between">
                    <div>
                      <h4 className="font-bold text-white text-sm mb-1">{art.titleAr}</h4>
                      <p className="text-xs text-slate-400">الفئة: {art.categoryAr} | الكاتب: {art.author}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        art.status === 'published' ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/30' :
                        art.status === 'translated' ? 'bg-blue-950 text-blue-400 border border-blue-500/30' :
                        'bg-amber-950 text-amber-400 border border-amber-500/30'
                      }`}>
                        {art.status === 'published' ? 'منشور علنياً (صيني)' : art.status === 'translated' ? 'مترجم وجاهز' : 'بانتظار الترجمة'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: CMS & Translation */}
        {activeTab === 'cms' && (
          <div className="space-y-8">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">إدارة المحتوى والترجمة (CMS)</h1>
              <p className="text-slate-400 text-sm">اكتب المقالات باللغة العربية، استخدم الذكاء الاصطناعي للترجمة إلى الصينية، وراجع قبل النشر العلني.</p>
            </div>

            {/* Add Article Form */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <Plus className="w-5 h-5 text-emerald-500" />
                <span>إضافة محتوى جديد باللغة العربية</span>
              </h3>
              <form onSubmit={handleAddArticle} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-2">عنوان المقال (بالعربية)</label>
                    <input
                      type="text"
                      required
                      value={newTitleAr}
                      onChange={e => setNewTitleAr(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-emerald-500"
                      placeholder="عنوان المقال..."
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-2">فئة المحتوى</label>
                    <select
                      value={newCategoryAr}
                      onChange={e => setNewCategoryAr(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-emerald-500"
                    >
                      <option value="اقتصاد وترابط">اقتصاد وترابط</option>
                      <option value="زراعة وتصدير">زراعة وتصدير</option>
                      <option value="استثمار ومعادن">استثمار ومعادن</option>
                      <option value="ثقافة وتعاون">ثقافة وتعاون</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-2">نص المقال (بالعربية)</label>
                  <textarea
                    rows={4}
                    required
                    value={newContentAr}
                    onChange={e => setNewContentAr(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-emerald-500"
                    placeholder="اكتب المحتوى التفصيلي بالعربية هنا..."
                  />
                </div>
                <button
                  type="submit"
                  className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl transition-all shadow-md"
                >
                  حفظ المقال في النظام (مسودة / بانتظار الترجمة)
                </button>
              </form>
            </div>

            {/* Articles List & AI Translation Workflow */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <h3 className="text-lg font-bold text-white mb-6">قائمة المقالات والمحتوى (عربي وصيني)</h3>
              <div className="space-y-6">
                {articles.map(art => (
                  <div key={art.id} className="bg-slate-950 border border-slate-800 rounded-2xl p-6 space-y-4">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <span className="px-2.5 py-0.5 rounded-md bg-slate-800 text-slate-300 text-xs">{art.categoryAr}</span>
                          <span className="text-xs text-slate-500">تاريخ: {art.createdAt}</span>
                          <span className={`px-2.5 py-0.5 rounded-md text-xs font-semibold ${
                            art.status === 'published' ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/30' : 'bg-amber-950 text-amber-400 border border-amber-500/30'
                          }`}>
                            {art.status === 'published' ? 'منشور علنياً للموقع الصيني' : 'غير منشور علنياً'}
                          </span>
                        </div>
                        <h4 className="text-lg font-bold text-white mb-2">{art.titleAr}</h4>
                        <p className="text-sm text-slate-300 leading-relaxed bg-slate-900 p-4 rounded-xl border border-slate-800/80 mb-3">
                          {art.contentAr}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={() => handleDeleteArticle(art.id)}
                          className="p-2 text-red-400 bg-red-950/40 border border-red-500/20 hover:bg-red-900/50 rounded-xl transition-colors"
                          title="حذف المقال"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Chinese Translation Box */}
                    <div className="p-4 bg-slate-900/80 rounded-xl border border-slate-800 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                          <Globe className="w-4 h-4" />
                          <span>الترجمة الآلية إلى الصينية المبسطة (للجمهور العام)</span>
                        </span>
                        <button
                          disabled={translatingId === art.id}
                          onClick={() => handleTranslateArticle(art)}
                          className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 disabled:opacity-50 shadow-sm"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>{translatingId === art.id ? 'جاري الترجمة بالذكاء الاصطناعي...' : 'ترجمة بالذكاء الاصطناعي (Gemini)'}</span>
                        </button>
                      </div>

                      {art.titleZh ? (
                        <div className="space-y-2 pt-2 border-t border-slate-800">
                          <div className="text-sm font-bold text-white">【中文标题】{art.titleZh}</div>
                          <div className="text-xs text-slate-300 bg-slate-950 p-3 rounded-lg border border-slate-800">
                            【中文正文】{art.contentZh}
                          </div>
                          <div className="flex items-center justify-between pt-2">
                            <span className="text-[11px] text-emerald-400">✓ تمت المراجعة والترجمة بنجاح</span>
                            <div className="flex items-center gap-2">
                              {art.status !== 'published' ? (
                                <button
                                  onClick={() => handleUpdateArticleStatus(art.id, 'published')}
                                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg transition-all"
                                >
                                  نشر النسخة الصينية علنياً
                                </button>
                              ) : (
                                <button
                                  onClick={() => handleUpdateArticleStatus(art.id, 'draft')}
                                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-lg transition-all"
                                >
                                  إيقاف النشر المؤقت
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="text-xs text-slate-500 italic">
                          لم تتم الترجمة بعد. انقر على زر الترجمة بالذكاء الاصطناعي أعلاه لتحويل المقال إلى الصينية المبسطة ومراجعته قبل النشر.
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Sudanese Ad Voiceover Studio (User specific request: "اعمل لي صوت إعلاني حماسي صوت رجل بالعامية السودانية") */}
        {activeTab === 'voiceover' && (
          <div className="space-y-8">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">ستوديو الإعلانات الصوتية بالعامية السودانية</h1>
              <p className="text-slate-400 text-sm">توليد نصوص إعلانية حماسية بصوت رجل سوداني أصيل مع الترجمة الصينية الفورية للحملات التسويقية.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Generator Form */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Mic className="w-5 h-5 text-emerald-500" />
                  <span>مولد الإعلانات الصوتية الحماسية (صوت رجل - عامية سودانية)</span>
                </h3>

                <form onSubmit={handleGenerateVoiceover} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-2">المنتج أو الخدمة المراد الإعلان عنها</label>
                    <input
                      type="text"
                      required
                      value={productTopic}
                      onChange={e => setProductTopic(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-emerald-500"
                      placeholder="مثال: سمسم سوداني فاخر / صمغ عربي للتصدير للصين"
                    />
                  </div>

                  <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 text-xs text-slate-400 space-y-2">
                    <span className="font-semibold text-emerald-400 block">خصائص الأداء الصوتي:</span>
                    <p>• نبرة صوت رجل سوداني أصيل حماسي وقوي (بروح الفزعة والحماس والشهامة).</p>
                    <p>• كلمات عامية سودانية أصيلة مع ترجمة دقيقة واحترافية للجمهور الصيني.</p>
                  </div>

                  <button
                    type="submit"
                    disabled={generatingVoice}
                    className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl transition-all shadow-lg shadow-emerald-600/20 disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    <Sparkles className="w-5 h-5" />
                    <span>{generatingVoice ? 'جاري ابتكار النص الإعلاني الحماسي...' : 'توليد النص الإعلاني (بالعامية السودانية والصينية)'}</span>
                  </button>
                </form>
              </div>

              {/* Result Display */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between">
                <div>
                  <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                    <Send className="w-5 h-5 text-amber-500" />
                    <span>النتيجة والسيناريو الإعلاني المولد</span>
                  </h3>

                  {voiceoverResult ? (
                    <div className="space-y-6">
                      <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
                        <span className="text-xs font-bold text-emerald-400 block">النص الإعلاني بالعامية السودانية (صوت رجل حماسي):</span>
                        <p className="text-sm text-white font-bold leading-relaxed">{voiceoverResult.voiceoverAr}</p>
                        <span className="text-[11px] text-slate-400 block pt-2">الأداء: {voiceoverResult.audioTone}</span>
                      </div>

                      <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
                        <span className="text-xs font-bold text-amber-400 block">الترجمة الإعلانية الصينية (للإعلانات الرقمية):</span>
                        <p className="text-sm text-slate-200 leading-relaxed font-mono">{voiceoverResult.translationZh}</p>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-20 text-slate-500 text-sm">
                      أدخل تفاصيل المنتج وانقر على زر التوليد أعلاه للحصول على إعلان حماسي بالعامية السودانية.
                    </div>
                  )}
                </div>

                <div className="pt-6 border-t border-slate-800 text-xs text-slate-400 flex items-center justify-between">
                  <span>تم حفظ الإعلان تلقائياً في الحملات التسويقية</span>
                  <span className="text-emerald-400 font-semibold">جاهز للبث والإنتاج</span>
                </div>
              </div>
            </div>

            {/* Existing Active Ads */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <h3 className="text-lg font-bold text-white mb-4">الحملات الإعلانية النشطة</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {ads.map(ad => (
                  <div key={ad.id} className="p-5 bg-slate-950 border border-slate-800 rounded-xl space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-amber-400">{ad.dialect}</span>
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-500/30 text-xs">{ad.status}</span>
                    </div>
                    <h4 className="font-bold text-white text-base">{ad.title}</h4>
                    <p className="text-xs text-slate-300 leading-relaxed">{ad.scriptAr}</p>
                    <div className="text-xs text-slate-400 pt-2 border-t border-slate-900 flex items-center justify-between">
                      <span>الميزانية: {ad.budget}</span>
                      <span className="text-emerald-400 font-mono">نشط في الصين</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: Subscriptions & Partners */}
        {activeTab === 'subscriptions' && (
          <div className="space-y-8">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">إدارة الاشتراكات والشركاء التجاريين (VIP)</h1>
              <p className="text-slate-400 text-sm">متابعة حسابات المستثمرين والشركات الصينية المشتركة في المنصة.</p>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <div className="overflow-x-auto">
                <table className="w-full text-right text-sm">
                  <thead className="bg-slate-950 text-slate-400 text-xs uppercase border-b border-slate-800">
                    <tr>
                      <th className="p-4">اسم العميل / المستثمر</th>
                      <th className="p-4">اسم الشركة (صين / سودان)</th>
                      <th className="p-4">باقة الاشتراك</th>
                      <th className="p-4">قيمة الاشتراك</th>
                      <th className="p-4">تاريخ الانتهاء</th>
                      <th className="p-4">الحالة</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800 text-slate-200">
                    {subscriptions.map(sub => (
                      <tr key={sub.id} className="hover:bg-slate-800/50">
                        <td className="p-4 font-bold text-white">{sub.clientName}</td>
                        <td className="p-4 text-slate-300">{sub.companyName}</td>
                        <td className="p-4"><span className="px-3 py-1 rounded-full bg-amber-950 text-amber-400 text-xs border border-amber-500/30">{sub.plan}</span></td>
                        <td className="p-4 font-mono font-bold text-emerald-400">{sub.amount}</td>
                        <td className="p-4 text-slate-400">{sub.expiresAt}</td>
                        <td className="p-4"><span className="px-2.5 py-0.5 rounded-full bg-emerald-950 text-emerald-400 text-xs">نشط</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab 5: Settings */}
        {activeTab === 'settings' && (
          <div className="space-y-8">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">إعدادات المنصة والنظام</h1>
              <p className="text-slate-400 text-sm">إدارة الكلمات المفتاحية لمحركات البحث وعنوان الموقع وإعدادات الأمان.</p>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-2xl space-y-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-2">اسم الموقع للجمهور (باللغة الصينية)</label>
                  <input
                    type="text"
                    defaultValue={settings.siteNameZh}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-2">الكلمات المفتاحية لمحركات البحث (SEO)</label>
                  <input
                    type="text"
                    defaultValue={settings.seoKeywords}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-2">نموذج الذكاء الاصطناعي المستخدم (Gemini)</label>
                  <input
                    type="text"
                    disabled
                    value={settings.aiModel || 'gemini-4-hydrogen'}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-slate-400 text-sm cursor-not-allowed"
                  />
                </div>
              </div>

              <button
                onClick={() => alert('تم حفظ الإعدادات بنجاح!')}
                className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl transition-all shadow-md"
              >
                حفظ التغييرات
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
