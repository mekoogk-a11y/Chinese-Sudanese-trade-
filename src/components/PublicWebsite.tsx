import React, { useEffect, useState } from 'react';
import { ArrowRight, Globe, ShieldCheck, Sparkles, CheckCircle2, Languages, ChevronDown, Phone, Mail, MessageSquare, Award, Briefcase, Factory, Bot, Send } from 'lucide-react';
import AIChatModal from './AIChatModal';

interface Article {
  id: string;
  title: string;
  content: string;
  category: string;
  date: string;
  views: number;
}

interface GoldOffer {
  id: string;
  titleZh: string;
  titleAr: string;
  purity: string;
  weight: string;
  origin: string;
  pricePerKg: string;
  status: string;
}

interface BrokerageProgram {
  id: string;
  categoryZh: string;
  categoryAr: string;
  descriptionZh: string;
  descriptionAr: string;
  partnerFactories: string;
  targetMarkets: string;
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
}

interface PublicData {
  siteName: string;
  articles: Article[];
  goldOffers: GoldOffer[];
  brokeragePrograms: BrokerageProgram[];
  suppliers: Supplier[];
  announcement: string;
}

interface PublicWebsiteProps {
  onOpenAdminLogin: () => void;
}

type LangType = 'zh' | 'en' | 'ar';

