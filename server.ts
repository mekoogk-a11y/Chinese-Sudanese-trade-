import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import crypto from 'crypto';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || '',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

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
  type: 'voiceover' | 'banner' | 'video';
  dialect: string;
  scriptAr: string;
  scriptZh: string;
  status: 'active' | 'paused' | 'review';
  budget: string;
}

interface Subscription {
  id: string;
  clientName: string;
  companyName: string;
  plan: 'VIP贸易伙伴' | '高级黄金会员' | '基础企业版';
  status: 'active' | 'expired';
  expiresAt: string;
  amount: string;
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
  country: string; // 'China' | 'Sudan' | 'Africa'
  sector: string;
  description: string;
  products: string;
  contactEmail: string;
  whatsapp: string;
  verified: boolean;
  status: 'pending' | 'approved';
}

interface RFQ {
  id: string;
  clientName: string;
  companyName: string;
  country: string;
  productNeeded: string;
  quantity: string;
  targetBudget: string;
  status: 'pending' | 'quoted' | 'approved';
  createdAt: string;
}

// In-memory database state
let db = {
  settings: {
    siteNameZh: "中国-非洲智能贸易 AI 平台",
    siteNameAr: "منصة الصين وأفريقيا للتجارة الذكية AI",
    seoKeywords: "China Africa Trade, 苏丹黄金, 阿拉ビア胶, 智能贸易, AI代理",
    maintenanceMode: false,
    aiModel: "gemini-4-hydrogen"
  },
  suppliers: [
    {
      id: "sup-1",
      name: "北京中非重工制造集团 (Beijing China-Africa Heavy Industry)",
      country: "China",
      sector: "الآليات والمعدات الثقيلة / Heavy Machinery",
      description: "مجموعة رائدة في تصنيع الحفارات، الجرارات الزراعية، ومعدات البناء الموجهة لأسواق إفريقيا والسودان.",
      products: "حفارات، جرارات زراعية، آليات بناء",
      contactEmail: "info@china-africahvy.com",
      whatsapp: "00249919980435",
      verified: true,
      status: "approved"
    },
    {
      id: "sup-2",
      name: "شركة النيل الأزرق للإنتاج الزراعي والصمغ العربي",
      country: "Sudan",
      sector: "المنتجات الزراعية والأصماغ / Gum Arabic & Agriculture",
      description: "المصدر الأكبر للصمغ العربي الفاخر (هاشاب) والسمسم الأبيض والأحمر العضوي من قلب السودان.",
      products: "صمغ عربي هاشاب، سمسم أبيض، فول سوداني",
      contactEmail: "info@mojamaalnor.com",
      whatsapp: "00249919980435",
      verified: true,
      status: "approved"
    },
    {
      id: "sup-3",
      name: "شنتشن للطاقة الشمسية وأنظمة الطاقة المتجددة",
      country: "China",
      sector: "الطاقة المتجددة / Solar Energy",
      description: "تصنيع وتصدير ألواح الطاقة الشمسية عالية الكفاءة وأنظمة تخزين الطاقة للقرى والمشاريع الزراعية الإفريقية.",
      products: "ألواح شمسية، بطاريات ليثيوم، محولات طاقة",
      contactEmail: "solar@sz-powerchina.cn",
      whatsapp: "00249919980435",
      verified: true,
      status: "approved"
    }
  ] as Supplier[],
  rfqs: [
    {
      id: "rfq-1",
      clientName: "أحمد الفاتح",
      companyName: "شركة الخرطوم للتجارة الحديثة",
      country: "Sudan",
      productNeeded: "جرارات زراعية 120 حصان عدد 15",
      quantity: "15 وحدة",
      targetBudget: "$450,000",
      status: "quoted",
      createdAt: "2026-03-06"
    }
  ] as RFQ[],
  goldOffers: [
    {
      id: "gold-1",
      titleZh: "苏丹认证 99.99% 纯金标准金条",
      titleAr: "سبائك ذهب عيار 24 (99.99%) معتمدة من السودان",
      purity: "99.99% (24K)",
      weight: "1.0 kg / 12.5 kg",
      origin: "Sudan Central Gold Refineries (Khartoum)",
      pricePerKg: "LBMA Spot + $120 Premium",
      status: "Available / Immediate Escrow"
    },
    {
      id: "gold-2",
      titleZh: "矿山原生态 24K 高纯金颗粒与毛条",
      titleAr: "حبيبات وسبائك ذهب خام (24 قيراط) مباشرة من المناجم",
      purity: "98.5% - 99.5%",
      weight: "Custom Batch (5kg - 50kg)",
      origin: "Red Sea & Nile Mining Zones",
      pricePerKg: "LBMA Spot Discount Rate",
      status: "Secure Export Ready"
    }
  ] as GoldOffer[],
  brokeragePrograms: [
    {
      id: "prog-1",
      categoryZh: "新能源与太阳能光伏制造",
      categoryAr: "الطاقة المتجددة وأنظمة الطاقة الشمسية",
      descriptionZh: "直连中国顶级太阳能面板与储能电池制造厂，为非洲市场提供高性价比光伏电站与离网供电系统。",
      descriptionAr: "ربط مباشر مع أكبر مصانع الألواح الشمسية وبطاريات تخزين الطاقة في الصين لتوفير أنظمة طاقة متجددة وشبكات منزلية متكاملة للأسواق الأفريقية.",
      partnerFactories: "35+ Top Chinese Solar Plants",
      targetMarkets: "Sudan, East & Central Africa"
    },
    {
      id: "prog-2",
      categoryZh: "农业机械与重型工程设备",
      categoryAr: "الآليات الزراعية ومعدات الهندسة الثقيلة",
      descriptionZh: "对接中国领先农机、拖拉机与重型挖掘机制造厂，助力非洲农业现代化与矿业基础设施建设。",
      descriptionAr: "شراكة مع مصانع الجرارات والآليات الزراعية والحفارات الثقيلة الصينية لدعم التحديث الزراعي وتطوير البنية التحتية في أسواق أفريقيا.",
      partnerFactories: "50+ Certified Heavy Machineries",
      targetMarkets: "Sudan Agricultural Belts & Africa"
    }
  ] as BrokerageProgram[],
  articles: [
    {
      id: "art-1",
      titleAr: "آفاق التعاون التجاري بين السودان والصين في قطاع الصمغ العربي",
      contentAr: "يُعتبر الصمغ العربي السوداني الأفضل عالمياً، وتستورد الصين كميات ضخمة لتطبيقات الصناعات الغذائية والدوائية. تقدم منصتنا شراكات استراتيجية للمستثمرين الصينيين.",
      categoryAr: "اقتصاد وترابط",
      titleZh: "苏丹与中国在阿拉伯胶领域的经贸合作广阔前景",
      contentZh: "苏丹阿拉伯胶被誉为全球最佳品质，中国在食品和医药工业领域进口巨大。我们的平台为中国投资者提供战略合作伙伴关系与供应链对接。",
      categoryZh: "经济合作",
      status: "published",
      author: "أحمد محمد العبيد",
      createdAt: "2026-03-01",
      views: 1420
    }
  ] as Article[],
  ads: [
    {
      id: "ad-1",
      title: "إعلان تجاري حماسي للسمسم السوداني الفاخر",
      type: "voiceover",
      dialect: "عامية سودانية (حماسي)",
      scriptAr: "يا زول يا فنان! السمسم السوداني الأصلي وصل الصين! جودة تقطع الطاري، نقى وسمين ومليان بركة. اربط حزامك واطلب شحنتك الليلة!",
      scriptZh: "苏丹优质芝麻火热登陆中国！纯正品质，颗粒饱满，商机无限！",
      status: "active",
      budget: "$5,000"
    }
  ] as AdCampaign[],
  subscriptions: [
    {
      id: "sub-1",
      clientName: "张伟 (Zhang Wei)",
      companyName: "中苏农产品进出口有限公司",
      plan: "VIP贸易伙伴",
      status: "active",
      expiresAt: "2027-03-01",
      amount: "$12,000"
    }
  ] as Subscription[],
  sessions: new Map<string, string>()
};

