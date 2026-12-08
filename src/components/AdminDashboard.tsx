import React, { useEffect, useState } from 'react';
import { 
  LayoutDashboard, FileText, Mic, Users, Settings, LogOut, 
  Sparkles, CheckCircle, Clock, Plus, Trash2, Edit3, Eye, Send, AlertCircle, TrendingUp, Globe, DollarSign, Building2, FileQuestion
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

interface Supplier {
  id: string;
  name: string;
  country: string;
  sector: string;
  description: string;
  products: string;
  contactEmail: string;
  whatsapp: string;
  verified: boolean;
  status: string;
}

interface RFQ {
  id: string;
  clientName: string;
  companyName: string;
  country: string;
  productNeeded: string;
  quantity: string;
  targetBudget: string;
  status: string;
  createdAt: string;
}

interface Analytics {
  totalVisitorsZh: number;
  monthlyTradeVolume: string;
  activePartners: number;
  pendingRfqs: number;
  approvedSuppliers: number;
  revenue: string;
}

export default function AdminDashboard({ token, onLogout, onGoPublic }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<'analytics' | 'cms' | 'suppliers' | 'rfqs' | 'settings'>('analytics');
  
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [articles, setArticles] = useState<Article[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [rfqs, setRfqs] = useState<RFQ[]>([]);
  
  // New Supplier Form
  const [supName, setSupName] = useState('');
  const [supCountry, setSupCountry] = useState('China');
  const [supSector, setSupSector] = useState('إلكترونيات وطاقة');
  const [supDesc, setSupDesc] = useState('');
  const [supProducts, setSupProducts] = useState('');
  const [supEmail, setSupEmail] = useState('');
  const [supWhatsapp, setSupWhatsapp] = useState('00249919980435');

  const [message, setMessage] = useState('');
  const [translatingId, setTranslatingId] = useState<string | null>(null);
  const [generatingArticle, setGeneratingArticle] = useState(false);
  const [articleTopic, setArticleTopic] = useState('فرص الاستثمار في الذهب، الصمغ العربي، والطاقة الشمسية بالسودان وإفريقيا');

  const headers = {
    'Content-Type': 'application/json',
    'x-session-token': token
  };

  const handleGenerateAiArticle = async () => {
    setGeneratingArticle(true);
    try {
      const res = await fetch('/api/admin/generate-investment-article', {
        method: 'POST',
        headers,
        body: JSON.stringify({ topic: articleTopic })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setMessage('تم توليد ونشر مقال الاستثمار والترند بنجاح لفهرسة محركات بحث قوقل.');
        loadData();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setGeneratingArticle(false);
    }
  };

  const loadData = async () => {
    try {
      const [resAn, resArt, resSup, resRfq] = await Promise.all([
        fetch('/api/admin/analytics', { headers }),
        fetch('/api/admin/articles', { headers }),
        fetch('/api/admin/suppliers', { headers }),
        fetch('/api/admin/rfqs', { headers }),
      ]);
      
      if (resAn.ok) setAnalytics(await resAn.json());
      if (resArt.ok) setArticles(await resArt.json());
      if (resSup.ok) setSuppliers(await resSup.json());
      if (resRfq.ok) setRfqs(await resRfq.json());
    } catch (err) {
      console.error('Error loading admin data:', err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAddSupplier = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/suppliers', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          name: supName,
          country: supCountry,
          sector: supSector,
          description: supDesc,
          products: supProducts,
          contactEmail: supEmail,
          whatsapp: supWhatsapp
        })
      });
      if (res.ok) {
        setMessage('تم إضافة المورد الجديد بنجاح.');
        setSupName('');
        setSupDesc('');
        setSupProducts('');
        setSupEmail('');
        loadData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteSupplier = async (id: string) => {
    if (!confirm('هل أنت متأكد من حذف هذا المورد؟')) return;
    await fetch(`/api/admin/suppliers/${id}`, { method: 'DELETE', headers });
    loadData();
  };

  const handleUpdateRfqStatus = async (id: string, status: string) => {
    await fetch(`/api/admin/rfqs/${id}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify({ status })
    });
    loadData();
  };

  const handleTranslateArticle = async (art: Article) => {
    setTranslatingId(art.id);
    try {
      const res = await fetch('/api/admin/translate', {
        method: 'POST',
        headers,
        body: JSON.stringify({ articleId: art.id, titleAr: art.titleAr, contentAr: art.contentAr })
      });
      if (res.ok) {
        setMessage('تمت الترجمة إلى الصينية بنجاح.');
        loadData();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setTranslatingId(null);
    }
  };

  return (
    <div dir="rtl" className="min-h-screen bg-slate-950 font-arabic text-slate-100 flex">
      {/* Sidebar */}
      <aside className="w-72 bg-slate-900 border-l border-slate-800 flex flex-col justify-between p-6">
        <div>
          <div className="flex items-center gap-3 mb-10 pb-6 border-b border-slate-800">
            <div className="w-10 h-10 rounded-xl bg-amber-600 flex items-center justify-center text-white font-bold text-lg shadow-lg">
              AI
            </div>
            <div>
              <h2 className="font-bold text-white text-base">China-Africa Smart Trade</h2>
              <span className="text-xs text-amber-400">لوحة إدارة النظام الذكي</span>
            </div>
          </div>

          <nav className="space-y-2">
            <button
              onClick={() => setActiveTab('analytics')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                activeTab === 'analytics' ? 'bg-amber-600 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <LayoutDashboard className="w-5 h-5" />
              <span>نظرة عامة والتقارير</span>
            </button>

            <button
              onClick={() => setActiveTab('suppliers')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                activeTab === 'suppliers' ? 'bg-amber-600 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Building2 className="w-5 h-5" />
              <span>إدارة الموردين والمصانع</span>
            </button>

            <button
              onClick={() => setActiveTab('rfqs')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                activeTab === 'rfqs' ? 'bg-amber-600 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <FileQuestion className="w-5 h-5" />
              <span>طلبات التسعير (RFQ)</span>
            </button>

            <button
              onClick={() => setActiveTab('cms')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                activeTab === 'cms' ? 'bg-amber-600 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <FileText className="w-5 h-5" />
              <span>إدارة المحتوى والترجمة</span>
            </button>

            <button
              onClick={() => setActiveTab('settings')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                activeTab === 'settings' ? 'bg-amber-600 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Settings className="w-5 h-5" />
              <span>إعدادات الذكاء الاصطناعي</span>
            </button>
          </nav>
        </div>

        <div className="space-y-3 pt-6 border-t border-slate-800">
          <button
            onClick={onGoPublic}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-slate-300 bg-slate-800 hover:bg-slate-700 rounded-xl transition-all"
          >
            <Globe className="w-4 h-4 text-amber-400" />
            <span>معاينة الموقع العام</span>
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
              <h1 className="text-3xl font-bold text-white mb-2">لوحة التقارير والتحليلات لـ Smart Trade AI</h1>
              <p className="text-slate-400 text-sm">إحصاءات الزوار الصينيين، حجم التبادل، وطلبات التسعير (RFQ).</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                <span className="text-xs text-slate-400 block mb-2">زوار المنصة (الصين وإفريقيا)</span>
                <div className="text-3xl font-bold text-white font-mono">{analytics?.totalVisitorsZh.toLocaleString()}</div>
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                <span className="text-xs text-slate-400 block mb-2">حجم التبادل التجاري</span>
                <div className="text-3xl font-bold text-amber-400 font-mono">{analytics?.monthlyTradeVolume}</div>
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                <span className="text-xs text-slate-400 block mb-2">الموردون المعتمدون</span>
                <div className="text-3xl font-bold text-emerald-400 font-mono">{analytics?.approvedSuppliers}</div>
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                <span className="text-xs text-slate-400 block mb-2">طلبات RFQ الجديدة</span>
                <div className="text-3xl font-bold text-blue-400 font-mono">{analytics?.pendingRfqs}</div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Suppliers Management */}
        {activeTab === 'suppliers' && (
          <div className="space-y-8">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">إدارة الموردين والشركات الصناعية</h1>
              <p className="text-slate-400 text-sm">إضافة ومراجعة الموردين المعتمدين في الصين والسودان وإفريقيا.</p>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <h3 className="text-lg font-bold text-white mb-4">إضافة مورد جديد</h3>
              <form onSubmit={handleAddSupplier} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <input
                    type="text"
                    required
                    value={supName}
                    onChange={e => setSupName(e.target.value)}
                    placeholder="اسم الشركة / المصنع"
                    className="bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm"
                  />
                  <select
                    value={supCountry}
                    onChange={e => setSupCountry(e.target.value)}
                    className="bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm"
                  >
                    <option value="China">الصين (China)</option>
                    <option value="Sudan">السودان (Sudan)</option>
                    <option value="Africa">إفريقيا (Africa)</option>
                  </select>
                  <input
                    type="text"
                    required
                    value={supSector}
                    onChange={e => setSupSector(e.target.value)}
                    placeholder="القطاع (مثال: آليات، طاقة شمسية)"
                    className="bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm"
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input
                    type="text"
                    required
                    value={supProducts}
                    onChange={e => setSupProducts(e.target.value)}
                    placeholder="المنتجات (مفصولة بفواصل)"
                    className="bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm"
                  />
                  <input
                    type="email"
                    required
                    value={supEmail}
                    onChange={e => setSupEmail(e.target.value)}
                    placeholder="البريد الإلكتروني"
                    className="bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm"
                  />
                </div>
                <textarea
                  rows={3}
                  required
                  value={supDesc}
                  onChange={e => setSupDesc(e.target.value)}
                  placeholder="وصف الشركة والقدرات التصديرية..."
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm"
                />
                <button type="submit" className="px-6 py-3 bg-amber-600 hover:bg-amber-500 text-white font-semibold rounded-xl text-sm">
                  اعتماد وإضافة المورد للقائمة العامة
                </button>
              </form>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <h3 className="text-lg font-bold text-white mb-4">قائمة الموردين المعتمدين حالياً</h3>
              <div className="space-y-4">
                {suppliers.map(sup => (
                  <div key={sup.id} className="p-4 bg-slate-950 rounded-xl border border-slate-800 flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-bold text-white">{sup.name}</span>
                        <span className="px-2 py-0.5 rounded bg-blue-950 text-blue-400 text-xs">{sup.country}</span>
                      </div>
                      <p className="text-xs text-slate-400">{sup.sector} | {sup.products}</p>
                    </div>
                    <button
                      onClick={() => handleDeleteSupplier(sup.id)}
                      className="p-2 text-red-400 hover:bg-red-950/50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: RFQs */}
        {activeTab === 'rfqs' && (
          <div className="space-y-8">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">متابعة طلبات عروض الأسعار (RFQ)</h1>
              <p className="text-slate-400 text-sm">الطلبات الواردة من الشركات والمستوردين.</p>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <div className="space-y-4">
                {rfqs.map(rfq => (
                  <div key={rfq.id} className="p-5 bg-slate-950 rounded-xl border border-slate-800 flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <span className="font-bold text-white">{rfq.clientName} ({rfq.companyName})</span>
                        <span className="text-xs text-slate-400">{rfq.createdAt}</span>
                        <span className="px-2 py-0.5 rounded bg-amber-950 text-amber-400 text-xs">{rfq.status}</span>
                      </div>
                      <p className="text-sm text-slate-300 font-medium">{rfq.productNeeded}</p>
                      <span className="text-xs text-slate-500 block mt-1">الميزانية المستهدفة: {rfq.targetBudget}</span>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleUpdateRfqStatus(rfq.id, 'quoted')}
                        className="px-3 py-1.5 bg-emerald-600 text-white text-xs rounded-lg"
                      >
                        تم إرسال العرض
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: CMS */}
        {activeTab === 'cms' && (
          <div className="space-y-8">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">إدارة المحتوى والترجمة الذكية وترندات قوقل</h1>
              <p className="text-slate-400 text-sm">توليد مقالات تشجيع الاستثمار في السودان وإفريقيا ونشرها لفهرسة محركات البحث (Google SEO Trends).</p>
            </div>

            {/* AI Trending Generator Box */}
            <div className="bg-slate-900 border border-amber-500/30 rounded-2xl p-6 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-bl-full pointer-events-none" />
              <h3 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-500" />
                <span>مولد مقالات الاستثمار والترندات (Gemini SEO AI)</span>
              </h3>
              <p className="text-xs text-slate-400 mb-4">اكتب موضوع الاستثمار المستهدف، وسيقوم الذكاء الاصطناعي بتأليف مقال احترافي مترجم وجاهز للظهور في محركات بحث قوقل وترندات التجارة.</p>
              <div className="flex gap-4">
                <input
                  type="text"
                  value={articleTopic}
                  onChange={e => setArticleTopic(e.target.value)}
                  placeholder="موضوع الاستثمار (مثال: الاستثمار في الذهب، الطاقة الشمسية، الزراعة بالسودان)"
                  className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm"
                />
                <button
                  disabled={generatingArticle}
                  onClick={handleGenerateAiArticle}
                  className="px-6 py-3 bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold rounded-xl transition-all shadow-md disabled:opacity-50 whitespace-nowrap"
                >
                  {generatingArticle ? 'جاري توليد المقال ونشره...' : 'توليد ونشر مقال ترند فوراً'}
                </button>
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <h3 className="text-lg font-bold text-white mb-4">قائمة المقالات المنشورة ومقالات الترند</h3>
              <div className="space-y-4">
                {articles.map(art => (
                  <div key={art.id} className="p-5 bg-slate-950 rounded-xl border border-slate-800 space-y-3">
                    <h4 className="font-bold text-white">{art.titleAr}</h4>
                    <p className="text-xs text-slate-400">{art.contentAr}</p>
                    <div className="flex justify-between items-center pt-3 border-t border-slate-900">
                      <span className="text-xs text-amber-400">الحالة: {art.status}</span>
                      <button
                        disabled={translatingId === art.id}
                        onClick={() => handleTranslateArticle(art)}
                        className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>{translatingId === art.id ? 'جاري الترجمة...' : 'ترجمة بالذكاء الاصطناعي إلى الصينية'}</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab 5: Settings */}
        {activeTab === 'settings' && (
          <div className="space-y-8">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">إعدادات الذكاء الاصطناعي (Gemini API)</h1>
              <p className="text-slate-400 text-sm">حالة الاتصال والنموذج المستخدم.</p>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-xl space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-2">نموذج الذكاء الاصطناعي النشط</label>
                <input
                  type="text"
                  disabled
                  value="gemini-4-hydrogen (Server-side @google/genai)"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-emerald-400 font-mono text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-2">حالة مفتاح API (GEMINI_API_KEY)</label>
                <div className="p-3 bg-emerald-950/50 border border-emerald-500/30 rounded-xl text-emerald-400 text-xs">
                  ✓ مفتاح الخادم متصل وآمن عبر متغيرات البيئة (Serverless Environment Variables).
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