const translations = {
  zh: {
    brand: 'China–Africa Smart Trade AI',
    subtitle: '中非智能贸易与供应链枢纽',
    navAbout: '平台优势',
    navGold: '黄金交易',
    navBrokerage: '工业中介',
    navSuppliers: '供应商目录',
    navArticles: '经贸资讯',
    navInquiry: '商务对接',
    aiAgentBtn: 'AI 智能贸易顾问',
    ctaInquiry: '立即咨询合作',
    heroBadge: 'China–Africa Smart Trade AI 智能系统',
    heroTitle: '连接苏丹与非洲优质资源与中国制造工厂',
    heroDesc: '多语言智能代理实时撮合，汇聚苏丹黄金、阿拉伯胶、优质芝麻，直连中国新能源与重工机械制造厂，提供全流程担保。',
    exploreBtn: '探索黄金与中介',
    contactBtn: '联系商务代表',
    stat1: '天然直采原产地',
    stat2: '季度撮合交易额',
    stat3: '认证供应商',
    stat4: '双语专业清关支持',
    goldSectionTitle: '苏丹认证黄金交易与大宗贵金属专区',
    goldSectionDesc: '提供经LBMA及苏丹矿业部严格认证的24K高纯度黄金标准条与矿山原金直采服务，全程担保交易与安全出口。',
    brokerageSectionTitle: '中国制造工厂与非洲市场商业中介计划',
    brokerageSectionDesc: '架起中国顶尖工业制造厂与非洲庞大消费与基建市场的直连桥梁。消除中间环节，提供全方位贸易撮合与清关担保。',
    suppliersTitle: 'Verified Suppliers Directory (认证供应商名录)',
    suppliersDesc: '浏览经过严格认证的中非贸易商、矿业集团与制造工厂。',
    articlesTitle: '经贸资讯与最新动态',
    articlesDesc: '实时掌握中苏经贸合作前沿资讯、政策解读与展会信息。',
    inquiryTitle: '提交采购需求 (RFQ) / 商务咨询',
    inquiryDesc: '无论您是寻找黄金现货、优质阿拉伯胶、重型机械，还是希望加入供应商目录，我们的双语团队随时为您服务。',
    nameLabel: '您的姓名 / 称呼',
    companyLabel: '公司名称',
    emailLabel: '电子邮箱',
    msgLabel: '采购需求详情 (RFQ)',
    submitBtn: '提交采购需求并通过电邮发送',
    successTitle: '采购需求已成功提交！',
    successDesc: '点击下方按钮将直接通过您的电邮客户端发送至官方邮箱: info@mojamaalnor.com',
    sendEmailBtn: '立即打开电邮客户端发送 (Email)',
    whatsappText: 'WhatsApp 快速直连',
    emailText: '官方客服邮箱',
    adminLogin: '管理员登录 (لوحة تحكم المسؤول)',
    footerCopy: '© 2026 China–Africa Smart Trade AI. All rights reserved.'
  },
  en: {
    brand: 'China–Africa Smart Trade AI',
    subtitle: 'Intelligent Trade & Supply Chain Hub',
    navAbout: 'Advantages',
    navGold: 'Gold Trading',
    navBrokerage: 'Factory Brokerage',
    navSuppliers: 'Supplier Directory',
    navArticles: 'Trade News',
    navInquiry: 'Submit RFQ',
    aiAgentBtn: 'AI Trade Agent',
    ctaInquiry: 'Inquire Now',
    heroBadge: 'China–Africa Smart Trade AI System',
    heroTitle: 'Connecting Sudan & Africa Resources with Chinese Manufacturing',
    heroDesc: 'Multilingual AI agent real-time matching. Featuring Sudanese gold, gum arabic, and sesame, directly connected with Chinese renewable energy & heavy machinery plants.',
    exploreBtn: 'Explore Gold & Brokerage',
    contactBtn: 'Contact Representatives',
    stat1: 'Direct Origin Sourcing',
    stat2: 'Quarterly Trade Volume',
    stat3: 'Verified Suppliers',
    stat4: '24/7 Bilingual Customs Support',
    goldSectionTitle: 'Certified Sudanese Gold Trading & Precious Metals Hub',
    goldSectionDesc: 'Offering LBMA and Sudanese Ministry of Mines certified 24K high-purity gold bullion and direct raw gold mining supply with secure escrow and export guarantees.',
    brokerageSectionTitle: 'China Manufacturing Factory & African Market Brokerage Program',
    brokerageSectionDesc: 'Bridging top-tier Chinese manufacturing plants directly with growing African consumer and infrastructure markets, eliminating middlemen and providing escrow security.',
    suppliersTitle: 'Verified Suppliers Directory',
    suppliersDesc: 'Browse strictly verified Sino-African traders, mining groups, and manufacturing plants.',
    articlesTitle: 'Trade News & Latest Updates',
    articlesDesc: 'Stay informed on the latest bilateral trade insights, policy interpretations, and exhibition news.',
    inquiryTitle: 'Submit RFQ (Request for Quotation) / Business Inquiry',
    inquiryDesc: 'Whether you need gold spot trading, heavy machinery, or want to list as a supplier, our bilingual team is ready.',
    nameLabel: 'Your Name / Title',
    companyLabel: 'Company Name',
    emailLabel: 'Email Address',
    msgLabel: 'RFQ / Cooperation Details',
    submitBtn: 'Submit RFQ & Prepare Email',
    successTitle: 'RFQ Prepared for Email Delivery!',
    successDesc: 'Click the button below to send your inquiry directly via email to: info@mojamaalnor.com',
    sendEmailBtn: 'Send via Email Client (mailto)',
    whatsappText: 'WhatsApp Direct Chat',
    emailText: 'Official Support Email',
    adminLogin: 'Admin Login (لوحة تحكم المسؤول)',
    footerCopy: '© 2026 China–Africa Smart Trade AI. All rights reserved.'
  },
  ar: {
    brand: 'China–Africa Smart Trade AI',
    subtitle: 'منصة التجارة الذكية بين الصين وأفريقيا',
    navAbout: 'المميزات',
    navGold: 'تجارة الذهب',
    navBrokerage: 'وساطة المصانع',
    navSuppliers: 'دليل الموردين',
    navArticles: 'الأخبار',
    navInquiry: 'طلب تسعير RFQ',
    aiAgentBtn: 'الوكيل الذكي AI',
    ctaInquiry: 'استفسر الآن',
    heroBadge: 'نظام الوكيل التجاري الذكي China–Africa Smart Trade AI',
    heroTitle: 'ربط الموارد السودانية والأفريقية بالمصانع والأسواق الصينية',
    heroDesc: 'وكيل ذكي متعدد اللغات للمطابقة الفورية، يوفر تجارة الذهب المعتمدة، الصمغ العربي، الآليات الثقيلة، وأنظمة الطاقة الشمسية بضمانات بنكية.',
    exploreBtn: 'استكشف الذهب والوساطة',
    contactBtn: 'تواصل مع ممثلينا',
    stat1: 'مصدر مباشر من المناشئ',
    stat2: 'حجم التبادل التجاري الفصلي',
    stat3: 'موردون معتمدون',
    stat4: 'دعم جمركي ثنائي 24/7',
    goldSectionTitle: 'عروض تجارة الذهب المعتمدة والسبائك النقية',
    goldSectionDesc: 'نوفر سبائك ذهب عيار 24 (99.99%) معتمدة من المركز السوداني لتنقية الذهب والمناجم، مع ضمانات الاعتماد الدولي والبيع الآمن والتصدير القانوني.',
    brokerageSectionTitle: 'برنامج الوساطة التجارية بين المصانع الصينية والأسواق الإفريقية',
    brokerageSectionDesc: 'نربط المصانع الصينية الرائدة (طاقة شمسية، آليات ثقيلة، إلكترونيات، وتكنولوجيا) مباشرة بالأسواق والموزعين في إفريقيا والسودان لضمان أفضل الأسعار والجودة.',
    suppliersTitle: 'دليل الموردين والمصنعين المعتمدين (Verified Suppliers)',
    suppliersDesc: 'استعرض الموردين المعتمدين والشركات الصناعية والتعدينية في الصين والسودان وإفريقيا.',
    articlesTitle: 'الأخبار التجارية وآخر المستجدات',
    articlesDesc: 'تابع أحدث رؤى التبادل التجاري الثنائي، تفسيرات السياسات، وأخبار المعارض.',
    inquiryTitle: 'تقديم طلب عروض أسعار (RFQ) / استفسار تجاري',
    inquiryDesc: 'سواء كنت مهتماً بشراء الذهب المعتمد، أو الآليات والمعدات، أو تقديم عرض كمورد، فريقنا ووكيلينا الذكي جاهزون لمساعدتك.',
    nameLabel: 'اسمك / اللقب',
    companyLabel: 'اسم الشركة',
    emailLabel: 'البريد الإلكتروني',
    msgLabel: 'تفاصيل طلب التسعير (RFQ) أو الاحتياج التجاري',
    submitBtn: 'تجهيز وإرسال الطلب عبر البريد الإلكتروني',
    successTitle: 'تم تجهيز طلب التسعير (RFQ) بنجاح!',
    successDesc: 'انقر على الزر أدناه لفتح تطبيق البريد الإلكتروني وإرسال طلبك مباشرة إلى البريد الرسمي: info@mojamaalnor.com',
    sendEmailBtn: 'إرسال مباشر عبر البريد الإلكتروني (info@mojamaalnor.com)',
    whatsappText: 'تواصل مباشر عبر الواتساب',
    emailText: 'البريد الإلكتروني الرسمي',
    adminLogin: 'تسجيل دخول المشرف (لوحة التحكم)',
    footerCopy: '© 2026 China–Africa Smart Trade AI. جميع الحقوق محفوظة.'
  }
};