async function startServer() {
  const app = express();
  app.use(express.json());

  const requireAdmin = (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const authHeader = req.headers.authorization;
    const sessionToken = req.headers['x-session-token'] as string;
    
    let user = null;
    if (sessionToken && db.sessions.has(sessionToken)) {
      user = db.sessions.get(sessionToken);
    } else if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      if (db.sessions.has(token)) {
        user = db.sessions.get(token);
      }
    }

    if (!user) {
      return res.status(401).json({ error: 'غير مصرح. يرجى تسجيل الدخول كمسؤول.' });
    }
    next();
  };

  // Admin Auth APIs
  app.post('/api/admin/login', (req, res) => {
    const { username, password } = req.body;
    if (username === 'admin' && password === 'sudan2026@admin') {
      const token = crypto.randomBytes(32).toString('hex');
      db.sessions.set(token, 'admin');
      return res.json({ success: true, token, role: 'Super Admin', name: 'مدير النظام العام' });
    }
    res.status(401).json({ success: false, error: 'اسم المستخدم أو كلمة المرور غير صحيحة' });
  });

  app.post('/api/admin/logout', (req, res) => {
    const token = req.headers['x-session-token'] as string || req.body.token;
    if (token) db.sessions.delete(token);
    res.json({ success: true });
  });

  app.get('/api/admin/check-session', (req, res) => {
    const token = req.headers['x-session-token'] as string;
    if (token && db.sessions.has(token)) {
      return res.json({ authenticated: true, user: 'admin', role: 'Super Admin' });
    }
    res.status(401).json({ authenticated: false });
  });

  // --- AI Smart Trade Agent API (`/api/ai/chat`) ---
  app.post('/api/ai/chat', async (req, res) => {
    const { message, language } = req.body; // language: 'ar' | 'en' | 'zh'
    try {
      const langPrompt = language === 'ar' 
        ? 'أنت وكيل تجارة ذكي لـ China-Africa Smart Trade AI. أجب باللغة العربية بمهنية واحترافية عالية لربط الشركات الصينية بالأسواق السودانية والإفريقية في تجارة الذهب، الصمغ العربي، الآليات، والطاقة الشمسية. تأكد دائماً من تضمين رقم الواتساب الرسمي (00249919980435) والبريد الإلكتروني الرسمي (info@mojamaalnor.com) في كل رد أو عرض موجه للشركات والمصانع الصينية أو العملاء.' 
        : language === 'en'
        ? 'You are the intelligent trade agent for China-Africa Smart Trade AI. Answer in English professionally, connecting Chinese enterprises with Sudanese and African markets for gold, gum arabic, machinery, and solar energy. Always include official WhatsApp: 00249919980435 and official Email: info@mojamaalnor.com in responses to Chinese companies and factories.'
        : '你是 China-Africa Smart Trade AI 的智能贸易代理。请用简体中文专业回答，连接中国企业与苏丹及非洲市场的黄金、阿拉伯胶、机械和太阳能贸易。在与中国公司和工厂沟通或报价时，请务必包含官方 WhatsApp: 00249919980435 和官方电邮: info@mojamaalnor.com。';

      const contextData = `
      Available Verified Suppliers: ${JSON.stringify(db.suppliers.filter(s => s.status === 'approved'))}
      Gold Trading Offers: ${JSON.stringify(db.goldOffers)}
      Brokerage Programs: ${JSON.stringify(db.brokeragePrograms)}
      Official Contact WhatsApp: 00249919980435
      Official Contact Email: info@mojamaalnor.com
      `;

      const prompt = `${langPrompt}\n\nContext & Data:\n${contextData}\n\nUser Question: ${message}`;

      let responseText = '';
      try {
        const response = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: prompt
        });
        responseText = response.text || '';
      } catch (e1) {
        try {
          const response2 = await ai.models.generateContent({
            model: 'gemini-3.1-flash-lite',
            contents: prompt
          });
          responseText = response2.text || '';
        } catch (e2) {
          responseText = '';
        }
      }

      const reply = responseText || (
        language === 'ar' 
          ? 'مرحباً بك! بصفتي وكيل China-Africa Smart Trade AI، يمكنني مساعدتك في تجارة الذهب المعتمد، الصمغ العربي، والوساطة مع المصانع الصينية. يرجى التواصل السريع عبر الواتساب 00249919980435 أو البريد info@mojamaalnor.com'
          : language === 'en'
          ? 'Welcome! As the China-Africa Smart Trade AI agent, I can assist you with certified gold trading, gum arabic, and Chinese factory brokerage. Please contact us via WhatsApp 00249919980435 or email info@mojamaalnor.com'
          : '欢迎！作为 China-Africa Smart Trade AI 代理，我可以协助您进行认证黄金交易、阿拉伯胶以及中国工厂中介对接。请通过 WhatsApp 00249919980435 或电邮 info@mojamaalnor.com 与我们联系。'
      );

      res.json({ success: true, reply });
    } catch (err: any) {
      console.error('AI Chat Error:', err);
      const fallbackReply = language === 'ar' 
        ? 'مرحباً بك! بصفتي وكيل China-Africa Smart Trade AI، يمكنني مساعدتك في تجارة الذهب المعتمد، الصمغ العربي، والوساطة مع المصانع الصينية. يرجى التواصل السريع عبر الواتساب 00249919980435 أو البريد info@mojamaalnor.com'
        : language === 'en'
        ? 'Welcome! As the China-Africa Smart Trade AI agent, I can assist you with certified gold trading, gum arabic, and Chinese factory brokerage. Please contact us via WhatsApp 00249919980435 or email info@mojamaalnor.com'
        : '欢迎！作为 China-Africa Smart Trade AI 代理，我可以协助您进行认证黄金交易、阿拉伯胶以及中国工厂中介对接。请通过 WhatsApp 00249919980435 或电邮 info@mojamaalnor.com 与我们联系。';

      res.json({ success: true, reply: fallbackReply });
    }
  });

  // --- Supplier & RFQ Public APIs ---
  app.get('/api/public/suppliers', (req, res) => {
    res.json(db.suppliers.filter(s => s.status === 'approved'));
  });

  app.post('/api/public/rfq', (req, res) => {
    const { clientName, companyName, country, productNeeded, quantity, targetBudget } = req.body;
    const newRfq: RFQ = {
      id: `rfq-${Date.now()}`,
      clientName: clientName || '',
      companyName: companyName || '',
      country: country || 'Sudan',
      productNeeded: productNeeded || '',
      quantity: quantity || '',
      targetBudget: targetBudget || '',
      status: 'pending',
      createdAt: new Date().toISOString().split('T')[0]
    };
    db.rfqs.unshift(newRfq);
    res.json({ success: true, rfq: newRfq });
  });

  // --- Admin APIs ---
  app.get('/api/admin/suppliers', requireAdmin, (req, res) => res.json(db.suppliers));
  app.post('/api/admin/suppliers', requireAdmin, (req, res) => {
    const sup = { id: `sup-${Date.now()}`, ...req.body, status: 'approved', verified: true };
    db.suppliers.unshift(sup);
    res.json(sup);
  });
  app.delete('/api/admin/suppliers/:id', requireAdmin, (req, res) => {
    db.suppliers = db.suppliers.filter(s => s.id !== req.params.id);
    res.json({ success: true });
  });

  app.get('/api/admin/rfqs', requireAdmin, (req, res) => res.json(db.rfqs));
  app.put('/api/admin/rfqs/:id', requireAdmin, (req, res) => {
    const rfq = db.rfqs.find(r => r.id === req.params.id);
    if (rfq) {
      if (req.body.status) rfq.status = req.body.status;
    }
    res.json(rfq);
  });

  app.get('/api/admin/articles', requireAdmin, (req, res) => res.json(db.articles));
  app.post('/api/admin/articles', requireAdmin, (req, res) => {
    const newArticle: Article = {
      id: `art-${Date.now()}`,
      titleAr: req.body.titleAr || '',
      contentAr: req.body.contentAr || '',
      categoryAr: req.body.categoryAr || 'عام',
      titleZh: '',
      contentZh: '',
      categoryZh: 'General',
      status: 'pending_translation',
      author: 'مدير النظام',
      createdAt: new Date().toISOString().split('T')[0],
      views: 0
    };
    db.articles.unshift(newArticle);
    res.json(newArticle);
  });
  app.delete('/api/admin/articles/:id', requireAdmin, (req, res) => {
    db.articles = db.articles.filter(a => a.id !== req.params.id);
    res.json({ success: true });
  });

  app.post('/api/admin/translate', requireAdmin, async (req, res) => {
    const { articleId, titleAr, contentAr } = req.body;
    try {
      const prompt = `Translate to Simplified Chinese (zh-CN) for China-Africa trade. Return JSON with "titleZh" and "contentZh".\nTitle: ${titleAr}\nContent: ${contentAr}`;
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: { responseMimeType: 'application/json' }
      });
      const parsed = JSON.parse(response.text || '{}');
      if (articleId) {
        const article = db.articles.find(a => a.id === articleId);
        if (article) {
          article.titleZh = parsed.titleZh || article.titleAr;
          article.contentZh = parsed.contentZh || article.contentAr;
          article.status = 'translated';
        }
      }
      res.json({ success: true, ...parsed });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // --- AI Trending Investment Article Generator ---
  app.post('/api/admin/generate-investment-article', requireAdmin, async (req, res) => {
    const { topic } = req.body;
    try {
      const prompt = `أنت خبير إقتصادي دولي ومحسّن محركات البحث SEO لـ China-Africa Smart Trade AI.
قم بتأليف مقال ترند حصري واحترافي باللغة العربية يشجع على الاستثمار في السودان ودول أفريقيا (التركيز على: ${topic || 'فرص الذهب، الصمغ العربي، الطاقة الشمسية، والتجارة الدولية'}).
يجب أن يكون المقال ثرياً بالمعلومات الاقتصادية، ومناسباً للظهور كترند في محركات بحث قوقل (Google News & SEO Trending).
أجب بصيغة JSON فقط تحتوي على الحقول:
- titleAr (العنوان بالعربية)
- contentAr (المقال الكامل بالعربية)
- titleZh (العنوان بالصينية المبسطة zh-CN)
- contentZh (المقال الكامل بالصينية المبسطة zh-CN)
- category (الفئة)`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: { responseMimeType: 'application/json' }
      });

      const parsed = JSON.parse(response.text || '{}');
      const newArticle: Article = {
        id: `art-${Date.now()}`,
        titleAr: parsed.titleAr || 'فرص استثمارية كبرى في السودان وإفريقيا',
        contentAr: parsed.contentAr || 'مقال تحليلي شامل عن فرص الاستثمار...',
        categoryAr: parsed.category || 'استثمار وترند',
        titleZh: parsed.titleZh || '苏丹与非洲投资机遇分析',
        contentZh: parsed.contentZh || '苏丹与非洲投资机遇分析...',
        categoryZh: 'Investment Trend',
        status: 'published',
        author: 'China-Africa AI Trade Agent',
        createdAt: new Date().toISOString().split('T')[0],
        views: 450
      };

      db.articles.unshift(newArticle);
      res.json({ success: true, article: newArticle });
    } catch (err: any) {
      console.error('AI Article Gen Error:', err);
      res.status(500).json({ error: err.message });
    }
  });

  app.get('/api/admin/analytics', requireAdmin, (req, res) => {
    res.json({
      totalVisitorsZh: 52400,
      monthlyTradeVolume: "$28.9M",
      activePartners: 412,
      pendingRfqs: db.rfqs.filter(r => r.status === 'pending').length,
      approvedSuppliers: db.suppliers.filter(s => s.status === 'approved').length,
      revenue: "$210,000"
    });
  });

  // --- PUBLIC WEBSITE APIs ---
  app.get('/api/public/content', (req, res) => {
    const published = db.articles
      .filter(a => a.status === 'published' || a.status === 'translated')
      .map(a => ({
        id: a.id,
        title: a.titleZh || a.titleAr,
        content: a.contentZh || a.contentAr,
        category: a.categoryZh || a.categoryAr,
        date: a.createdAt,
        views: a.views
      }));
    res.json({
      siteName: db.settings.siteNameZh,
      articles: published,
      goldOffers: db.goldOffers,
      brokeragePrograms: db.brokeragePrograms,
      suppliers: db.suppliers.filter(s => s.status === 'approved'),
      announcement: "欢迎来到 China–Africa Smart Trade AI 平台 | 智能经贸撮合与中非供应链枢纽"
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  const port = process.env.PORT || 3000;
  app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
  });
}

startServer();
