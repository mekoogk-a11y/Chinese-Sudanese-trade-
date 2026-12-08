import React, { useEffect, useState } from 'react';
import { ArrowRight, Globe, ShieldCheck, Sparkles, CheckCircle2, Languages, ChevronDown, Phone, Mail, MessageSquare, Award, Briefcase, Factory, Send } from 'lucide-react';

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

interface PublicData {
  siteName: string;
  articles: Article[];
  goldOffers: GoldOffer[];
  brokeragePrograms: BrokerageProgram[];
  announcement: string;
}

interface PublicWebsiteProps {
  onOpenAdminLogin: () => void;
}

type LangType = 'zh' | 'en' | 'ar';

const translations = {
  zh: {
    brand: '苏丹-中国经贸数字桥梁',
    subtitle: 'Sudan-China Digital Bridge',
    navAbout: '平台优势',
    navGold: '黄金交易专区',
    navBrokerage: '中非工业中介计划',
    navCommodities: '核心特产',
    navArticles: '经贸资讯',
    navInquiry: '商务对接',
    ctaInquiry: '立即咨询合作',
    heroBadge: '中苏友谊深度经贸与供应链枢纽',
    heroTitle: '连接苏丹优质资源与中国数字大市场',
    heroDesc: '汇聚苏丹顶级阿拉伯胶、优质芝麻、稀有矿产与黄金资源。为中国进口商与投资者提供一站式贸易撮合、清关物流与数字供应链保障。',
    exploreBtn: '探索核心特产',
    contactBtn: '联系商务代表',
    stat1: '天然直采原产地',
    stat2: '季度撮合交易额',
    stat3: '中苏认证VIP会员',
    stat4: '双语专业清关支持',
    goldSectionTitle: '苏丹认证黄金交易与大宗贵金属专区',
    goldSectionDesc: '提供经LBMA及苏丹矿业部严格认证的24K高纯度黄金标准条与矿山原金直采服务，全程担保交易与安全出口。',
    brokerageSectionTitle: '中国制造工厂与非洲市场商业中介计划',
    brokerageSectionDesc: '架起中国顶尖工业制造厂与非洲庞大消费与基建市场的直连桥梁。消除中间环节，提供全方位贸易撮合与清关担保。',
    commoditiesTitle: '苏丹核心战略商品与出口优势',
    commoditiesDesc: '依托得天独厚的自然地理优势，向中国市场源源不断输送世界级高品质原料。',
    articlesTitle: '经贸资讯与最新动态',
    articlesDesc: '实时掌握中苏经贸合作前沿资讯、政策解读与展会信息。',
    inquiryTitle: '开启您的中苏贸易与合作之旅',
    inquiryDesc: '无论您是寻找黄金现货、优质阿拉伯胶、芝麻进口，还是开展中非工业中介合作，我们的双语专业团队随时为您服务。',
    nameLabel: '您的姓名 / 称呼',
    companyLabel: '公司名称',
    emailLabel: '电子邮箱或联系方式',
    msgLabel: '合作需求详情',
    submitBtn: '提交商务咨询并通过电邮发送',
    successTitle: '咨询已成功提交并准备好电邮发送！',
    successDesc: '点击下方按钮将直接通过您的电邮客户端发送至官方邮箱: info@mojamaalnor.com',
    sendEmailBtn: '立即打开电邮客户端发送 (Email)',
    whatsappText: 'WhatsApp 快速直连',
    emailText: '官方客服邮箱',
    adminLogin: '管理员登录 (لوحة تحكم المسؤول)',
    footerCopy: '© 2026 Sudan-China Trade Platform. All rights reserved.'
  },
  en: {
    brand: 'Sudan-China Digital & Trade Bridge',
    subtitle: 'Connecting Resources & Markets',
    navAbout: 'Advantages',
    navGold: 'Gold Trading',
    navBrokerage: 'China-Africa Brokerage',
    navCommodities: 'Commodities',
    navArticles: 'Trade News',
    navInquiry: 'Business Inquiry',
    ctaInquiry: 'Inquire Now',
    heroBadge: 'Sudan-China Economic & Supply Chain Hub',
    heroTitle: 'Connecting Sudan’s Premium Resources with China’s Digital Market',
    heroDesc: 'Featuring premium Sudanese gum arabic, high-grade sesame, rare minerals, and gold. Providing end-to-end trade matching, logistics, and digital supply chain assurance.',
    exploreBtn: 'Explore Commodities',
    contactBtn: 'Contact Representatives',
    stat1: 'Direct Origin Sourcing',
    stat2: 'Quarterly Trade Volume',
    stat3: 'Verified VIP Partners',
    stat4: '24/7 Bilingual Customs Support',
    goldSectionTitle: 'Certified Sudanese Gold Trading & Precious Metals Hub',
    goldSectionDesc: 'Offering LBMA and Sudanese Ministry of Mines certified 24K high-purity gold bullion and direct raw gold mining supply with secure escrow and export guarantees.',
    brokerageSectionTitle: 'China Manufacturing Factory & African Market Brokerage Program',
    brokerageSectionDesc: 'Bridging top-tier Chinese manufacturing plants directly with growing African consumer and infrastructure markets, eliminating middlemen and providing escrow security.',
    commoditiesTitle: 'Sudanese Strategic Commodities & Export Advantages',
    commoditiesDesc: 'Leveraging exceptional natural geographic advantages to deliver world-class high-quality raw materials to the Chinese market.',
    articlesTitle: 'Trade News & Latest Updates',
    articlesDesc: 'Stay informed on the latest bilateral trade insights, policy interpretations, and exhibition news.',
    inquiryTitle: 'Start Your Sudan-China Trade Journey',
    inquiryDesc: 'Whether you are seeking gold spot trading, agricultural commodities, or factory brokerage, our bilingual team is ready to assist you.',
    nameLabel: 'Your Name / Title',
    companyLabel: 'Company Name',
    emailLabel: 'Email or Contact Info',
    msgLabel: 'Cooperation Details',
    submitBtn: 'Submit Inquiry & Prepare Email',
    successTitle: 'Inquiry Prepared for Email Delivery!',
    successDesc: 'Click the button below to send your inquiry directly via email to: info@mojamaalnor.com',
    sendEmailBtn: 'Send via Email Client (mailto)',
    whatsappText: 'WhatsApp Direct Chat',
    emailText: 'Official Support Email',
    adminLogin: 'Admin Login (لوحة تحكم المسؤول)',
    footerCopy: '© 2026 Sudan-China Trade Platform. All rights reserved.'
  },
  ar: {
    brand: 'الجسر الرقمي التجاري بين السودان والصين',
    subtitle: 'ربط الموارد والأسواق',
    navAbout: 'المميزات',
    navGold: 'تجارة الذهب',
    navBrokerage: 'الوساطة الصناعية',
    navCommodities: 'المنتجات',
    navArticles: 'الأخبار',
    navInquiry: 'التواصل',
    ctaInquiry: 'استفسر الآن',
    heroBadge: 'محور التجارة وسلاسل الإمداد بين السودان والصين',
    heroTitle: 'ربط الموارد السودانية الفاخرة بالأسواق الصينية والعالمية',
    heroDesc: 'نقدم عروض تجارة الذهب المعتمدة، أجود أنواع الصمغ العربي والسمسم، وبرنامج الوساطة التجارية المباشرة بين المصانع الصينية والأسواق الإفريقية.',
    exploreBtn: 'استكشف المنتجات',
    contactBtn: 'تواصل مع ممثلينا',
    stat1: 'مصدر مباشر من المناشئ',
    stat2: 'حجم التبادل التجاري الفصلي',
    stat3: 'شركاء معتمدون VIP',
    stat4: 'دعم جمركي ثنائي 24/7',
    goldSectionTitle: 'عروض تجارة الذهب المعتمدة والسبائك النقية',
    goldSectionDesc: 'نوفر سبائك ذهب عيار 24 (99.99%) معتمدة من المركز السوداني لتنقية الذهب والمناجم، مع ضمانات الاعتماد الدولي والبيع الآمن والتصدير القانوني.',
    brokerageSectionTitle: 'برنامج الوساطة التجارية بين المصانع الصينية والأسواق الإفريقية',
    brokerageSectionDesc: 'نربط المصانع الصينية الرائدة (طاقة شمسية، آليات ثقيلة، إلكترونيات، وتكنولوجيا) مباشرة بالأسواق والموزعين في إفريقيا والسودان لضمان أفضل الأسعار والجودة.',
    commoditiesTitle: 'السلع الاستراتيجية ومزايا التصدير السودانية',
    commoditiesDesc: 'الاستفادة من المزايا الجغرافية الطبيعية لتوصيل أجود المواد الخام العالمية إلى السوق الصيني.',
    articlesTitle: 'الأخبار التجارية وآخر المستجدات',
    articlesDesc: 'تابع أحدث رؤى التبادل التجاري الثنائي، تفسيرات السياسات، وأخبار المعارض.',
    inquiryTitle: 'ابدأ رحلة التجارة والتعاون بين السودان والصين',
    inquiryDesc: 'سواء كنت مهتماً بشراء الذهب المعتمد، أو الاستفادة من برنامج الوساطة بين المصانع الصينية والأسواق الأفريقية، فريقنا المتخصص يقدم لك الدعم الكامل وتفعيل التواصل الفوري.',
    nameLabel: 'اسمك / اللقب',
    companyLabel: 'اسم الشركة',
    emailLabel: 'البريد الإلكتروني الخاص بك',
    msgLabel: 'تفاصيل التعاون المطلوب (تجارة ذهب / وساطة مصانع / استيراد)',
    submitBtn: 'تجهيز وإرسال الاستفسار عبر البريد الإلكتروني',
    successTitle: 'تم حفظ استفسارك وتجهيز البريد الإلكتروني بنجاح!',
    successDesc: 'انقر على الزر أدناه لفتح تطبيق البريد الإلكتروني وإرسال رسالتك مباشرة إلى البريد الرسمي: info@mojamaalnor.com',
    sendEmailBtn: 'إرسال مباشر عبر البريد الإلكتروني (info@mojamaalnor.com)',
    whatsappText: 'تواصل مباشر عبر الواتساب',
    emailText: 'البريد الإلكتروني الرسمي',
    adminLogin: 'تسجيل دخول المشرف (لوحة التحكم)',
    footerCopy: '© 2026 منصة التجارة بين السودان والصين. جميع الحقوق محفوظة.'
  }
};