export default function PublicWebsite({ onOpenAdminLogin }: PublicWebsiteProps) {
  const [data, setData] = useState<PublicData | null>(null);
  const [loading, setLoading] = useState(true);
  const [lang, setLang] = useState<LangType>('zh'); // Default to Chinese
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [inquirySubmitted, setInquirySubmitted] = useState(false);
  const [formData, setFormData] = useState({ name: '', company: '', email: '', message: '' });

  const t = translations[lang];

  useEffect(() => {
    fetch('/api/public/content')
      .then(res => res.json())
      .then(resData => {
        setData(resData);
        setLoading(false);
      })
      .catch(err => {
        console.error('Failed to load public content:', err);
        setLoading(false);
      });
  }, []);

  const handleSubmitInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    setInquirySubmitted(true);

    try {
      await fetch('/api/public/rfq', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientName: formData.name,
          companyName: formData.company,
          country: 'Sudan/Africa',
          productNeeded: formData.message,
          quantity: 'As specified',
          targetBudget: 'Negotiable'
        })
      });
    } catch (err) {
      console.error(err);
    }

    const subject = encodeURIComponent(`China-Africa RFQ / Inquiry: ${formData.name} - ${formData.company}`);
    const body = encodeURIComponent(`Name: ${formData.name}\nCompany: ${formData.company}\nEmail: ${formData.email}\n\nDetails:\n${formData.message}`);
    window.location.href = `mailto:info@mojamaalnor.com?subject=${subject}&body=${body}`;
  };

  return (
    <div 
      dir={lang === 'ar' ? 'rtl' : 'ltr'} 
      className={`min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-amber-500 selection:text-white ${lang === 'ar' ? 'font-arabic' : ''}`}
    >
      {/* AI Chat Modal */}
      <AIChatModal isOpen={aiModalOpen} onClose={() => setAiModalOpen(false)} defaultLang={lang} />

      {/* Fixed Sticky Header & Language Switcher Bar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 px-6 py-3.5 shadow-sm">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-6">
          {/* Zone 1: Brand Wordmark */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-600 flex items-center justify-center text-white font-bold text-xl shadow-sm">
              AI
            </div>
            <div>
              <span className="text-base font-bold tracking-tight text-slate-900 block whitespace-nowrap shrink-0">
                {t.brand}
              </span>
              <span className="text-[11px] text-slate-500 block">{t.subtitle}</span>
            </div>
          </div>

          {/* Zone 2: Nav Links */}
          <nav className="hidden xl:flex items-center gap-6 text-sm font-medium text-slate-600">
            <a href="#about" className="hover:text-amber-600 transition-colors whitespace-nowrap shrink-0">{t.navAbout}</a>
            <a href="#gold" className="hover:text-amber-600 transition-colors whitespace-nowrap shrink-0 text-amber-600 font-bold">{t.navGold}</a>
            <a href="#brokerage" className="hover:text-amber-600 transition-colors whitespace-nowrap shrink-0">{t.navBrokerage}</a>
            <a href="#suppliers" className="hover:text-amber-600 transition-colors whitespace-nowrap shrink-0">{t.navSuppliers}</a>
            <a href="#articles" className="hover:text-amber-600 transition-colors whitespace-nowrap shrink-0">{t.navArticles}</a>
            <a href="#inquiry" className="hover:text-amber-600 transition-colors whitespace-nowrap shrink-0">{t.navInquiry}</a>
          </nav>

          {/* Zone 3: AI Agent Button + WhatsApp + Language Switcher + Primary CTA */}
          <div className="flex items-center gap-2.5 shrink-0">
            {/* AI Agent Trigger Button */}
            <button
              onClick={() => setAiModalOpen(true)}
              className="px-3.5 py-2 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-white text-xs font-bold rounded-xl transition-all shadow-md flex items-center gap-2 animate-pulse"
            >
              <Bot className="w-4 h-4" />
              <span>{t.aiAgentBtn}</span>
            </button>

            {/* Direct Email Button */}
            <a
              href="mailto:info@mojamaalnor.com"
              className="hidden lg:inline-flex items-center gap-2 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold rounded-xl transition-all shadow-sm"
              title="info@mojamaalnor.com"
            >
              <Mail className="w-4 h-4" />
              <span>Email</span>
            </a>

            {/* WhatsApp Quick Button */}
            <a
              href="https://wa.me/249919980435"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden md:inline-flex items-center gap-2 px-3 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition-all shadow-sm"
              title="WhatsApp: 00249919980435"
            >
              <MessageSquare className="w-4 h-4" />
              <span>WhatsApp</span>
            </a>

            {/* Fixed Language Switcher Dropdown */}
            <div className="relative">
              <button
                onClick={() => setLangDropdownOpen(!langDropdownOpen)}
                className="flex items-center gap-2 px-3 py-2 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-xl text-xs font-bold text-slate-800 transition-all shadow-sm"
              >
                <Languages className="w-4 h-4 text-amber-600" />
                <span>
                  {lang === 'zh' ? '中文' : lang === 'en' ? 'English' : 'العربية'}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
              </button>

              {langDropdownOpen && (
                <div className="absolute left-0 lg:left-auto lg:right-0 mt-2 w-48 bg-white border border-slate-200 rounded-xl shadow-xl py-2 z-50 text-slate-800">
                  <button
                    onClick={() => { setLang('zh'); setLangDropdownOpen(false); }}
                    className={`w-full text-left px-4 py-2.5 text-xs font-semibold hover:bg-amber-50 hover:text-amber-700 transition-colors flex items-center justify-between ${lang === 'zh' ? 'bg-amber-50 text-amber-700 font-bold' : ''}`}
                  >
                    <span>中文 (Simplified Chinese)</span>
                    {lang === 'zh' && <span className="text-amber-600">✓</span>}
                  </button>
                  <button
                    onClick={() => { setLang('en'); setLangDropdownOpen(false); }}
                    className={`w-full text-left px-4 py-2.5 text-xs font-semibold hover:bg-amber-50 hover:text-amber-700 transition-colors flex items-center justify-between ${lang === 'en' ? 'bg-amber-50 text-amber-700 font-bold' : ''}`}
                  >
                    <span>English (English)</span>
                    {lang === 'en' && <span className="text-amber-600">✓</span>}
                  </button>
                  <button
                    onClick={() => { setLang('ar'); setLangDropdownOpen(false); }}
                    className={`w-full text-right px-4 py-2.5 text-xs font-semibold hover:bg-amber-50 hover:text-amber-700 transition-colors flex items-center justify-between ${lang === 'ar' ? 'bg-amber-50 text-amber-700 font-bold' : ''}`}
                  >
                    {lang === 'ar' && <span className="text-amber-600">✓</span>}
                    <span>العربية (Arabic)</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-24 pb-36 overflow-hidden bg-slate-900 text-white">
        <div className="absolute inset-0 z-0 opacity-85">
          <img
            src="/src/assets/images/sudan_china_trade_hero_1796716792809.jpg"
            alt="China Africa Trade AI"
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/50 to-transparent" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-6">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-500/30 text-amber-400 text-xs font-medium mb-6">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{t.heroBadge}</span>
            </div>
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-6 leading-tight">
              {t.heroTitle}
            </h1>
            <p className="text-lg text-slate-300 mb-8 leading-relaxed">
              {t.heroDesc}
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <button
                onClick={() => setAiModalOpen(true)}
                className="px-6 py-3.5 bg-amber-600 hover:bg-amber-500 text-white font-bold rounded-xl transition-all shadow-lg shadow-amber-600/30 flex items-center gap-2"
              >
                <Bot className="w-5 h-5" />
                <span>{lang === 'ar' ? 'تحدث مع الوكیل الذكي AI' : lang === 'en' ? 'Chat with AI Agent' : '与 AI 智能顾问对话'}</span>
              </button>
              <a
                href="#gold"
                className="px-6 py-3.5 bg-white/10 backdrop-blur-md border border-white/20 text-white font-semibold rounded-xl hover:bg-white/20 transition-all flex items-center gap-2"
              >
                <Award className="w-4 h-4" />
                <span>{t.exploreBtn}</span>
              </a>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-16 pt-12 border-t border-white/10">
            <div>
              <div className="text-3xl font-bold text-amber-400 font-mono mb-1">100%</div>
              <div className="text-sm text-slate-400">{t.stat1}</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-amber-400 font-mono mb-1">$28.9M</div>
              <div className="text-sm text-slate-400">{t.stat2}</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-amber-400 font-mono mb-1">410+</div>
              <div className="text-sm text-slate-400">{t.stat3}</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-amber-400 font-mono mb-1">24/7</div>
              <div className="text-sm text-slate-400">{t.stat4}</div>
            </div>
          </div>
        </div>
      </section>

      {/* Gold Trading Offers Section (عروض تجارة الذهب) */}
      <section id="gold" className="py-24 bg-slate-900 text-white relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 text-amber-400 text-xs font-semibold mb-4">
              <Award className="w-4 h-4" />
              <span>{lang === 'ar' ? 'قسم الذهب المعتمد' : lang === 'en' ? 'Certified Gold Trading' : '苏丹认证黄金交易专区'}</span>
            </div>
            <h2 className="text-3xl font-bold tracking-tight mb-4">{t.goldSectionTitle}</h2>
            <p className="text-slate-400 text-sm leading-relaxed">{t.goldSectionDesc}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {data?.goldOffers?.map(offer => (
              <div key={offer.id} className="bg-slate-950 border border-slate-800 rounded-3xl p-8 flex flex-col justify-between shadow-xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-bl-full pointer-events-none" />
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="px-3 py-1 bg-amber-500/20 text-amber-400 rounded-full text-xs font-bold">{offer.purity}</span>
                    <span className="text-xs text-emerald-400 font-medium">✓ {offer.status}</span>
                  </div>
                  <h3 className="text-xl font-bold text-white mb-3">
                    {lang === 'ar' ? offer.titleAr : offer.titleZh}
                  </h3>
                  <div className="space-y-2 text-sm text-slate-300 mb-8">
                    <div className="flex justify-between py-2 border-b border-slate-900">
                      <span className="text-slate-500">{lang === 'ar' ? 'الوزن المتاح:' : 'Weight:'}</span>
                      <span className="font-mono font-bold text-white">{offer.weight}</span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-slate-900">
                      <span className="text-slate-500">{lang === 'ar' ? 'المنشأ / المصفاة:' : 'Origin:'}</span>
                      <span className="font-medium text-white">{offer.origin}</span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-slate-900">
                      <span className="text-slate-500">{lang === 'ar' ? 'السعر الأساسي:' : 'Price:'}</span>
                      <span className="font-mono text-amber-400 font-bold">{offer.pricePerKg}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <a
                    href="mailto:info@mojamaalnor.com?subject=Gold%20Trading%20Inquiry&body=I%20am%20interested%20in%20gold%20offer"
                    className="flex-1 py-3 bg-amber-600 hover:bg-amber-500 text-white font-semibold rounded-xl transition-all text-center text-xs flex items-center justify-center gap-2 shadow-md"
                  >
                    <Mail className="w-4 h-4" />
                    <span>{lang === 'ar' ? 'طلب عبر البريد (Email)' : 'Inquire via Email'}</span>
                  </a>
                  <a
                    href="https://wa.me/249919980435?text=Hello,%20I%20am%20interested%20in%20Gold%20Trading%20Offers"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-5 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl transition-all text-center text-xs flex items-center gap-1.5"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Verified Suppliers Directory */}
      <section id="suppliers" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 mb-4">{t.suppliersTitle}</h2>
            <p className="text-slate-600 text-sm">{t.suppliersDesc}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {data?.suppliers?.map(sup => (
              <div key={sup.id} className="bg-slate-50 border border-slate-200 rounded-3xl p-8 flex flex-col justify-between shadow-sm">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-semibold">{sup.country}</span>
                    {sup.verified && <span className="text-xs text-emerald-600 font-bold flex items-center gap-1">✓ Verified Supplier</span>}
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mb-2">{sup.name}</h3>
                  <div className="text-xs text-amber-600 font-semibold mb-3">{sup.sector}</div>
                  <p className="text-sm text-slate-600 leading-relaxed mb-6">{sup.description}</p>
                  <div className="text-xs text-slate-500 mb-6 bg-white p-3 rounded-xl border border-slate-200">
                    <strong>Products:</strong> {sup.products}
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-200 flex items-center gap-3">
                  <a
                    href={`mailto:${sup.contactEmail}`}
                    className="flex-1 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl text-center transition-all flex items-center justify-center gap-1.5"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Contact Email</span>
                  </a>
                  <a
                    href={`https://wa.me/${sup.whatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-xl text-center transition-all flex items-center gap-1.5"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Inquiry Form & Direct Contact Section */}
      <section id="inquiry" className="py-24 bg-slate-50 border-t border-slate-200">
        <div className="max-w-4xl mx-auto px-6">
          <div className="bg-slate-900 text-white rounded-3xl p-8 md:p-12 shadow-xl relative overflow-hidden mb-12">
            <div className="absolute right-0 top-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10">
              <div className="max-w-xl mb-8">
                <h2 className="text-3xl font-bold tracking-tight mb-4">{t.inquiryTitle}</h2>
                <p className="text-slate-300 text-sm leading-relaxed">{t.inquiryDesc}</p>
              </div>

              {inquirySubmitted ? (
                <div className="bg-emerald-900/50 border border-emerald-500/30 rounded-2xl p-8 text-center space-y-4">
                  <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto mb-2" />
                  <h3 className="text-xl font-bold text-white mb-2">{t.successTitle}</h3>
                  <p className="text-slate-300 text-sm">{t.successDesc}</p>
                  <a
                    href={`mailto:info@mojamaalnor.com?subject=RFQ%20from%20${encodeURIComponent(formData.name)}&body=${encodeURIComponent(formData.message)}`}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-amber-600 hover:bg-amber-500 text-white font-bold rounded-xl transition-all shadow-lg"
                  >
                    <Mail className="w-5 h-5" />
                    <span>{t.sendEmailBtn}</span>
                  </a>
                </div>
              ) : (
                <form onSubmit={handleSubmitInquiry} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-2">{t.nameLabel}</label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={e => setFormData({ ...formData, name: e.target.value })}
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-amber-500"
                        placeholder="e.g. Zhang Manager"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-2">{t.companyLabel}</label>
                      <input
                        type="text"
                        required
                        value={formData.company}
                        onChange={e => setFormData({ ...formData, company: e.target.value })}
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-amber-500"
                        placeholder="e.g. Global Trading Co."
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-2">{t.emailLabel}</label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={e => setFormData({ ...formData, email: e.target.value })}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-amber-500"
                      placeholder="example@company.com"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-2">{t.msgLabel}</label>
                    <textarea
                      rows={4}
                      required
                      value={formData.message}
                      onChange={e => setFormData({ ...formData, message: e.target.value })}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-amber-500"
                      placeholder="Specify product requirements, quantities, and target delivery port..."
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-4 bg-amber-600 hover:bg-amber-500 text-white font-semibold rounded-xl transition-all shadow-lg shadow-amber-600/30 flex items-center justify-center gap-2"
                  >
                    <Mail className="w-5 h-5" />
                    <span>{t.submitBtn}</span>
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Direct Contact Cards (WhatsApp & Email) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <a
              href="mailto:info@mojamaalnor.com"
              className="bg-white border border-slate-200 rounded-2xl p-6 flex items-center gap-4 hover:border-amber-500 transition-all group shadow-sm"
            >
              <div className="w-12 h-12 rounded-xl bg-amber-600 text-white flex items-center justify-center shrink-0 shadow-md group-hover:scale-105 transition-transform">
                <Mail className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs text-amber-600 font-semibold block mb-1">{t.emailText}</span>
                <span className="text-lg font-bold text-slate-900 font-mono" dir="ltr">info@mojamaalnor.com</span>
              </div>
            </a>

            <a
              href="https://wa.me/249919980435"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-white border border-slate-200 rounded-2xl p-6 flex items-center gap-4 hover:border-emerald-500 transition-all group shadow-sm"
            >
              <div className="w-12 h-12 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-md group-hover:scale-105 transition-transform">
                <MessageSquare className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs text-emerald-600 font-semibold block mb-1">{t.whatsappText}</span>
                <span className="text-lg font-bold text-slate-900 font-mono" dir="ltr">00249 91 998 0435</span>
              </div>
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-950 text-slate-400 py-12 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="text-center md:text-left">
            <div className="text-white font-bold text-lg mb-1">{t.brand}</div>
            <p className="text-xs text-slate-500">{t.footerCopy}</p>
            <div className="flex items-center gap-4 mt-3 text-xs text-slate-400 justify-center md:justify-start">
              <a href="mailto:info@mojamaalnor.com" className="flex items-center gap-1.5 hover:text-amber-400 transition-colors"><Mail className="w-3.5 h-3.5 text-amber-400" /> <span dir="ltr">info@mojamaalnor.com</span></a>
              <span>·</span>
              <a href="https://wa.me/249919980435" target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 hover:text-emerald-400 transition-colors"><MessageSquare className="w-3.5 h-3.5 text-emerald-400" /> <span dir="ltr">00249919980435</span></a>
            </div>
          </div>
          <div>
            <button
              onClick={onOpenAdminLogin}
              className="px-4 py-2 text-xs font-medium text-slate-400 bg-slate-900 border border-slate-800 rounded-lg hover:text-white hover:border-slate-700 transition-all flex items-center gap-2"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-amber-500" />
              <span>{t.adminLogin}</span>
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
