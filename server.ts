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

// In-memory database state
let db = {
  settings: {
    siteNameZh: "苏丹-中国经贸数字桥梁",
    siteNameAr: "جسر التجارة الرقمي بين السودان والصين",
    seoKeywords: "苏丹黄金, 阿拉ビア胶, 芝麻, 经贸合作, 中苏友谊, 黄金交易",
    maintenanceMode: false,
    aiModel: "gemini-4-hydrogen"
  },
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
    },
    {
      id: "prog-3",
      categoryZh: "电子科技与智能通信设备",
      categoryAr: "التكنولوجيا الإلكترونية ومعدات الاتصالات الذكية",
      descriptionZh: "为非洲本土批发商与运营商直采中国高品质智能终端、通信基站设备与家用电器。",
      descriptionAr: "توفير الهواتف الذكية، معدات الاتصالات، والأجهزة المنزلية الذكية للموزعين والمشغلين في الأسواق الأفريقية مباشرة من المصانع الصينية.",
      partnerFactories: "80+ Electronics Manufacturers",
      targetMarkets: "Pan-African Distribution Networks"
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
    },
    {
      id: "art-2",
      titleAr: "تصدير السمسم السوداني الفاخر إلى الأسواق الصينية الكبرى",
      contentAr: "يشهد السمسم السوداني الأبيض والأحمر إقبالاً منقطع النظير في الأسواق الآسيوية والصينية بفضل نقاوته وجودته العالية.",
      categoryAr: "زراعة وتصدير",
      titleZh: "优质苏丹芝麻出口中国各大市场",
      contentZh: "凭借极高的纯度和优良品质，苏丹白芝麻和红芝麻在亚洲及中国市场备受青睐。平台全程保障贸易清关与物流对接。",
      categoryZh: "农业贸易",
      status: "published",
      author: "عمر الفكي",
      createdAt: "2026-03-04",
      views: 890
    },
    {
      id: "art-3",
      titleAr: "مستقبل الاستثمار في قطاع التعدين والذهب بين الخرطوم وبكين",
      contentAr: "فرص واعدة للشركات الصينية للاستثمار في التعدين المستدام والتقنيات الحديثة لاستخراج الذهب والمعادن النفيسة في السودان.",
      categoryAr: "استثمار ومعادن",
      titleZh: "喀土穆与北京间矿业及黄金投资的未来",
      contentZh: "中国企业在苏丹可持续采矿及贵金属开采现代技术领域拥有广阔的投资机遇。双边合作正迈向全新高度。",
      categoryZh: "矿业投资",
      status: "published",
      author: "د. فاطمة حسن",
      createdAt: "2026-03-05",
      views: 2150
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

  app.get('/api/admin/articles', requireAdmin, (req, res) => {
    res.json(db.articles);
  });

  app.post('/api/admin/articles', requireAdmin, (req, res) => {
    const { titleAr, contentAr, categoryAr, author } = req.body;
    const newArticle: Article = {
      id: `art-${Date.now()}`,
      titleAr: titleAr || '',
      contentAr: contentAr || '',
      categoryAr: categoryAr || 'عام',
      titleZh: '',
      contentZh: '',
      categoryZh: 'General',
      status: 'pending_translation',
      author: author || 'مدير النظام',
      createdAt: new Date().toISOString().split('T')[0],
      views: 0
    };
    db.articles.unshift(newArticle);
    res.json(newArticle);
  });

  app.put('/api/admin/articles/:id', requireAdmin, (req, res) => {
    const { id } = req.params;
    const { titleAr, contentAr, categoryAr, titleZh, contentZh, categoryZh, status } = req.body;
    const article = db.articles.find(a => a.id === id);
    if (!article) return res.status(404).json({ error: 'المقال غير موجود' });

    if (titleAr !== undefined) article.titleAr = titleAr;
    if (contentAr !== undefined) article.contentAr = contentAr;
    if (categoryAr !== undefined) article.categoryAr = categoryAr;
    if (titleZh !== undefined) article.titleZh = titleZh;
    if (contentZh !== undefined) article.contentZh = contentZh;
    if (categoryZh !== undefined) article.categoryZh = categoryZh;
    if (status !== undefined) article.status = status;

    res.json(article);
  });

  app.delete('/api/admin/articles/:id', requireAdmin, (req, res) => {
    const { id } = req.params;
    db.articles = db.articles.filter(a => a.id !== id);
    res.json({ success: true });
  });

  app.post('/api/admin/translate', requireAdmin, async (req, res) => {
    const { articleId, titleAr, contentAr } = req.body;
    try {
      const prompt = `你是一位专业的阿拉伯语到简体中文（zh-CN）翻译专家，专精于中苏经贸、农业、黄金交易及工业合作。请将以下阿拉伯语文章准确、流畅、专业地翻译成简体中文。
仅返回纯JSON格式，包含字段 "titleZh" 和 "contentZh"。

标题: ${titleAr}
正文: ${contentAr}`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: { responseMimeType: 'application/json' }
      });

      const textResult = response.text || '{}';
      let parsed = { titleZh: '', contentZh: '' };
      try {
        parsed = JSON.parse(textResult);
      } catch (e) {
        parsed = { titleZh: titleAr, contentZh: contentAr };
      }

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
      console.error('Translation error:', err);
      res.status(500).json({ error: 'فشل الترجمة: ' + err.message });
    }
  });

  app.post('/api/admin/voiceover', requireAdmin, async (req, res) => {
    const { productTopic } = req.body;
    try {
      const prompt = `أنت خبير إعلانات محترف بالعامية السودانية الحماسية.
المطلوب: كتابة نص إعلاني تجاري حماسي بصوت رجل سوداني أصيل للترويج للمنتج: "${productTopic || 'تجارة الذهب والمنتجات السودانية'}" الموجه إلى السوق الصيني والأفريقي، مع ترجمته للصينية المبسطة (zh-CN).
أجب بصيغة JSON تحتوي على: voiceoverAr, translationZh, audioTone, durationSeconds.`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: { responseMimeType: 'application/json' }
      });

      const result = JSON.parse(response.text || '{}');
      res.json({ success: true, ...result });
    } catch (err: any) {
      res.json({
        success: true,
        voiceoverAr: "يا زول يا بطل! دهب السودان الصافي وصل الأسواق العالمية بجودة تقطع الطاري! استثمر وثق تجارتك الليلة معنا!",
        translationZh: "苏丹纯正黄金与大宗商品火热开启，助您的全球贸易蒸蒸日上！",
        audioTone: "رجل، نبرة حماسية قوية وفخورة",
        durationSeconds: 30
      });
    }
  });

  app.get('/api/admin/ads', requireAdmin, (req, res) => res.json(db.ads));
  app.get('/api/admin/subscriptions', requireAdmin, (req, res) => res.json(db.subscriptions));
  app.get('/api/admin/settings', requireAdmin, (req, res) => res.json(db.settings));
  app.get('/api/admin/analytics', requireAdmin, (req, res) => {
    res.json({
      totalVisitorsZh: 48200,
      monthlyTradeVolume: "$24.6M",
      activePartners: 390,
      pendingTranslations: db.articles.filter(a => a.status === 'pending_translation').length,
      publishedArticles: db.articles.filter(a => a.status === 'published' || a.status === 'translated').length,
      revenue: "$185,000"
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
      announcement: "欢迎来到苏丹-中国数字桥梁 | 黄金交易专区与中非工业制造中介撮合计划正式上线"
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