export default function PublicWebsite({ onOpenAdminLogin }: PublicWebsiteProps) {
  const [data, setData] = useState<PublicData | null>(null);
  const [loading, setLoading] = useState(true);
  const [lang, setLang] = useState<LangType>('zh'); // Default to Chinese
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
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

  const handleSubmitInquiry = (e: React.FormEvent) => {
    e.preventDefault();
    setInquirySubmitted(true);
    // Construct mailto link
    const subject = encodeURIComponent(`استفسار تجاري جديد من المنصة: ${formData.name} - ${formData.company}`);
    const body = encodeURIComponent(`الاسم: ${formData.name}\nالشركة: ${formData.company}\nالبريد: ${formData.email}\n\nالرسالة:\n${formData.message}`);
    window.location.href = `mailto:info@mojamaalnor.com?subject=${subject}&body=${body}`;
  };

  return (
    <div 
      dir={lang === 'ar' ? 'rtl' : 'ltr'} 
      className={`min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-amber-500 selection:text-white ${lang === 'ar' ? 'font-arabic' : ''}`}
    >
      {/* Fixed Sticky Header & Language Switcher Bar */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200 px-6 py-3.5 shadow-sm">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-6">
          {/* Zone 1: Brand Wordmark */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-600 flex items-center justify-center text-white font-bold text-xl shadow-sm">
              {lang === 'ar' ? 'س' : lang === 'en' ? 'S' : '苏'}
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
            <a href="#commodities" className="hover:text-amber-600 transition-colors whitespace-nowrap shrink-0">{t.navCommodities}</a>
            <a href="#articles" className="hover:text-amber-600 transition-colors whitespace-nowrap shrink-0">{t.navArticles}</a>
            <a href="#inquiry" className="hover:text-amber-600 transition-colors whitespace-nowrap shrink-0">{t.navInquiry}</a>
          </nav>

          {/* Zone 3: Email + WhatsApp + Language Switcher + Primary CTA */}
          <div className="flex items-center gap-2.5 shrink-0">
            {/* Direct Email Button */}
            <a
              href="mailto:info@mojamaalnor.com"
              className="hidden lg:inline-flex items-center gap-2 px-3 py-2 bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold rounded-xl transition-all shadow-sm"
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

            <a
              href="#inquiry"
              className="hidden sm:inline-flex px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-xl hover:bg-slate-800 transition-all shadow-sm whitespace-nowrap shrink-0"
            >
              {t.ctaInquiry}
            </a>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-20 pb-32 overflow-hidden bg-slate-950 text-white">
        <div className="absolute inset-0 z-0 opacity-40">
          <img
            src="/src/assets/images/sudan_china_trade_hero_1796716792809.jpg"
            alt="Sudan-China Trade"
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent" />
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
              <a
                href="#gold"
                className="px-6 py-3 bg-amber-600 text-white font-semibold rounded-xl hover:bg-amber-500 transition-all shadow-lg shadow-amber-600/20 flex items-center gap-2"
              >
                <Award className="w-4 h-4" />
                <span>{lang === 'ar' ? 'عروض تجارة الذهب' : lang === 'en' ? 'Gold Offers' : '黄金交易专区'}</span>
              </a>
              <a
                href="#brokerage"
                className="px-6 py-3 bg-white/10 backdrop-blur-md border border-white/20 text-white font-semibold rounded-xl hover:bg-white/20 transition-all flex items-center gap-2"
              >
                <Factory className="w-4 h-4" />
                <span>{lang === 'ar' ? 'وساطة المصانع الصينية' : lang === 'en' ? 'Factory Brokerage' : '中非工业中介计划'}</span>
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
              <div className="text-3xl font-bold text-amber-400 font-mono mb-1">$24.6M</div>
              <div className="text-sm text-slate-400">{t.stat2}</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-amber-400 font-mono mb-1">390+</div>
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
                    href="mailto:info@mojamaalnor.com?subject=Gold%20Trading%20Inquiry&body=I%20am%20interested%20in%20gold%20offer:%20"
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

      {/* China-Africa Commercial Brokerage Program (برنامج الوساطة التجارية بين المصانع الصينية والأسواق الإفريقية) */}
      <section id="brokerage" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold mb-4">
              <Factory className="w-4 h-4" />
              <span>{lang === 'ar' ? 'برنامج الوساطة الصناعية' : lang === 'en' ? 'Factory Brokerage Program' : '中非工业制造中介撮合计划'}</span>
            </div>
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 mb-4">{t.brokerageSectionTitle}</h2>
            <p className="text-slate-600 text-sm leading-relaxed">{t.brokerageSectionDesc}</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {data?.brokeragePrograms?.map(prog => (
              <div key={prog.id} className="bg-slate-50 border border-slate-200 rounded-3xl p-8 flex flex-col justify-between hover:border-emerald-500/50 transition-all shadow-sm">
                <div>
                  <div className="w-12 h-12 rounded-2xl bg-emerald-600/10 text-emerald-600 flex items-center justify-center font-bold mb-6">
                    <Factory className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 mb-3">
                    {lang === 'ar' ? prog.categoryAr : prog.categoryZh}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed mb-6">
                    {lang === 'ar' ? prog.descriptionAr : prog.descriptionZh}
                  </p>
                </div>

                <div className="space-y-3 pt-4 border-t border-slate-200 text-xs text-slate-500">
                  <div className="flex justify-between">
                    <span>{lang === 'ar' ? 'المصانع الشريكة:' : 'Partner Plants:'}</span>
                    <span className="font-semibold text-slate-800">{prog.partnerFactories}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>{lang === 'ar' ? 'الأسواق المستهدفة:' : 'Target Markets:'}</span>
                    <span className="font-semibold text-slate-800">{prog.targetMarkets}</span>
                  </div>
                  <a
                    href="mailto:info@mojamaalnor.com?subject=Factory%20Brokerage%20Program%20Inquiry"
                    className="w-full mt-4 py-3 bg-amber-600 hover:bg-amber-500 text-white font-semibold rounded-xl transition-all text-center block flex items-center justify-center gap-2"
                  >
                    <Mail className="w-4 h-4" />
                    <span>{lang === 'ar' ? 'طلب وساطة عبر البريد' : 'Request via Email'}</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Core Commodities Showcase */}
      <section id="commodities" className="py-24 bg-slate-50 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 mb-4">{t.commoditiesTitle}</h2>
            <p className="text-slate-600">{t.commoditiesDesc}</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
            {/* Card 1 */}
            <div className="bg-white border border-slate-200 rounded-2xl p-8 flex flex-col justify-between shadow-sm">
              <div>
                <div className="w-full h-48 rounded-xl overflow-hidden mb-6 bg-slate-200">
                  <img
                    src="/src/assets/images/arabian_gum_sesame_product_1796716792817.jpg"
                    alt="Arabian Gum"
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="text-xs text-amber-600 font-semibold mb-2">Global Origin · Top Raw Material</div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">苏丹天然阿拉伯胶 (Gum Arabic)</h3>
                <p className="text-sm text-slate-600 leading-relaxed mb-6">
                  苏丹是非洲最大的阿拉伯胶生产国，占全球出口量的70%以上。广泛应用于食品饮料、医药制造与高端化工。
                </p>
              </div>
              <div className="flex items-center justify-between text-xs text-slate-500 pt-4 border-t border-slate-200">
                <span>Purity: 99.8%</span>
                <span>Export: 120k Tons</span>
              </div>
            </div>

            {/* Card 2 */}
            <div className="bg-white border border-slate-200 rounded-2xl p-8 flex flex-col justify-between shadow-sm">
              <div>
                <div className="w-full h-48 rounded-xl overflow-hidden mb-6 bg-slate-200">
                  <img
                    src="/src/assets/images/arabian_gum_sesame_product_1796716792817.jpg"
                    alt="Sudanese Sesame"
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="text-xs text-amber-600 font-semibold mb-2">High Oil Content · Premium Sesame</div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">高加소白芝麻与红芝麻</h3>
                <p className="text-sm text-slate-600 leading-relaxed mb-6">
                  苏丹白芝麻以颗粒饱满、香味浓郁、含油量高著称，在中国及亚洲高端芝麻油及食品加工市场享有极高声誉。
                </p>
              </div>
              <div className="flex items-center justify-between text-xs text-slate-500 pt-4 border-t border-slate-200">
                <span>Oil Content: 52%+</span>
                <span>Direct Port Delivery</span>
              </div>
            </div>

            {/* Card 3 */}
            <div className="bg-white border border-slate-200 rounded-2xl p-8 flex flex-col justify-between shadow-sm">
              <div>
                <div className="w-full h-48 rounded-xl overflow-hidden mb-6 bg-slate-200 flex items-center justify-center bg-slate-900 text-amber-400 font-bold text-2xl">
                  Mining & Gold
                </div>
                <div className="text-xs text-amber-600 font-semibold mb-2">Strategic Investment · Exploration</div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">黄金与稀有金属勘探开发</h3>
                <p className="text-sm text-slate-600 leading-relaxed mb-6">
                  苏丹拥有丰富的黄金及多种稀有矿产资源。平台为中国大型矿业集团提供合规投资咨询、许可协助与技术合作。
                </p>
              </div>
              <div className="flex items-center justify-between text-xs text-slate-500 pt-4 border-t border-slate-200">
                <span>Compliance Assured</span>
                <span>Government Backing</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Articles / News Feed */}
      <section id="articles" className="py-24 bg-white border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-16">
            <div>
              <h2 className="text-3xl font-bold tracking-tight text-slate-900 mb-4">{t.articlesTitle}</h2>
              <p className="text-slate-600">{t.articlesDesc}</p>
            </div>
          </div>

          {loading ? (
            <div className="text-center py-12 text-slate-500">Loading professional insights...</div>
          ) : data?.articles && data.articles.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {data.articles.map(article => (
                <article key={article.id} className="bg-slate-50 border border-slate-200 rounded-2xl p-6 flex flex-col justify-between shadow-sm">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-slate-500 mb-3">
                      <span>{article.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{article.date}</span>
                      <span aria-hidden="true">·</span>
                      <span>Views {article.views}</span>
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 mb-3 leading-snug">{article.title}</h3>
                    <p className="text-sm text-slate-600 line-clamp-3 leading-relaxed mb-6">{article.content}</p>
                  </div>
                  <div className="pt-4 border-t border-slate-200 flex items-center justify-between">
                    <span className="text-xs font-medium text-amber-600">Official Release</span>
                    <span className="text-xs text-slate-400">Verified & Published</span>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-slate-500">No public articles available.</div>
          )}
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
                    href={`mailto:info@mojamaalnor.com?subject=Inquiry%20from%20${encodeURIComponent(formData.name)}&body=${encodeURIComponent(formData.message)}`}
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
                      placeholder="Please specify gold trading interest or factory brokerage requirements..."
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
