/* YuanSwap Mini App — v2 premium redesign (2026-12-06).
   REAL model — no fake balances, no fake sellers, no invented numbers.
   Pricing / caps / masking UNCHANGED from v1 (design rebuild only):
   Tiers (DZD per ¥1): <¥1,000 -> 40.80; ¥1,000-¥4,999 -> 40.50; ¥5,000+ -> 40.30.
   Caps: ¥5,000/order, 200,000 DZD/day, new users ¥2,000 until 3 trades.
   PROMO v3 (2026-12-06, corrected): TRIAL ORDER = ¥1 FREE, REPEATABLE.
   Each REFERRAL (new user joins via your link) earns ONE free ¥1 order
   (worth 40 DZD at the company rate) — no one-ever limit, no payment
   condition to activate. Promo wording ("trial order" / "طلب تجريبي")
   is the promo's own wording — the PLATFORM itself is never presented
   as a test version.
   USD rate 1 USD = 6.67 CNY (snapshot 2026-12-05, provisional until the admin confirms).
   MASKING RULE: The admin's payment details are the literal placeholder "XXXX".
   QR top-up: The admin's payment QR is a labelled PLACEHOLDER in the HTML —
   never a real or invented payment QR. User QR uploads are attached to the
   order for the admin to read (no automatic decoding is claimed).
   Design: Binance convert tiles + Bitget live-quote countdown + BitMart
   gold-gradient hero. Icons: custom inline SVG sprite (no emoji in UI). */
(function () {
  "use strict";

  /* ---------- constants (unchanged from v1) ---------- */
  var TIER_SMALL = 40.80;    // < ¥1,000
  var TIER_MID = 40.50;       // ¥1,000 - ¥4,999
  var TIER_BIG = 40.30;       // ¥5,000+
  var TRIAL_MAX_CNY = 1;      // trial order = ¥1 free per credit (repeatable)
  var REFERRAL_REWARD_DZD = 40; // per successful referral
  var SITE_URL = "https://yuanswap.github.io/yuanswap-miniapp";
  var MAX_ORDER_CNY = 5000;
  var DAILY_LIMIT_DZD = 200000;
  var NEW_USER_MAX_CNY = 2000;
  var TAKER_FEE_RATE = 0.005; // 0.5%, min 50 / max 500 DZD; maker 0%
  var TAKER_FEE_MIN = 50;
  var TAKER_FEE_MAX = 500;
  var COMPANY_STOCK_CNY = null; // unset until the admin confirms real stock — never invent
  var STORE_KEY = "yuanswap_real_v1";

  var RAILS = {
    alipay: { ar: "Alipay", en: "Alipay" },
    wechat: { ar: "WeChat Pay", en: "WeChat Pay" },
    bank: { ar: "بنك صيني", en: "Chinese bank" },
  };
  var RAIL_FIELDS = {
    alipay: ["alipayId", "alipayName"],
    wechat: ["wechatId", "wechatName"],
    bank: ["bankName", "bankAccount", "bankBankName", "bankSwift", "bankCnaps"],
  };

  var USD_CNY_RATE = 6.67;      // 1 USD = 6.67 CNY, mid-market snapshot 2026-12-05
  var USD_RATE_CONFIRMED = false; // provisional until the admin confirms the USD rail
  var USDT_TRC20_ADDRESS = "XXXX"; // masked placeholder — the admin provides the real address
  var ADMIN_BARIDIMOB = "XXXX";   // masked placeholder — the admin provides the real number
  var ADMIN_CCP_RIP = "XXXX";     // masked placeholder — the admin provides the real RIP

  var RAIL_PAYOUT_STAGE = {
    alipay: ["دفع اليوان إلى Alipay", "CNY sent to Alipay"],
    wechat: ["دفع اليوان إلى WeChat Pay", "CNY sent to WeChat Pay"],
    bank: ["دفع اليوان إلى الحساب البنكي الصيني", "CNY sent to the Chinese bank account"],
  };
  var PAY_STEP = {
    DZD: ["ادفع الدينار (BaridiMob/CCP)", "Pay the DZD (BaridiMob/CCP)"],
    USD: ["ادفع بالدولار (USDT TRC20)", "Pay in USD (USDT TRC20)"],
  };

  /* 6 stages — direct top-up (pending accept -> pay -> proof -> complete) */
  var TOPUP_STAGES = [
    "بانتظار قبول admin — تأكيد مخزون اليوان",
    "ادفع الدينار (BaridiMob/CCP)",
    "ارفع إثبات الدفع (لقطة / رقم العملية)",
    "admin يؤكد وصول الدينار",
    "دفع اليوان إلى Alipay",
    "مكتمل — الإيصال",
  ];
  var P2P_STAGES = [
    "إنشاء/مطابقة — السعر مقفل 30 دقيقة",
    "دفع المشتري الدينار إلى الضمان",
    "تأكيد الضمان (admin)",
    "دفع البائع اليوان إلى Alipay المشتري",
    "تأكيد الاستلام — الإفراج عن الدينار",
    "التقييم (نجوم + تعليق)",
  ];

  var tg = (window.Telegram && window.Telegram.WebApp) || null;
  if (tg) { try { tg.ready(); tg.expand(); } catch (e) { /* outside Telegram */ } }

  function $(id) { return document.getElementById(id); }
  function fmt(n) { return Number(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function fmtInt(n) { return Number(n).toLocaleString("en-US"); }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function haptic(kind) {
    try {
      if (tg && tg.HapticFeedback) {
        if (kind === "impact") tg.HapticFeedback.impactOccurred("medium");
        else if (kind === "success") tg.HapticFeedback.notificationOccurred("success");
        else tg.HapticFeedback.selectionChanged();
      }
    } catch (e) { /* haptics unavailable */ }
  }
  function svgIcon(name, cls) { return '<svg class="ic ' + (cls || "ic-sm") + '"><use href="#i-' + name + '"/></svg>'; }

  /* ---------- i18n (Arabic first, English toggle) ---------- */
  var STRINGS = {
    ar: {
      nav_home: "الرئيسية", nav_market: "السوق", nav_topup: "اشحن", nav_orders: "طلباتي",
      nav_agents: "الوكلاء", nav_more: "المزيد",
      nav_feed: "الخلاصة", nav_create: "انشر إعلاناً", nav_close: "إغلاق",
      brand_sub: "سوق اليوان P2P · الجزائر",
      real_note: "نسخة حقيقية — طلباتك تصل إلى admin مباشرة، والدفع دينار حقيقي (BaridiMob/CCP) أو دولار (USDT TRC20)، واليوان يصل إلى حساب الاستلام الذي تختاره (Alipay / WeChat Pay / بنك صيني).",
      ticker_company: "الشركة", ticker_p2p: "أفضل P2P", ticker_ref: "المرجع",
      ticker_src: "لقطة أسعار حقيقية",
      mq_1: "¥1 = 40.50 دج · سعر الشركة",
      mq_2: "أفضل P2P: 40.20 دج/¥",
      mq_3: "المرجع: 39.35–40.68",
      mq_4: "طلب تجريبي مجاني ¥1 — كل إحالة = ¥1 مجاني",
      mq_5: "ادفع بالدينار عبر BaridiMob / CCP — واستلم اليوان على Alipay أو WeChat Pay أو بنك صيني",
      mq_6: "الضمان: الدينار عند admin حتى وصول اليوان",
      hero_label: "سعر اليوم — ¥1 =", hero_cur: "دج", hero_sub: "الشركة · سعر مثبّت 30 دقيقة · إلغاء مجاني قبل الدفع",
      cta_topup: "اشحن يوان", cta_market: "سوق P2P",
      trial_title: "طلب تجريبي مجاني ¥1 — كل إحالة = ¥1",
      trial_text: "جرّب الخدمة بلا مخاطرة: كل إحالة ناجحة تمنحك طلباً تجريبياً ¥1 مجانياً (بقيمة 40 دج) — بلا حد، وكلما دعوت أكثر حصلت على أكثر. admin يتحمّل التكلفة كعرض تعريفي.",
      trial_cta: "ابدأ طلبك التجريبي",
      trial_credits: "لديك {n} طلب تجريبي مجاني ¥1 — ابدأ طلبك الآن.",
      trial_no_credits: "لا طلبات تجريبية بعد — ادعُ صديقاً عبر رابطك: كل إحالة = طلب تجريبي ¥1 مجاني (بقيمة 40 دج).",
      trial_how: "كيف تحصل عليه؟ كل شخص ينضم عبر رابطك = طلب تجريبي ¥1 مجاني لك (بقيمة 40 دج) — بلا حد وبلا شروط دفع.",
      trial_share_ref: "شارك رابط الإحالة",
      trial_share_site: "شارك رابط الموقع",
      trial_refs: "إحالات ناجحة: {n} · طلبات تجريبية مجانية: {r}",
      trial_shared: "تمت مشاركة الرابط — شكراً لنشرك YuanSwap!",
      trial_share_no_code: "افتح التطبيق من داخل تيليغرام أولاً لعرض رابط الإحالة الخاص بك — أو شارك رابط الموقع.",
      wallet_referral: "رصيدك التجريبي: {r} × ¥1 مجاني (بقيمة {v} دج) — 40 دج لكل إحالة",
      invite_title: "ادعُ أصدقاءك",
      invite_text: "كل صديق ينضم عبر رابطك = طلب تجريبي ¥1 مجاني لك (بقيمة 40 دج) — بلا حد. شارك رابطك في كل مكان.",
      invite_share: "شارك رابط الدعوة",
      invite_ideas_title: "أفكار سهلة للترويج",
      invite_idea_1: "شارك رابطك مع عائلتك وأصدقائك في تيليغرام وواتساب.",
      invite_idea_2: "انشر بطاقة السعر اليومية من تبويب الخلاصة — السعر يجذب الانتباه.",
      invite_idea_3: "كل إحالة ناجحة تظهر في رصيدك التجريبي فوراً — تابع تقدّمك هنا.",
      footer_promo: "شارك YuanSwap مع أصدقائك — كل إحالة = طلب تجريبي ¥1 مجاني (بقيمة 40 دج).",
      wallet_title: "محفظتي", wallet_hint: "أرصدتك هنا 0 حتى تكمل أول طلب — اليوان يصل مباشرة إلى حساب الاستلام الذي تختاره (Alipay / WeChat Pay / بنك صيني)، والدينار لا يُحفظ هنا.",
      wallet_received: "يوان مستلم حتى الآن: ", wallet_orders: "طلبات مكتملة: ",
      counters_title: "السوق الآن", counter_orders: "طلبات مكتملة", counter_volume: "يوان منقول", counter_time: "متوسط التنفيذ",
      counters_best_buy: "أفضل شراء P2P", counters_best_sell: "أفضل بيع P2P",
      counters_hint: "0 طلبات مكتملة — كن الأول. لا أرقام مختلقة أبداً.",
      escrow_title: "الضمان — يُقال نصاً",
      escrow_text: "الضمان: admin (الجزائر) يحمل مبلغ الدينار في حسابه حتى تأكيد وصول اليوان. ليس بنكاً ولا شركة مرخّصة ولا وسيطاً محايداً بالمعنى القانوني — بل شخص معلوم يمكن الوصول إليه ومحاسبته.",
      faq_title: "الأسئلة الشائعة",
      faq_q1: "كيف يعمل الشحن المباشر؟", faq_a1: "تطلب المبلغ وتختار قناة الاستلام (Alipay أو WeChat Pay أو بنك صيني) وعملة الدفع (دينار أو دولار)، يقبل admin الطلب بعد تأكيد مخزون اليوان، تدفع (BaridiMob/CCP للدينار، USDT TRC20 للدولار) وترفع إثبات الدفع، فيصل اليوان إلى حساب الاستلام الذي اخترته في الجزائر. بلا حد أدنى، والحد الأقصى ¥5,000 للطلب الواحد.",
      faq_q2: "من يدير YuanSwap هنا؟", faq_a2: "يديره admin من الجزائر — شحن مباشر وسوق P2P. للدعم: راسل admin عبر البوت.",
      faq_q3: "هل المال هنا حقيقي؟", faq_a3: "نعم — هذه نسخة حقيقية: الطلبات تصل إلى admin، والدفع دينار حقيقي (أو دولار USDT TRC20)، واليوان يصل إلى حساب الاستلام الذي اخترته فعلاً. لا ترسل مالاً إلا بعد قبول admin للطلب وظهور بيانات الدفع في البوت.",
      faq_q4: "ما هي حدود الطلب؟", faq_a4: "بلا حد أدنى — اطلب بأي مبلغ. الحد الأقصى ¥5,000 للطلب (≈ 200,000 دج) و200,000 دج في اليوم. المستخدم الجديد: ¥2,000 للطلب حتى 3 صفقات مكتملة.",
      faq_q5: "ما هو الطلب التجريبي المجاني ¥1؟", faq_a5: "مع كل إحالة ناجحة تحصل على طلب تجريبي ¥1 مجاني (بقيمة 40 دج) — بلا حد وبلا شروط دفع. شارك رابط الإحالة الخاص بك؛ عندما ينضم شخص عبر رابطك يُضاف طلب تجريبي ¥1 مجاني إلى رصيدك. إن كان طلبك أكبر من ¥1، تدفع الفرق فقط بالسعر العادي. admin يتحمّل التكلفة كعرض تعريفي.",
      scam_title: "مركز مكافحة الاحتيال",
      scam_1: "لن نطلب منك أبداً كلمة سر Alipay أو رمز تحقق أو عبارة استرداد.",
      scam_2: "لا تدفع أبداً للبائع مباشرة — الدينار يذهب لحساب الضمان (admin) فقط.",
      scam_3: "تأكد دائماً أن البوت هو @YuanSwapbot بالضبط.",
      scam_4: "لا توجد «رسوم تحرير» ولا «دفعة ثانية» — أي طلب كهذا احتيال.",
      scam_5: "شككت في شيء؟ تواصل مع admin في البوت.",
      topup_title: "شحن مباشر — ادفع بالدينار أو الدولار، واستلم يوان",
      topup_sub: "ثلاث خطوات فقط — بلا تعقيد، وبالدينار من BaridiMob أو CCP.",
      step_1: "المبلغ", step_2: "قناة الاستلام", step_3: "الدفع",
      next_hint: "ماذا بعد؟ تكتب المبلغ ← تختار أين يصلك اليوان ← ترسل الطلب، يقبله admin، تدفع بالدينار، ويصلك اليوان.",
      tier_small: "أقل من ¥1,000", tier_hint: "السعر يتغيّر تلقائياً حسب المبلغ. كل إحالة = طلب تجريبي ¥1 مجاني (بقيمة 40 دج).",
      tier_tag_1: "البداية", tier_tag_2: "الأكثر شيوعاً", tier_tag_3: "أفضل سعر",
      pay_currency_label: "عملة الدفع — بأي عملة تدفع؟",
      pay_dzd: "دينار DZD — BaridiMob / CCP", pay_usd: "دولار USD — USDT (TRC20)",
      usd_rail_note: "مسار الدولار قيد التأكيد من admin — الخيار الافتراضي USDT (TRC20)، والعنوان XXXX حتى يؤكده admin. سعر الدولار المرجعي: 1 USD = ‏6.67 CNY (لقطة 2026-12-05) — السعر النهائي يثبّته admin عند قبول الطلب.",
      conv_from: "تدفع", conv_to: "تستلم",
      conv_pay_hint: "اكتب المبلغ — أو اختر مبلغاً سريعاً بالأسفل",
      conv_receive_on: "على", conv_rate: "السعر:", conv_fee: "رسوم 0 دج",
      conv_lock: "السعر مثبّت 30 دقيقة", conv_free_tag: "طلب تجريبي مجاني ¥1",
      quick_dzd: "مبالغ سريعة بالدينار", quick_cny: "مبالغ سريعة باليوان",
      dir_cny: "أكتب باليوان CNY", dir_pay: "أكتب بالدينار DZD", dir_pay_usd: "أكتب بالدولار USD",
      rail_label: "قناة الاستلام — أين يصلك اليوان؟",
      rail_alipay: "Alipay", rail_wechat: "WeChat Pay", rail_bank: "بنك صيني",
      rail_alipay_sub: "حساب Alipay", rail_wechat_sub: "حساب WeChat", rail_bank_sub: "حساب بنكي",
      topup_amount: "المبلغ باليوان (¥)", topup_alipay: "حساب Alipay المستلم (ID أو رقم الهاتف)",
      topup_name: "الاسم الحقيقي على حساب Alipay", topup_calc: "اعرض السعر",
      topup_wechat: "حساب WeChat Pay المستلم (WeChat ID أو رقم الهاتف)",
      topup_wechat_name: "الاسم الحقيقي على حساب WeChat",
      topup_bank_name: "الاسم القانوني لصاحب الحساب البنكي",
      topup_bank_account: "رقم الحساب البنكي",
      topup_bank_bank: "اسم البنك",
      topup_bank_swift: "SWIFT / BIC",
      topup_bank_cnaps: "CNAPS (رمز المقاصة الصيني)",
      topup_start: "أرسل الطلب إلى admin",
      qr_dest_label: "أو قدّم حسابك برمز QR",
      qr_dest_hint: "امسح رمز حسابك بالكاميرا أو ارفع صورته — نرسله مع الطلب ليقرأه admin عند التأكيد.",
      qr_scan: "امسح رمز QR", qr_upload: "ارفع صورة الرمز",
      qr_attached: "تم إرفاق رمز QR الخاص بك",
      pay_method_label: "طريقة الدفع بالدينار — اختر كيف تدفع",
      pay_method_baridimob_hint: "حوّل من تطبيق BaridiMob",
      pay_method_ccp_hint: "حوّل من تطبيق CCP",
      pay_method_qr: "امسح رمز QR",
      pay_method_qr_hint: "امسح رمز الدفع بالكاميرا",
      qr_placeholder_badge: "رمز مؤقت — يُضاف قريباً",
      qr_placeholder_text: "هذا رمز للعرض فقط ولا يُمسح. سيضيف admin رمز BaridiMob / CCP الحقيقي هنا — امسحه من تطبيق BaridiMob أو CCP عندها للدفع مباشرة.",
      pay_baridimob_line: "رقم BaridiMob:", pay_ccp_line: "CCP RIP:",
      pc_title: "بطاقة السعر الشفافة", pc_rate: "السعر", pc_pay: "تدفع", pc_receive: "تستلم",
      pc_tier: "الفئة", pc_pay_via: "الدفع", pc_fee: "الرسوم", pc_margin: "هامش الشركة",
      pc_note: "السعر مثبّت 30 دقيقة · إلغاء مجاني قبل الدفع · أو ادفع بمسح رمز QR في خطوة الدفع",
      track_title: "تتبّع الطلب",
      track_note: "يؤكد admin الطلب في محادثة البوت (@YuanSwapbot) بعد التحقق من مخزون اليوان — لا تدفع أي دينار قبل ظهور بيانات الدفع هناك.",
      pay_details_title: "بيانات الدفع — تُستبدل بالقيم الحقيقية عندما يجهّزها admin",
      pay_details_usd_flag: "— مسار الدولار قيد التأكيد من admin.",
      pay_details_hint: "لا ترسل أي مبلغ قبل أن يؤكد admin الطلب وتظهر بيانات الدفع الحقيقية في البوت.",
      receipt_share: "شارك الإيصال",
      market_title: "سوق P2P — شراء وبيع اليوان",
      market_buy: "شراء يوان", market_sell: "بيع يوان",
      filter_cheapest: "الأرخص أولاً", filter_all: "الكل",
      market_note: "الترتيب بالسعر دائماً. عرض الشركة مثبّت في الأعلى وموسوم بوضوح. السوق يبدأ فارغاً بصدق — الإعلانات هنا حقيقية فقط.",
      market_create: "انشر إعلاناً",
      market_empty: "لا توجد إعلانات بعد — كن أول من ينشر إعلاناً في السوق.",
      market_escrow: "الضمان: المشتري يحوّل الدينار إلى حساب admin (BaridiMob/CCP) — لا إلى البائع مباشرة أبداً. يُفرج عنه بعد تأكيد وصول اليوان أو تلقائياً بعد ساعتين بلا نزاع.",
      create_title: "إنشاء إعلان P2P", create_sell: "أبيع يواناً", create_buy: "أشتري يواناً",
      create_price: "السعر (دج / ¥1)", create_amount: "الكمية المتاحة (¥)",
      create_min: "الحد الأدنى للصفقة (¥)", create_max: "الحد الأقصى للصفقة (¥)",
      create_ref: "السعر المرجعي اليوم: الشركة 40.50 · نطاق Binance P2P ‏39.35–40.68 · رسم المنفّذ 0.5% (50–500 دج)، الصانع 0%.",
      create_publish: "انشر إعلاني",
      orders_title: "طلباتي", orders_all: "الكل", orders_active: "نشطة", orders_done: "مكتملة",
      orders_empty: "لا توجد طلبات بعد — اطلب من تبويب الشحن أو السوق. طلباتك الحقيقية تظهر هنا مع التتبّع.",
      agents_title: "الإحالة والوكلاء", agents_code: "كودي الخاص", agents_copy: "نسخ رابط الإحالة",
      agents_code_hint: "افتح التطبيق من داخل تيليغرام لعرض كود الإحالة الخاص بك.",
      agents_stats: "إحالاتي (أرقام حقيقية فقط)", agents_invited: "مدعوون", agents_active: "أكملوا أول طلب", agents_earned: "مكافأة مستحقة",
      agents_levels: "المستويات: كل إحالة = طلب تجريبي ¥1 مجاني (بقيمة 40 دج) · نشط (10 مدعوين) 150 دج + 0.1% لـ 90 يوماً · وكيل (50 مدعواً + موافقة admin) 0.3% حجم + 200 دج/نشط.",
      agents_board: "لوحة المتصدرين (أسبوعية)",
      agents_board_empty: "لا متصدرين بعد — تُعرض هنا أرقام حقيقية فقط من السجلّ. لا أرقام مختلقة أبداً.",
      agents_apply: "قدّم كوكيل", agents_apply_text: "وكلاء التسويق (أفراد وشركات) يجلبون المستخدمين مقابل عمولة. admin يوافق على كل وكيل فردياً.",
      agents_apply_btn: "قدّم طلب وكيل",
      agents_rules: "قواعد الوكيل: ممنوع الوعود الكاذبة («اربح»، «مضمون 100%»)، ممنوع الرسائل الجماعية العشوائية، ممنوع انتحال صفة الشركة. مخالفة واحدة مثبتة = إيقاف العمولة + إلغاء الوكالة.",
      feed_title: "الخلاصة — الطلبات العامة", feed_card: "بطاقة السعر اليومية — قابلة للمشاركة",
      feed_share: "شارك بطاقة اليوم",
      feed_list: "خلاصة الطلبات العامة",
      feed_empty: "لا طلبات عامة بعد — تُنشر هنا الطلبات بموافقة صريحة من أصحابها فقط (الاسم الأول + أول حرف فقط). كن الأول.",
      feed_receipts: "سجلّ الإيصالات العام",
      feed_receipts_empty: "أرقام طلبات متسلسلة (YS-0001…) مع الحالة والمبلغ — بلا أسماء. لا طلبات بعد.",
      footer_1: "يديره admin — الجزائر",
      footer_2: "Mini App حقيقية — النسخة الجديدة · استضافة GitHub Pages: YuanSwap.github.io/yuanswap-miniapp",
    },
    en: {
      nav_home: "Home", nav_market: "Market", nav_topup: "Top up", nav_orders: "My orders",
      nav_agents: "Agents", nav_more: "More",
      nav_feed: "Feed", nav_create: "Post an ad", nav_close: "Close",
      brand_sub: "CNY P2P market · Algeria",
      real_note: "Real version — your orders go straight to the admin; payment is real DZD (BaridiMob/CCP) or USD (USDT TRC20), and CNY arrives in the payout account you choose (Alipay / WeChat Pay / Chinese bank).",
      ticker_company: "Company", ticker_p2p: "Best P2P", ticker_ref: "Reference",
      ticker_src: "real price snapshot",
      mq_1: "¥1 = 40.50 DZD · Company rate",
      mq_2: "Best P2P: 40.20 DZD/¥",
      mq_3: "Reference: 39.35–40.68",
      mq_4: "Free ¥1 trial order — every referral earns ¥1 free",
      mq_5: "Pay in DZD via BaridiMob / CCP — receive CNY on Alipay, WeChat Pay or a Chinese bank",
      mq_6: "Escrow: your DZD stays with the admin until the CNY arrives",
      hero_label: "Today's rate — ¥1 =", hero_cur: "DZD", hero_sub: "Company · price locked 30 min · free cancel before payment",
      cta_topup: "Top up CNY", cta_market: "P2P Market",
      trial_title: "Free ¥1 trial order — every referral earns ¥1",
      trial_text: "Try the service risk-free: every successful referral earns you one free ¥1 trial order (worth 40 DZD) — no limit, the more you invite, the more you get. The admin covers the cost as an introductory offer.",
      trial_cta: "Start your trial order",
      trial_credits: "You have {n} free ¥1 trial orders — start your order now.",
      trial_no_credits: "No trial orders yet — invite a friend through your link: every referral = one free ¥1 trial order (worth 40 DZD).",
      trial_how: "How do you earn it? Everyone who joins through your link = one free ¥1 trial order for you (worth 40 DZD) — no limit, no payment conditions.",
      trial_share_ref: "Share referral link",
      trial_share_site: "Share site link",
      trial_refs: "Successful referrals: {n} · free trial orders: {r}",
      trial_shared: "Link shared — thank you for spreading YuanSwap!",
      trial_share_no_code: "Open the app from inside Telegram first to see your referral link — or share the site link.",
      wallet_referral: "Your trial balance: {r} × ¥1 free (worth {v} DZD) — 40 DZD per referral",
      invite_title: "Invite your friends",
      invite_text: "Every friend who joins through your link = one free ¥1 trial order for you (worth 40 DZD) — no limit. Share your link everywhere.",
      invite_share: "Share invite link",
      invite_ideas_title: "Easy promotion ideas",
      invite_idea_1: "Share your link with family and friends on Telegram and WhatsApp.",
      invite_idea_2: "Post the daily price card from the Feed tab — the rate catches attention.",
      invite_idea_3: "Every successful referral shows in your trial balance right away — track your progress here.",
      footer_promo: "Share YuanSwap with your friends — every referral = one free ¥1 trial order (worth 40 DZD).",
      wallet_title: "My wallet", wallet_hint: "Your balances here are 0 until your first completed order — CNY goes straight to the payout account you choose (Alipay / WeChat Pay / Chinese bank), and no DZD is held here.",
      wallet_received: "CNY received so far: ", wallet_orders: "Completed orders: ",
      counters_title: "Market now", counter_orders: "Completed orders", counter_volume: "CNY moved", counter_time: "Avg. execution",
      counters_best_buy: "Best P2P buy", counters_best_sell: "Best P2P sell",
      counters_hint: "0 completed orders — be the first. No invented numbers, ever.",
      escrow_title: "Escrow — stated in full",
      escrow_text: "Escrow: The admin (Algeria) holds the DZD amount in their account until CNY arrival is confirmed. Not a bank, not a licensed company, not a neutral escrow in the legal sense — a known person you can reach and hold accountable.",
      faq_title: "FAQ",
      faq_q1: "How does direct top-up work?", faq_a1: "You place the order, pick a payout rail (Alipay, WeChat Pay or Chinese bank) and a pay currency (DZD or USD), the admin accepts it after confirming CNY stock, you pay (BaridiMob/CCP for DZD, USDT TRC20 for USD) and upload payment proof, and CNY arrives in the payout account you chose in Algeria. No minimum; max ¥5,000 per order.",
      faq_q2: "Who runs YuanSwap here?", faq_a2: "Run by the admin from Algeria — direct top-ups and a P2P market. Support: message the admin in the bot.",
      faq_q3: "Is the money here real?", faq_a3: "Yes — this is the real version: orders go to the admin, payment is real DZD (or USD via USDT TRC20), and CNY really arrives in the payout account you chose. Never send money before the admin accepts the order and payment details appear in the bot.",
      faq_q4: "What are the order limits?", faq_a4: "No minimum — order any amount. Max ¥5,000 per order (≈ 200,000 DZD) and 200,000 DZD per day. New users: ¥2,000 per order until 3 completed trades.",
      faq_q5: "What is the free ¥1 trial order?", faq_a5: "With every successful referral you earn one free ¥1 trial order (worth 40 DZD) — no limit and no payment conditions. Share your referral link; when someone joins through it, one free ¥1 trial order is added to your balance. If your order is larger than ¥1, you pay only the difference at the normal price. The admin covers the cost as an introductory offer.",
      scam_title: "Anti-scam centre",
      scam_1: "We will never ask for your Alipay password, verification code or recovery phrase.",
      scam_2: "Never pay the seller directly — DZD goes to the escrow account (the admin) only.",
      scam_3: "Always check the bot is exactly @YuanSwapbot.",
      scam_4: "There is no «release fee» and no «second payment» — any such request is a scam.",
      scam_5: "Something looks off? Contact the admin in the bot.",
      topup_title: "Direct top-up — pay in DZD or USD, receive CNY",
      topup_sub: "Just three steps — no hassle, pay in DZD via BaridiMob or CCP.",
      step_1: "Amount", step_2: "Payout rail", step_3: "Payment",
      next_hint: "What happens next? Enter the amount → pick where the CNY goes → send the order, the admin accepts it, you pay in DZD, and the CNY arrives.",
      tier_small: "Under ¥1,000", tier_hint: "Price changes automatically with the amount. Every referral = one free ¥1 trial order (worth 40 DZD).",
      tier_tag_1: "Starter", tier_tag_2: "Most popular", tier_tag_3: "Best rate",
      pay_currency_label: "Pay currency — how do you pay?",
      pay_dzd: "DZD — BaridiMob / CCP", pay_usd: "USD — USDT (TRC20)",
      usd_rail_note: "The USD rail is pending the admin's confirmation — the default option is USDT (TRC20), address XXXX until the admin confirms it. Reference USD rate: 1 USD = 6.67 CNY (snapshot 2026-12-05) — The admin fixes the final rate when accepting the order.",
      conv_from: "You pay", conv_to: "You receive",
      conv_pay_hint: "Enter the amount — or pick a quick amount below",
      conv_receive_on: "on", conv_rate: "Rate:", conv_fee: "0 DZD fee",
      conv_lock: "Rate locked 30 min", conv_free_tag: "Free ¥1 trial order",
      quick_dzd: "Quick amounts in DZD", quick_cny: "Quick amounts in CNY",
      dir_cny: "Enter in CNY", dir_pay: "Enter in DZD", dir_pay_usd: "Enter in USD",
      rail_label: "Payout rail — where does the CNY go?",
      rail_alipay: "Alipay", rail_wechat: "WeChat Pay", rail_bank: "Chinese bank",
      rail_alipay_sub: "Alipay account", rail_wechat_sub: "WeChat account", rail_bank_sub: "Bank account",
      topup_amount: "Amount in CNY (¥)", topup_alipay: "Recipient Alipay account (ID or phone)",
      topup_name: "Real name on the Alipay account", topup_calc: "Preview price",
      topup_wechat: "Recipient WeChat Pay account (WeChat ID or phone)",
      topup_wechat_name: "Real name on the WeChat account",
      topup_bank_name: "Legal name of the bank account holder",
      topup_bank_account: "Bank account number",
      topup_bank_bank: "Bank name",
      topup_bank_swift: "SWIFT / BIC",
      topup_bank_cnaps: "CNAPS (Chinese clearing code)",
      topup_start: "Send the order to the admin",
      qr_dest_label: "Or provide your account by QR code",
      qr_dest_hint: "Scan your account QR with the camera or upload its photo — we send it with the order for the admin to read when confirming.",
      qr_scan: "Scan QR code", qr_upload: "Upload QR photo",
      qr_attached: "Your QR code is attached",
      pay_method_label: "How to pay in DZD — pick your way",
      pay_method_baridimob_hint: "Send from the BaridiMob app",
      pay_method_ccp_hint: "Send from the CCP app",
      pay_method_qr: "Scan QR code",
      pay_method_qr_hint: "Scan the payment code with your camera",
      qr_placeholder_badge: "Placeholder code — coming soon",
      qr_placeholder_text: "This code is for display only and does not scan. The admin will add the real BaridiMob / CCP QR here — scan it from the BaridiMob or CCP app to pay directly.",
      pay_baridimob_line: "BaridiMob number:", pay_ccp_line: "CCP RIP:",
      pc_title: "Transparent price card", pc_rate: "Rate", pc_pay: "You pay", pc_receive: "You receive",
      pc_tier: "Tier", pc_pay_via: "Payment", pc_fee: "Fees", pc_margin: "Company margin",
      pc_note: "Rate locked 30 min · free cancel before payment · or pay by scanning the QR code in the payment step",
      track_title: "Track order",
      track_note: "The admin confirms the order in the bot chat (@YuanSwapbot) after checking CNY stock — do not pay any DZD before payment details appear there.",
      pay_details_title: "Payment details — replaced with the real values when the admin has them ready",
      pay_details_usd_flag: "— the USD rail is pending the admin's confirmation.",
      pay_details_hint: "Do not send any amount before the admin confirms the order and the real payment details appear in the bot.",
      receipt_share: "Share receipt",
      market_title: "P2P Market — buy & sell CNY",
      market_buy: "Buy CNY", market_sell: "Sell CNY",
      filter_cheapest: "Cheapest first", filter_all: "All",
      market_note: "Always sorted by price. The company ad is pinned on top and clearly labelled. The market starts empty, honestly — only real ads appear here.",
      market_create: "Post an ad",
      market_empty: "No ads yet — be the first to post an ad in the market.",
      market_escrow: "Escrow: the buyer sends DZD to the admin's account (BaridiMob/CCP) — never to the seller directly. Released after CNY arrival is confirmed, or automatically after 2 hours with no dispute.",
      create_title: "Create a P2P ad", create_sell: "I sell CNY", create_buy: "I buy CNY",
      create_price: "Price (DZD / ¥1)", create_amount: "Available amount (¥)",
      create_min: "Minimum per trade (¥)", create_max: "Maximum per trade (¥)",
      create_ref: "Today's reference: Company 40.50 · Binance P2P range 39.35–40.68 · taker fee 0.5% (50–500 DZD), maker 0%.",
      create_publish: "Publish my ad",
      orders_title: "My orders", orders_all: "All", orders_active: "Active", orders_done: "Completed",
      orders_empty: "No orders yet — order from the Top-up or Market tab. Your real orders appear here with tracking.",
      agents_title: "Referrals & agents", agents_code: "My personal code", agents_copy: "Copy referral link",
      agents_code_hint: "Open the app from inside Telegram to see your referral code.",
      agents_stats: "My referrals (real numbers only)", agents_invited: "Invited", agents_active: "Completed first order", agents_earned: "Reward due",
      agents_levels: "Levels: every referral = one free ¥1 trial order (worth 40 DZD) · active (10 invitees) 150 DZD + 0.1% for 90 days · agent (50 invitees + the admin's approval) 0.3% volume + 200 DZD/active.",
      agents_board: "Leaderboard (weekly)",
      agents_board_empty: "No leaders yet — only real numbers from the ledger are shown here. No fictional leaders.",
      agents_apply: "Apply as an agent", agents_apply_text: "Marketing agents (people & companies) bring users for commission. The admin approves each agent individually.",
      agents_apply_btn: "Apply as an agent",
      agents_rules: "Agent rules: no false promises («earn», «100% guaranteed»), no random mass messages, no impersonating the company. One proven violation = commission stopped + agency cancelled.",
      feed_title: "Feed — public orders", feed_card: "Daily price card — shareable",
      feed_share: "Share today's card",
      feed_list: "Public orders feed",
      feed_empty: "No public orders yet — orders appear here only with their owner's explicit consent (first name + first initial only). Be the first.",
      feed_receipts: "Public receipt log",
      feed_receipts_empty: "Sequential order numbers (YS-0001…) with status and amount — no names. No orders yet.",
      footer_1: "Run by the admin — Algeria",
      footer_2: "Real Mini App — new version · GitHub Pages hosting: YuanSwap.github.io/yuanswap-miniapp",
    },
    fr: {
      nav_home: "Accueil", nav_market: "Marché", nav_topup: "Recharger", nav_orders: "Mes commandes",
      nav_agents: "Agents", nav_more: "Plus",
      nav_feed: "Fil", nav_create: "Publier une annonce", nav_close: "Fermer",
      brand_sub: "Marché du yuan P2P · Algérie",
      real_note: "Version réelle — vos commandes vont directement à l'admin ; le paiement se fait en DZD réel (BaridiMob/CCP) ou en USD (USDT TRC20), et les CNY arrivent sur le compte de réception que vous choisissez (Alipay / WeChat Pay / banque chinoise).",
      ticker_company: "Société", ticker_p2p: "Meilleur P2P", ticker_ref: "Référence",
      ticker_src: "relevé de prix réel",
      mq_1: "¥1 = 40,50 DZD · Taux de la société",
      mq_2: "Meilleur P2P : 40,20 DZD/¥",
      mq_3: "Référence : 39,35–40,68",
      mq_4: "Commande d'essai gratuite ¥1 — chaque parrainage = ¥1 gratuit",
      mq_5: "Payez en DZD via BaridiMob / CCP — recevez des CNY sur Alipay, WeChat Pay ou une banque chinoise",
      mq_6: "Séquestre : vos DZD restent chez l'admin jusqu'à l'arrivée des CNY",
      hero_label: "Taux du jour — ¥1 =", hero_cur: "DZD", hero_sub: "Société · prix bloqué 30 min · annulation gratuite avant paiement",
      cta_topup: "Recharger en CNY", cta_market: "Marché P2P",
      trial_title: "Commande d'essai gratuite ¥1 — chaque parrainage = ¥1",
      trial_text: "Essayez le service sans risque : chaque parrainage réussi vous donne une commande d'essai de ¥1, entièrement gratuite (valeur 40 DZD) — sans limite, plus vous invitez, plus vous gagnez. L'admin prend en charge le coût à titre d'offre de lancement.",
      trial_cta: "Commencer votre commande d'essai",
      trial_credits: "Vous avez {n} commandes d'essai gratuites ¥1 — commencez votre commande.",
      trial_no_credits: "Aucune commande d'essai pour l'instant — invitez un ami via votre lien : chaque parrainage = une commande d'essai gratuite ¥1 (valeur 40 DZD).",
      trial_how: "Comment en gagner ? Chaque personne qui s'inscrit via votre lien = une commande d'essai gratuite ¥1 pour vous (valeur 40 DZD) — sans limite, sans condition de paiement.",
      trial_share_ref: "Partager le lien de parrainage",
      trial_share_site: "Partager le lien du site",
      trial_refs: "Parrainages réussis : {n} · commandes d'essai gratuites : {r}",
      trial_shared: "Lien partagé — merci de faire connaître YuanSwap !",
      trial_share_no_code: "Ouvrez l'application depuis Telegram pour voir votre lien de parrainage — ou partagez le lien du site.",
      wallet_referral: "Votre solde d'essai : {r} × ¥1 gratuit (valeur {v} DZD) — 40 DZD par parrainage",
      invite_title: "Invitez vos amis",
      invite_text: "Chaque ami qui s'inscrit via votre lien = une commande d'essai gratuite ¥1 pour vous (valeur 40 DZD) — sans limite. Partagez votre lien partout.",
      invite_share: "Partager le lien d'invitation",
      invite_ideas_title: "Idées faciles de promotion",
      invite_idea_1: "Partagez votre lien avec votre famille et vos amis sur Telegram et WhatsApp.",
      invite_idea_2: "Publiez la carte de prix du jour depuis l'onglet Fil — le taux attire l'attention.",
      invite_idea_3: "Chaque parrainage réussi apparaît immédiatement dans votre solde d'essai — suivez vos progrès ici.",
      footer_promo: "Partagez YuanSwap avec vos amis — chaque parrainage = une commande d'essai gratuite ¥1 (valeur 40 DZD).",
      wallet_title: "Mon portefeuille", wallet_hint: "Vos soldes ici sont à 0 jusqu'à votre première commande terminée — les CNY vont directement sur le compte de réception que vous choisissez (Alipay / WeChat Pay / banque chinoise), et aucun DZD n'est conservé ici.",
      wallet_received: "CNY reçus jusqu'à présent : ", wallet_orders: "Commandes terminées : ",
      counters_title: "Le marché en ce moment", counter_orders: "Commandes terminées", counter_volume: "CNY transférés", counter_time: "Exécution moyenne",
      counters_best_buy: "Meilleur achat P2P", counters_best_sell: "Meilleure vente P2P",
      counters_hint: "0 commande terminée — soyez le premier. Aucun chiffre inventé, jamais.",
      escrow_title: "Séquestre — dit en entier",
      escrow_text: "Séquestre : L'admin (Algérie) conserve le montant en DZD sur son compte jusqu'à confirmation de l'arrivée des CNY. Ce n'est pas une banque, pas une société agréée, pas un séquestre neutre au sens juridique — une personne connue, joignable et responsable.",
      faq_title: "FAQ",
      faq_q1: "Comment fonctionne la recharge directe ?", faq_a1: "Vous passez la commande, choisissez un moyen de réception (Alipay, WeChat Pay ou banque chinoise) et une devise de paiement (DZD ou USD), l'admin l'accepte après avoir confirmé le stock de CNY, vous payez (BaridiMob/CCP pour le DZD, USDT TRC20 pour l'USD) et téléversez la preuve de paiement, et les CNY arrivent sur le compte de réception que vous avez choisi en Algérie. Aucun minimum ; max ¥5 000 par commande.",
      faq_q2: "Qui gère YuanSwap ici ?", faq_a2: "Géré par l'admin depuis l'Algérie — recharges directes et marché P2P. Support : écrivez à l'admin dans le bot.",
      faq_q3: "L'argent ici est-il réel ?", faq_a3: "Oui — c'est la version réelle : les commandes vont à l'admin, le paiement se fait en DZD réel (ou en USD via USDT TRC20), et les CNY arrivent vraiment sur le compte de réception que vous avez choisi. N'envoyez jamais d'argent avant que l'admin ait accepté la commande et que les coordonnées de paiement apparaissent dans le bot.",
      faq_q4: "Quelles sont les limites de commande ?", faq_a4: "Aucun minimum — commandez n'importe quel montant. Max ¥5 000 par commande (≈ 200 000 DZD) et 200 000 DZD par jour. Nouveaux utilisateurs : ¥2 000 par commande jusqu'à 3 échanges terminés.",
      faq_q5: "Qu'est-ce que la commande d'essai gratuite ¥1 ?", faq_a5: "Avec chaque parrainage réussi, vous gagnez une commande d'essai de ¥1, entièrement gratuite (valeur 40 DZD) — sans limite et sans condition de paiement. Partagez votre lien de parrainage ; quand quelqu'un s'inscrit via ce lien, une commande d'essai gratuite ¥1 est ajoutée à votre solde. Si votre commande dépasse ¥1, vous ne payez que la différence au prix normal. L'admin prend en charge le coût à titre d'offre de lancement.",
      scam_title: "Centre anti-arnaque",
      scam_1: "Nous ne vous demanderons jamais votre mot de passe Alipay, un code de vérification ou une phrase de récupération.",
      scam_2: "Ne payez jamais le vendeur directement — les DZD vont uniquement au compte séquestre (l'admin).",
      scam_3: "Vérifiez toujours que le bot est exactement @YuanSwapbot.",
      scam_4: "Il n'y a ni « frais de déblocage » ni « second paiement » — toute demande de ce type est une arnaque.",
      scam_5: "Quelque chose vous semble suspect ? Contactez l'admin dans le bot.",
      topup_title: "Recharge directe — payez en DZD ou en USD, recevez des CNY",
      topup_sub: "Trois étapes seulement — sans complication, payez en DZD via BaridiMob ou CCP.",
      step_1: "Montant", step_2: "Moyen de réception", step_3: "Paiement",
      next_hint: "Et ensuite ? Saisissez le montant → choisissez où arrivent les CNY → envoyez la commande, l'admin l'accepte, vous payez en DZD, et les CNY arrivent.",
      tier_small: "Moins de ¥1 000", tier_hint: "Le prix change automatiquement selon le montant. Chaque parrainage = une commande d'essai gratuite ¥1 (valeur 40 DZD).",
      tier_tag_1: "Débutant", tier_tag_2: "Le plus populaire", tier_tag_3: "Meilleur taux",
      pay_currency_label: "Devise de paiement — comment payez-vous ?",
      pay_dzd: "DZD — BaridiMob / CCP", pay_usd: "USD — USDT (TRC20)",
      usd_rail_note: "Le moyen de paiement en USD attend la confirmation de l'admin — l'option par défaut est l'USDT (TRC20), adresse XXXX jusqu'à confirmation par l'admin. Taux USD de référence : 1 USD = 6,67 CNY (relevé du 2026-12-05) — L'admin fixe le taux final lors de l'acceptation de la commande.",
      conv_from: "Vous payez", conv_to: "Vous recevez",
      conv_pay_hint: "Saisissez le montant — ou choisissez un montant rapide ci-dessous",
      conv_receive_on: "sur", conv_rate: "Taux :", conv_fee: "0 DZD de frais",
      conv_lock: "Taux bloqué 30 min", conv_free_tag: "Commande d'essai gratuite ¥1",
      quick_dzd: "Montants rapides en DZD", quick_cny: "Montants rapides en CNY",
      dir_cny: "Saisir en CNY", dir_pay: "Saisir en DZD", dir_pay_usd: "Saisir en USD",
      rail_label: "Moyen de réception — où arrivent les CNY ?",
      rail_alipay: "Alipay", rail_wechat: "WeChat Pay", rail_bank: "Banque chinoise",
      rail_alipay_sub: "Compte Alipay", rail_wechat_sub: "Compte WeChat", rail_bank_sub: "Compte bancaire",
      topup_amount: "Montant en CNY (¥)", topup_alipay: "Compte Alipay destinataire (ID ou téléphone)",
      topup_name: "Nom réel sur le compte Alipay", topup_calc: "Aperçu du prix",
      topup_wechat: "Compte WeChat Pay destinataire (ID WeChat ou téléphone)",
      topup_wechat_name: "Nom réel sur le compte WeChat",
      topup_bank_name: "Nom légal du titulaire du compte bancaire",
      topup_bank_account: "Numéro de compte bancaire",
      topup_bank_bank: "Nom de la banque",
      topup_bank_swift: "SWIFT / BIC",
      topup_bank_cnaps: "CNAPS (code de compensation chinois)",
      topup_start: "Envoyer la commande à l'admin",
      qr_dest_label: "Ou fournissez votre compte par code QR",
      qr_dest_hint: "Scannez le QR de votre compte avec l'appareil photo ou téléversez sa photo — nous l'envoyons avec la commande pour que l'admin le lise lors de la confirmation.",
      qr_scan: "Scanner le QR", qr_upload: "Téléverser la photo du QR",
      qr_attached: "Votre code QR est joint",
      pay_method_label: "Comment payer en DZD — choisissez votre moyen",
      pay_method_baridimob_hint: "Envoyez depuis l'app BaridiMob",
      pay_method_ccp_hint: "Envoyez depuis l'app CCP",
      pay_method_qr: "Scanner le QR",
      pay_method_qr_hint: "Scannez le code de paiement avec votre appareil photo",
      qr_placeholder_badge: "Code provisoire — bientôt disponible",
      qr_placeholder_text: "Ce code est affiché uniquement et ne se scanne pas. L'admin ajoutera ici son vrai QR BaridiMob / CCP — scannez-le depuis l'app BaridiMob ou CCP pour payer directement.",
      pay_baridimob_line: "Numéro BaridiMob :", pay_ccp_line: "CCP RIP :",
      pc_title: "Carte de prix transparente", pc_rate: "Taux", pc_pay: "Vous payez", pc_receive: "Vous recevez",
      pc_tier: "Catégorie", pc_pay_via: "Paiement", pc_fee: "Frais", pc_margin: "Marge de la société",
      pc_note: "Taux bloqué 30 min · annulation gratuite avant paiement · ou payez en scannant le QR à l'étape du paiement",
      track_title: "Suivi de commande",
      track_note: "L'admin confirme la commande dans le bot (@YuanSwapbot) après avoir vérifié le stock de CNY — ne payez aucun DZD avant que les coordonnées de paiement y apparaissent.",
      pay_details_title: "Coordonnées de paiement — remplacées par les vraies valeurs quand l'admin les aura prêtes",
      pay_details_usd_flag: "— le moyen de paiement en USD attend la confirmation de l'admin.",
      pay_details_hint: "N'envoyez aucun montant avant que l'admin confirme la commande et que les vraies coordonnées de paiement apparaissent dans le bot.",
      receipt_share: "Partager le reçu",
      market_title: "Marché P2P — acheter et vendre des CNY",
      market_buy: "Acheter des CNY", market_sell: "Vendre des CNY",
      filter_cheapest: "Moins cher d'abord", filter_all: "Tous",
      market_note: "Toujours trié par prix. L'annonce de la société est épinglée en haut et clairement étiquetée. Le marché commence vide, honnêtement — seules les annonces réelles y apparaissent.",
      market_create: "Publier une annonce",
      market_empty: "Aucune annonce pour l'instant — soyez le premier à publier une annonce sur le marché.",
      market_escrow: "Séquestre : l'acheteur envoie les DZD au compte de l'admin (BaridiMob/CCP) — jamais directement au vendeur. Libéré après confirmation de l'arrivée des CNY, ou automatiquement après 2 heures sans litige.",
      create_title: "Créer une annonce P2P", create_sell: "Je vends des CNY", create_buy: "J'achète des CNY",
      create_price: "Prix (DZD / ¥1)", create_amount: "Montant disponible (¥)",
      create_min: "Minimum par échange (¥)", create_max: "Maximum par échange (¥)",
      create_ref: "Référence du jour : Société 40,50 · fourchette Binance P2P 39,35–40,68 · frais du preneur 0,5 % (50–500 DZD), donneur 0 %.",
      create_publish: "Publier mon annonce",
      orders_title: "Mes commandes", orders_all: "Toutes", orders_active: "Actives", orders_done: "Terminées",
      orders_empty: "Aucune commande pour l'instant — commandez depuis l'onglet Recharge ou Marché. Vos vraies commandes apparaissent ici avec le suivi.",
      agents_title: "Parrainage et agents", agents_code: "Mon code personnel", agents_copy: "Copier le lien de parrainage",
      agents_code_hint: "Ouvrez l'application depuis Telegram pour voir votre code de parrainage.",
      agents_stats: "Mes parrainages (chiffres réels uniquement)", agents_invited: "Invités", agents_active: "Première commande terminée", agents_earned: "Récompense due",
      agents_levels: "Niveaux : chaque parrainage = une commande d'essai gratuite ¥1 (valeur 40 DZD) · actif (10 invités) 150 DZD + 0,1 % pendant 90 jours · agent (50 invités + approbation de l'admin) 0,3 % du volume + 200 DZD/actif.",
      agents_board: "Classement (hebdomadaire)",
      agents_board_empty: "Aucun leader pour l'instant — seuls les chiffres réels du registre sont affichés ici. Aucun leader fictif.",
      agents_apply: "Postuler comme agent", agents_apply_text: "Les agents marketing (personnes et entreprises) amènent des utilisateurs contre commission. L'admin approuve chaque agent individuellement.",
      agents_apply_btn: "Postuler comme agent",
      agents_rules: "Règles des agents : pas de fausses promesses (« gagnez », « 100 % garanti »), pas de messages de masse aléatoires, pas d'usurpation de la société. Une violation prouvée = commission arrêtée + agence annulée.",
      feed_title: "Fil — commandes publiques", feed_card: "Carte de prix du jour — partageable",
      feed_share: "Partager la carte du jour",
      feed_list: "Fil des commandes publiques",
      feed_empty: "Aucune commande publique pour l'instant — les commandes n'apparaissent ici qu'avec le consentement explicite de leur propriétaire (prénom + première initiale uniquement). Soyez le premier.",
      feed_receipts: "Registre public des reçus",
      feed_receipts_empty: "Numéros de commande séquentiels (YS-0001…) avec statut et montant — sans noms. Aucune commande pour l'instant.",
      footer_1: "Géré par l'admin — Algérie",
      footer_2: "Vraie Mini App — nouvelle version · Hébergement GitHub Pages : YuanSwap.github.io/yuanswap-miniapp",
    },
  };
  var lang = "ar";

  function t(key) { return (STRINGS[lang] && STRINGS[lang][key]) || STRINGS.ar[key] || key; }
  function L(a, e, f) { return lang === "ar" ? a : lang === "fr" ? (f == null ? e : f) : e; } // trilingual inline string (ar, en, fr)
  function applyLang() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var key = el.getAttribute("data-i18n");
      if (STRINGS[lang][key] != null) el.textContent = STRINGS[lang][key];
    });
    $("langLabel").textContent = lang === "ar" ? "EN" : lang === "en" ? "FR" : "عربي";
    updatePayDirLabel();
    renderPromo();
    renderMarket();
    renderOrders();
    renderWallet();
    previewTopup();
  }
  $("langToggle").addEventListener("click", function () {
    lang = lang === "ar" ? "en" : lang === "en" ? "fr" : "ar"; // AR → EN → FR → AR
    applyLang();
    haptic("select");
  });

  /* ---------- pricing (unchanged from v1) ---------- */
  function tierForCny(cny) {
    if (cny < 1000) return [TIER_SMALL, "Standard < ¥1,000"];
    if (cny < 5000) return [TIER_MID, "Preferred ¥1,000–¥4,999"];
    return [TIER_BIG, "Best Value ¥5,000+"];
  }
  function takerFee(dzd) {
    return Math.min(TAKER_FEE_MAX, Math.max(TAKER_FEE_MIN, Math.round(dzd * TAKER_FEE_RATE)));
  }
  // Repeatable promo (corrected 2026-12-06): each referral earns ONE free ¥1
  // order (worth 40 DZD). Credits = referrals − trial orders already used.
  // No one-ever limit, no payment condition to activate.
  function trialCredits() {
    var s = loadStore();
    return Math.max(0, (s.referrals || 0) - (s.trialOrdersUsed || 0));
  }
  function isTrialFree(cny) { return trialCredits() > 0 && cny > 0; }
  function referralCount() { return loadStore().referrals || 0; }
  function consumeTrialCredit() { var s = loadStore(); s.trialOrdersUsed = (s.trialOrdersUsed || 0) + 1; saveStore(s); }

  /* ---------- real store (localStorage, this device only) ---------- */
  function loadStore() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY) || "{}"); } catch (e) { return {}; }
  }
  function saveStore(s) { try { localStorage.setItem(STORE_KEY, JSON.stringify(s)); } catch (e) {} }
  function getOrders() { return loadStore().orders || []; }
  function getMyAds() { return loadStore().myAds || []; }
  function addOrder(o) { var s = loadStore(); s.orders = (s.orders || []).concat([o]); saveStore(s); }
  function addMyAd(a) { var s = loadStore(); s.myAds = (s.myAds || []).concat([a]); saveStore(s); }
  function updateOrder(id, patch) {
    var s = loadStore(); s.orders = (s.orders || []).map(function (o) {
      if (o.id === id) { for (var k in patch) o[k] = patch[k]; }
      return o;
    }); saveStore(s);
  }
  function completedCount() {
    return getOrders().filter(function (o) { return o.status === "completed"; }).length;
  }
  function nextOrderId() { return "YS-" + String(getOrders().length + 1).padStart(4, "0"); }

  /* ---------- navigation (7 screens: home, topup, market, create, order, agents, feed) ---------- */
  function closeMore() {
    $("moreSheet").classList.remove("show");
    $("moreScrim").classList.remove("show");
  }
  function skeletonHtml() {
    var h = "";
    for (var i = 0; i < 3; i++) {
      h += '<div class="skeleton-row"><div class="skeleton-line mid"></div><div class="skeleton-line short"></div></div>';
    }
    return h;
  }
  function showTab(name) {
    document.querySelectorAll("#bottomNav button[data-tab]").forEach(function (b) {
      b.classList.toggle("active", b.getAttribute("data-tab") === name);
    });
    document.querySelectorAll(".tab").forEach(function (sec) { sec.classList.remove("active"); });
    var el = $("tab-" + name);
    if (el) el.classList.add("active");
    closeMore();
    if (name === "market") {
      $("orderBook").innerHTML = skeletonHtml();
      setTimeout(renderMarket, 120);
    }
    if (name === "order") renderOrders();
    if (name === "profile") renderProfile();
    if (name === "home") { renderWallet(); renderPromo(); }
    var mqTrack = $("marqueeTrack");
    if (mqTrack) mqTrack.style.animationPlayState = (name === "home" && !document.hidden) ? "" : "paused";
    haptic("select");
    window.scrollTo(0, 0);
  }
  document.querySelectorAll("[data-tab]").forEach(function (b) {
    b.addEventListener("click", function () { showTab(b.getAttribute("data-tab")); });
  });
  document.querySelectorAll("[data-goto]").forEach(function (b) {
    b.addEventListener("click", function () { showTab(b.getAttribute("data-goto")); });
  });
  $("moreBtn").addEventListener("click", function () {
    var open = $("moreSheet").classList.toggle("show");
    $("moreScrim").classList.toggle("show", open);
    haptic("select");
  });
  $("moreClose").addEventListener("click", closeMore);
  $("moreScrim").addEventListener("click", closeMore);

  /* ---------- ¥1 trial promo (repeatable) + referrals: each = 1 free ¥1 ---------- */
  function renderReferrals() {
    var n = referralCount(), credits = trialCredits(), earned = credits * REFERRAL_REWARD_DZD;
    if ($("refInvited")) $("refInvited").textContent = String(n);
    if ($("refEarned")) $("refEarned").textContent = fmtInt(earned) + " " + L("دج", "DZD", "DZD");
    var wl = $("walletReferralLine");
    if (wl) wl.textContent = t("wallet_referral").replace("{r}", String(credits)).replace("{v}", fmtInt(earned));
  }
  function renderPromo() {
    var credits = trialCredits();
    var statusText = t(credits > 0 ? "trial_credits" : "trial_no_credits").replace("{n}", String(credits));
    ["trialStatus", "marketTrialStatus"].forEach(function (id) { var el = $(id); if (el) el.textContent = statusText; });
    ["trialCtaBtn", "marketTrialCtaBtn"].forEach(function (id) { var el = $(id); if (el) el.disabled = credits === 0; });
    var refs = t("trial_refs").replace("{n}", String(referralCount())).replace("{r}", String(credits));
    ["trialRefCount", "marketRefCount"].forEach(function (id) { var el = $(id); if (el) el.textContent = refs; });
    renderReferrals();
  }
  function siteLink() { return SITE_URL; }
  function referralLink() { return refCode ? "t.me/YuanSwapbot?start=" + refCode : SITE_URL; }
  function openShareSheet(link, text) {
    if (tg && tg.openTelegramLink) {
      try { tg.openTelegramLink("https://t.me/share/url?url=" + encodeURIComponent(link) + "&text=" + encodeURIComponent(text)); return true; } catch (e) { /* fall through to copy */ }
    }
    return false;
  }
  function shareReferralLink(outEl) {
    // Referral path: each new user who joins via the link earns the
    // referrer one free ¥1 order (confirmed by the bot — the Mini App
    // cannot see joins by itself; credits appear once the bot confirms).
    if (!refCode && outEl) outEl.textContent = t("trial_share_no_code");
    if (!openShareSheet(referralLink(), t("trial_share_ref"))) shareText(referralLink(), outEl);
    haptic("select");
  }
  function shareSiteLink(outEl) {
    // Self-promotion share: spreads the app. It grants no credits —
    // credits come only from real referrals joining via your link.
    if (!openShareSheet(siteLink(), t("trial_share_site"))) shareText(siteLink(), null);
    if (outEl) outEl.textContent = t("trial_shared");
    haptic("select");
  }
  [["trialShareRefBtn", "trialShareResult", "ref"], ["marketShareRefBtn", "marketShareResult", "ref"],
   ["trialShareSiteBtn", "trialShareResult", "site"], ["marketShareSiteBtn", "marketShareResult", "site"],
   ["inviteShareRefBtn", "inviteShareResult", "ref"], ["inviteShareSiteBtn", "inviteShareResult", "site"]].forEach(function (cfg) {
    var btn = $(cfg[0]);
    if (!btn) return;
    btn.addEventListener("click", function () {
      if (cfg[2] === "ref") shareReferralLink($(cfg[1]));
      else shareSiteLink($(cfg[1]));
    });
  });
  function renderWallet() {
    var orders = getOrders();
    var completed = orders.filter(function (o) { return o.status === "completed"; });
    var received = completed.reduce(function (sum, o) { return sum + o.cny; }, 0);
    $("walletDzd").textContent = "0.00";
    $("walletCny").textContent = "0.00";
    $("walletReceived").textContent = "¥" + fmtInt(received);
    $("walletOrders").textContent = String(completed.length);
    $("counterOrders").textContent = String(completed.length);
  }

  /* ---------- payout rail + pay currency pickers (top-up screen) ---------- */
  var payoutRail = "alipay"; // alipay | wechat | bank
  var payCurrency = "DZD";   // DZD | USD
  var dir = "CNY";           // CNY | PAY (amount entered in the pay currency)
  var lastTopup = null;
  var qrData = { alipay: null, wechat: null }; // user QR uploads (image data URLs)

  function railLabel(rail, lng) {
    var r = RAILS[rail] || RAILS.alipay;
    return (lng || lang) === "ar" ? r.ar : r.en;
  }
  function railRecipient(rail) {
    // Returns the recipient details for the chosen rail only (user-entered).
    if (rail === "wechat") {
      return { account: $("wechatId").value.trim(), name: $("wechatName").value.trim(), qr: !!qrData.wechat };
    }
    if (rail === "bank") {
      return {
        name: $("bankName").value.trim(), account: $("bankAccount").value.trim(),
        bank: $("bankBankName").value.trim(), swift: $("bankSwift").value.trim(),
        cnaps: $("bankCnaps").value.trim(),
      };
    }
    return { account: $("alipayId").value.trim(), name: $("alipayName").value.trim(), qr: !!qrData.alipay };
  }
  function railRecipientComplete(rail, rec) {
    if (rail === "wechat" || rail === "alipay") return !!(rec.account && rec.name);
    return !!(rec.name && rec.account && rec.bank && rec.swift && rec.cnaps);
  }
  function railRecipientText(rail, rec, lng) {
    var ar = (lng || lang) === "ar";
    var qrNote = rec.qr ? (ar ? " · رمز QR مرفوع" : " · QR attached") : "";
    if (rail === "wechat") {
      return (ar ? "WeChat Pay: " : "WeChat Pay: ") + rec.account + " (" + rec.name + ")" + qrNote;
    }
    if (rail === "bank") {
      return (ar ? "بنك صيني: " : "Chinese bank: ") + rec.name + " · " + rec.account +
        " · " + rec.bank + " · SWIFT " + rec.swift + " · CNAPS " + rec.cnaps;
    }
    return "Alipay: " + rec.account + " (" + rec.name + ")" + qrNote;
  }
  function showRailFields(rail) {
    ["alipay", "wechat", "bank"].forEach(function (r) {
      var el = $("railFields" + r.charAt(0).toUpperCase() + r.slice(1));
      if (el) el.classList.toggle("hidden", r !== rail);
    });
  }
  document.querySelectorAll("#railSeg .rail").forEach(function (b) {
    b.addEventListener("click", function () {
      document.querySelectorAll("#railSeg .rail").forEach(function (x) { x.classList.remove("active"); });
      b.classList.add("active");
      payoutRail = b.getAttribute("data-rail");
      showRailFields(payoutRail);
      previewTopup();
      haptic("select");
    });
  });
  function updatePayDirLabel() {
    var btn = $("dirPayBtn");
    if (btn) btn.textContent = payCurrency === "USD" ? t("dir_pay_usd") : t("dir_pay");
    var chip = $("payCurName");
    if (chip) chip.textContent = payCurrency === "USD" ? "$ USD" : "دج DZD";
    var dot = document.querySelector("#payCurChip .cur-dot");
    if (dot) {
      dot.className = "cur-dot " + (payCurrency === "USD" ? "usd" : "dzd");
      dot.textContent = payCurrency === "USD" ? "$" : "دج";
    }
  }
  function setPayCurrency(cur) {
    payCurrency = cur;
    document.querySelectorAll("#payCurrencySeg .pay-cur").forEach(function (x) {
      x.classList.toggle("active", x.getAttribute("data-pay") === cur);
    });
    $("usdRailNote").style.display = cur === "USD" ? "" : "none";
    updatePayDirLabel();
    previewTopup();
  }
  document.querySelectorAll("#payCurrencySeg .pay-cur").forEach(function (b) {
    b.addEventListener("click", function () {
      setPayCurrency(b.getAttribute("data-pay"));
      haptic("select");
    });
  });
  $("usdRailNote").style.display = "none"; // DZD is the default; USD note shows only for USD

  /* ---------- convert widget: direction, live preview, swap, chips ---------- */
  function placeInput() {
    var input = $("topupCny");
    if (dir === "CNY") {
      $("receiveInputWrap").classList.remove("hidden");
      $("receiveAmountRow").classList.add("hidden");
      $("receiveInputWrap").appendChild(input);
    } else {
      $("receiveInputWrap").classList.add("hidden");
      $("receiveAmountRow").classList.remove("hidden");
      $("amountInputWrap").appendChild(input);
    }
  }
  function setDir(d) {
    dir = d;
    document.querySelectorAll("#tab-topup .dir").forEach(function (x) {
      x.classList.toggle("active", x.getAttribute("data-dir") === d);
    });
    placeInput();
    previewTopup();
  }
  document.querySelectorAll("#tab-topup .dir").forEach(function (b) {
    b.addEventListener("click", function () { setDir(b.getAttribute("data-dir")); haptic("select"); });
  });

  /* Shared pricing math — identical to the v1 calc, used by both the live
     preview and the official price card so they can never disagree. */
  function computeTopup(amount) {
    if (!amount || amount <= 0) return { valid: false };
    var cny, pay, rate, tierName;
    if (payCurrency === "USD") {
      if (dir === "CNY") { cny = amount; pay = amount / USD_CNY_RATE; }
      else { pay = amount; cny = amount * USD_CNY_RATE; }
      rate = tierForCny(cny)[0];
      tierName = tierForCny(cny)[1];
      if (dir === "CNY") pay = Math.round(pay * 100) / 100;
      else cny = Math.round(cny * 100) / 100;
    } else {
      if (dir === "CNY") {
        cny = amount; rate = tierForCny(cny)[0]; tierName = tierForCny(cny)[1];
        pay = Math.round(cny * rate * 100) / 100;
      } else {
        cny = amount / TIER_MID; rate = tierForCny(cny)[0]; tierName = tierForCny(cny)[1];
        pay = amount; cny = Math.round(pay / rate * 100) / 100;
      }
    }
    var trial = isTrialFree(cny);
    var trialFreeCny = trial ? Math.min(cny, TRIAL_MAX_CNY) : 0; // ¥1 free: pay only for the rest
    if (trial) {
      if (payCurrency === "USD") pay = Math.round(((cny - trialFreeCny) / USD_CNY_RATE) * 100) / 100;
      else pay = Math.round((cny - trialFreeCny) * rate * 100) / 100;
    }
    var dzdEquiv = Math.round(cny * rate * 100) / 100; // daily-limit check, both currencies
    return { valid: true, cny: cny, pay: pay, rate: rate, tierName: tierName, trial: trial, trialFreeCny: trialFreeCny, dzdEquiv: dzdEquiv };
  }
  function previewTopup() {
    var amount = parseFloat($("topupCny").value);
    var c = computeTopup(amount);
    var recvEl = $("receiveAmount"), payLine = $("payPreviewLine"), rateEl = $("convRateText");
    if (!c.valid) {
      recvEl.textContent = "—";
      payLine.innerHTML = "<span>" + esc(t("conv_pay_hint")) + "</span>";
      rateEl.textContent = payCurrency === "USD"
        ? "1 USD = " + USD_CNY_RATE + " CNY"
        : "1 CNY = " + TIER_MID.toFixed(2) + " DZD";
      $("receiveTrialTag").classList.add("hidden");
      return;
    }
    document.querySelectorAll(".tier").forEach(function (x) {
      x.classList.toggle("active", parseFloat(x.getAttribute("data-tier")) === c.rate);
    });
    var payLabel = payCurrency === "USD" ? "USD" : (lang === "ar" ? "دج" : "DZD");
    recvEl.textContent = fmt(c.cny);
    flashDigits(recvEl); // v3: 150ms digit flash on live recalc — no spinner between keystroke and result
    if (dir === "CNY") {
      payLine.innerHTML = (c.trial ? '<span class="free-tag">' + esc(t("conv_free_tag")) + "</span> " : "") +
        (lang === "ar" ? "ستدفع ≈ " : "You pay ≈ ") +
        '<span class="num">' + fmt(c.pay) + "</span> " + esc(payLabel);
    } else {
      payLine.innerHTML = "<span>" + (lang === "ar" ? "المبلغ بالدينار — بلا حد أدنى · الحد الأقصى ¥5,000" : "Amount in DZD — no minimum · max ¥5,000") + "</span>";
    }
    rateEl.textContent = payCurrency === "USD"
      ? "1 USD = " + USD_CNY_RATE + " CNY · " + (lang === "ar" ? "مرجع الدينار: " : "DZD ref: ") + c.rate.toFixed(2) + " " + (lang === "ar" ? "دج/¥1" : "DZD/¥1")
      : "1 CNY = " + c.rate.toFixed(2) + " DZD";
    $("receiveTrialTag").classList.toggle("hidden", !c.trial);
    $("receiveRailName").textContent = railLabel(payoutRail);
  }
  $("topupCny").addEventListener("input", previewTopup);

  $("swapDirBtn").addEventListener("click", function () {
    var cur = computeTopup(parseFloat($("topupCny").value));
    var nextDir = dir === "CNY" ? "PAY" : "CNY";
    if (cur.valid) {
      if (nextDir === "PAY") $("topupCny").value = String(Math.round(cur.pay * 100) / 100);
      else $("topupCny").value = String(Math.round(cur.cny * 100) / 100);
    }
    setDir(nextDir);
    $("swapDirBtn").classList.toggle("flip");
    haptic("select");
  });

  /* Tier pills: highlight + fill the matching amount (CNY direction). */
  document.querySelectorAll(".tier").forEach(function (el) {
    el.addEventListener("click", function () {
      var amt = parseFloat(el.getAttribute("data-amount"));
      if (amt) { setDir("CNY"); $("topupCny").value = String(amt); }
      previewTopup();
      haptic("select");
    });
  });

  /* Quick-amount chips — DZD first (Algerian-friendly), then CNY. */
  function markChip(container, btn) {
    container.querySelectorAll(".chip").forEach(function (x) { x.classList.remove("selected"); });
    if (btn) btn.classList.add("selected");
  }
  document.querySelectorAll("#dzdChips .chip").forEach(function (b) {
    b.addEventListener("click", function () {
      if (payCurrency !== "DZD") setPayCurrency("DZD");
      setDir("PAY");
      $("topupCny").value = b.getAttribute("data-dzd");
      markChip($("dzdChips"), b);
      markChip($("cnyChips"), null);
      previewTopup();
      haptic("select");
    });
  });
  document.querySelectorAll("#cnyChips .chip").forEach(function (b) {
    b.addEventListener("click", function () {
      setDir("CNY");
      $("topupCny").value = b.getAttribute("data-cny");
      markChip($("cnyChips"), b);
      markChip($("dzdChips"), null);
      previewTopup();
      haptic("select");
    });
  });

  /* ---------- QR destination: scan / upload the user's own Alipay-WeChat QR ---------- */
  function bindQr(rail) {
    var scanBtn = $(rail + "ScanBtn"), upBtn = $(rail + "UploadBtn");
    var scanInput = $(rail + "QrScan"), upInput = $(rail + "QrUpload");
    if (!scanBtn || !upBtn) return;
    scanBtn.addEventListener("click", function () { scanInput.click(); });
    upBtn.addEventListener("click", function () { upInput.click(); });
    function onFile(input) {
      var f = input.files && input.files[0];
      if (!f) return;
      if (f.size > 15 * 1024 * 1024) return; // absurdly large — never a QR photo
      var applyQr = function (dataUrl) {
        qrData[rail] = dataUrl;
        $(rail + "QrImg").src = dataUrl;
        $(rail + "QrPreview").classList.remove("hidden");
        haptic("success");
      };
      function applyQrFallback() {
        var r = new FileReader();
        r.onload = function () { applyQr(r.result); };
        r.readAsDataURL(f);
      }
      var img = new Image();
      var url = URL.createObjectURL(f);
      img.onload = function () {
        var maxEdge = 1024;
        var w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
        var scale = Math.min(1, maxEdge / Math.max(w, h));
        var canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(w * scale));
        canvas.height = Math.max(1, Math.round(h * scale));
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        URL.revokeObjectURL(url);
        canvas.toBlob(function (blob) {
          if (!blob) { applyQrFallback(); return; }
          var r2 = new FileReader();
          r2.onload = function () { applyQr(r2.result); };
          r2.readAsDataURL(blob);
        }, "image/jpeg", 0.85);
      };
      img.onerror = function () { URL.revokeObjectURL(url); applyQrFallback(); };
      img.src = url;
    }
    scanInput.addEventListener("change", function () { onFile(scanInput); });
    upInput.addEventListener("change", function () { onFile(upInput); });
  }
  bindQr("alipay");
  bindQr("wechat");

  /* ---------- pay methods in the payment stage: BaridiMob / CCP / QR ---------- */
  document.querySelectorAll("#payMethods .pay-method").forEach(function (b) {
    b.addEventListener("click", function () {
      document.querySelectorAll("#payMethods .pay-method").forEach(function (x) { x.classList.remove("active"); });
      b.classList.add("active");
      var m = b.getAttribute("data-method");
      ["baridimob", "ccp", "qr"].forEach(function (k) {
        var p = $("payPanel-" + k);
        if (p) p.classList.toggle("hidden", k !== m);
      });
      haptic("select");
    });
  });

  /* ---------- price card + 30-minute lock countdown ---------- */
  var lockTimerId = null;
  function startLockCountdown() {
    if (lockTimerId) clearInterval(lockTimerId);
    var left = 30 * 60;
    function tick() {
      var el = $("lockTimer");
      if (!el) { clearInterval(lockTimerId); return; }
      var m = Math.floor(left / 60), s = left % 60;
      el.textContent = (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s;
      if (left <= 0) { clearInterval(lockTimerId); return; }
      left--;
    }
    tick();
    lockTimerId = setInterval(tick, 1000);
  }
  function priceRow(k, v, big) {
    return '<div class="pc-row"><span class="k">' + esc(k) + '</span><span class="v' + (big ? " big" : "") + '">' + v + "</span></div>";
  }
  $("calcTopupBtn").addEventListener("click", function () {
    var amount = parseFloat($("topupCny").value);
    var card = $("topupCard"), startBtn = $("startTopupBtn");
    var c = computeTopup(amount);
    function err(msg) {
      card.innerHTML = '<p class="pc-note" style="color:var(--red);font-weight:700">' + esc(msg) + "</p>";
      card.classList.remove("hidden");
      startBtn.classList.add("hidden");
    }
    if (!c.valid) {
      err(lang === "ar" ? "اكتب مبلغاً صحيحاً." : "Enter a valid amount.");
      return;
    }
    if (c.cny > MAX_ORDER_CNY) {
      err(lang === "ar"
        ? "الحد الأقصى للطلب الواحد ¥" + MAX_ORDER_CNY + " (≈ " + fmtInt(DAILY_LIMIT_DZD) + " دج)."
        : "Max per order is ¥" + MAX_ORDER_CNY + " (≈ " + fmtInt(DAILY_LIMIT_DZD) + " DZD).");
      return;
    }
    if (c.dzdEquiv > DAILY_LIMIT_DZD) {
      err(lang === "ar" ? "تجاوزت الحد اليومي 200,000 دج." : "Over the 200,000 DZD daily limit.");
      return;
    }
    if (completedCount() < 3 && c.cny > NEW_USER_MAX_CNY) {
      err(lang === "ar"
        ? "المستخدم الجديد: الحد ¥" + NEW_USER_MAX_CNY + " للطلب حتى 3 صفقات مكتملة."
        : "New users: max ¥" + NEW_USER_MAX_CNY + " per order until 3 completed trades.");
      return;
    }
    var margin = Math.round((c.rate - 39.60) * 100) / 100;
    var payLabel = payCurrency === "USD" ? "USD (USDT TRC20)" : (lang === "ar" ? "دج" : "DZD");
    var rateLine = payCurrency === "USD"
      ? "1 USD = " + USD_CNY_RATE + " CNY" +
        (USD_RATE_CONFIRMED ? "" : (lang === "ar" ? " (مرجعي — يثبّته admin)" : " (reference — the admin fixes it)")) +
        " · " + (lang === "ar" ? "مرجع الدينار: " : "DZD ref: ") + c.rate.toFixed(2) + " " + (lang === "ar" ? "دج / ¥1" : "DZD / ¥1")
      : c.rate.toFixed(2) + " " + (lang === "ar" ? "دج / ¥1" : "DZD / ¥1");
    lastTopup = { cny: c.cny, dzd: c.dzdEquiv, pay: c.pay, payCurrency: payCurrency, rate: c.rate, tier: c.tierName, trial: c.trial, rail: payoutRail };
    var html = '<div class="pc-head"><span class="pc-title">' + svgIcon("shield") + esc(t("pc_title")) + "</span>" +
      '<span class="pc-lock">' + svgIcon("lock", "ic-xs") + '<span id="lockTimer">30:00</span></span></div>';
    html += priceRow(t("pc_rate"), esc(rateLine), false);
    html += priceRow(t("pc_pay"), esc(fmt(c.pay) + " " + payLabel) + (c.trial ? " · " + esc(t("conv_free_tag")) : ""), true);
    html += priceRow(t("pc_receive"), "¥" + esc(fmt(c.cny)) + " " + esc(lang === "ar" ? "على " : "on ") + esc(railLabel(payoutRail)), true);
    html += priceRow(t("pc_tier"), esc(c.tierName), false);
    html += priceRow(t("pc_pay_via"), payCurrency === "USD" ? "USDT (TRC20) — XXXX" : "BaridiMob / CCP", false);
    html += priceRow(t("pc_fee"), "0 " + (lang === "ar" ? "دج" : "DZD"), false);
    if (!c.trial) html += priceRow(t("pc_margin"), "~" + margin + " " + (lang === "ar" ? "دج / ¥1" : "DZD / ¥1"), false);
    html += '<p class="pc-note">' + esc(t("pc_note")) + "</p>";
    card.innerHTML = html;
    card.classList.remove("hidden");
    startBtn.classList.remove("hidden");
    startLockCountdown();
    var rl = $("convRateText");
    if (rl && rl.parentElement) {
      rl.parentElement.classList.remove("tick-flash-up");
      void rl.parentElement.offsetWidth;
      rl.parentElement.classList.add("tick-flash-up");
    }
    haptic("select");
  });

  /* ---------- real order: pending accept -> pay -> proof -> complete ---------- */
  function renderStages(listEl, stages, doneCount) {
    listEl.innerHTML = "";
    stages.forEach(function (s, i) {
      var li = document.createElement("li");
      li.innerHTML = '<span class="stage-num">' + (i + 1) + "/6</span> " + esc(s);
      li.className = i < doneCount ? "done" : i === doneCount ? "current" : "pending";
      listEl.appendChild(li);
    });
  }
  function orderPayAmount(o) {
    // Amount the client pays, in the currency they chose (DZD or USD).
    if (o.pay != null && o.payCurrency) return { amount: o.pay, currency: o.payCurrency };
    return { amount: o.dzd, currency: "DZD" }; // legacy orders (before pay-currency picker)
  }
  function orderRail(o) { return o.rail || "alipay"; } // legacy orders were Alipay-only
  function receiptText(o) {
    var pay = orderPayAmount(o);
    var rail = orderRail(o);
    var payLabel = pay.currency === "USD" ? "USD (USDT TRC20)" : (lang === "ar" ? "دج" : "DZD");
    var rateLine = pay.currency === "USD"
      ? (lang === "ar" ? "السعر: 1 USD = " : "Rate: 1 USD = ") + (o.usdRate || USD_CNY_RATE) + " CNY" +
        (o.usdRateConfirmed ? "" : (lang === "ar" ? " (مرجعي — يثبّته admin)" : " (reference — the admin fixes it)")) +
        " · " + o.rate + " " + (lang === "ar" ? "دج/¥1 مرجع" : "DZD/¥1 ref")
      : (lang === "ar" ? "السعر: " : "Price: ") + o.rate + " " + (lang === "ar" ? "دج/¥1" : "DZD/¥1");
    var recipientLine = o.recipient
      ? "\n" + (lang === "ar" ? "قناة الاستلام: " : "Payout rail: ") + railLabel(rail) + " — " + railRecipientText(rail, o.recipient)
      : "";
    return (lang === "ar" ? "إيصال طلب" : "Order receipt") + "\n" +
      (lang === "ar" ? "رقم الطلب: " : "Order: ") + o.id + "\n" +
      (lang === "ar" ? "النوع: " : "Type: ") + o.kind + "\n" +
      (lang === "ar" ? "المبلغ: " : "Amount: ") + "¥" + fmt(o.cny) + " ← " + fmt(pay.amount) + " " + payLabel +
      (o.trial ? " (" + L("طلب تجريبي ¥1 مجاني", "free ¥1 trial order", "commande d'essai gratuite ¥1") + ")" : "") + "\n" +
      rateLine + " — " + o.tier + recipientLine + "\n" +
      (lang === "ar" ? "الحالة: " : "Status: ") + o.status + "\n" +
      L("admin — الجزائر | @YuanSwapbot", "the admin — Algeria | @YuanSwapbot", "l'admin — Algérie | @YuanSwapbot");
  }

  $("startTopupBtn").addEventListener("click", function () {
    if (!lastTopup) return;
    var rail = lastTopup.rail || payoutRail;
    var recipient = railRecipient(rail);
    if (!railRecipientComplete(rail, recipient)) {
      var missing = rail === "bank"
        ? (lang === "ar" ? "أكمل بيانات الحساب البنكي: الاسم القانوني + رقم الحساب + اسم البنك + SWIFT + CNAPS." : "Complete the bank details: legal name + account number + bank name + SWIFT + CNAPS.")
        : rail === "wechat"
          ? (lang === "ar" ? "أدخل حساب WeChat Pay والاسم الحقيقي أولاً." : "Enter the WeChat Pay account and real name first.")
          : (lang === "ar" ? "أدخل حساب Alipay والاسم الحقيقي أولاً." : "Enter the Alipay account and real name first.");
      alert(missing);
      return;
    }
    // Per-order stages: pay step in the chosen currency, payout step on the chosen rail.
    var stages = TOPUP_STAGES.slice();
    var li = lang === "ar" ? 0 : 1;
    stages[1] = PAY_STEP[lastTopup.payCurrency][li];
    stages[4] = RAIL_PAYOUT_STAGE[rail][li];
    var order = {
      id: nextOrderId(),
      kind: lang === "ar" ? "شحن مباشر" : "Direct top-up",
      cny: lastTopup.cny, dzd: lastTopup.dzd, rate: lastTopup.rate, tier: lastTopup.tier,
      trial: lastTopup.trial, rail: rail, recipient: recipient,
      pay: lastTopup.pay, payCurrency: lastTopup.payCurrency,
      usdRate: lastTopup.payCurrency === "USD" ? USD_CNY_RATE : null,
      usdRateConfirmed: USD_RATE_CONFIRMED,
      status: "pending-accept", stages: stages, done: 1,
    };
    if (lastTopup.trial) consumeTrialCredit();
    addOrder(order);
    $("topupTrack").classList.remove("hidden");
    var pay = orderPayAmount(order);
    var payLabel = pay.currency === "USD" ? "USD" : "دج";
    $("topupOrderId").textContent = order.id + " — ¥" + fmt(order.cny) + " ← " + fmt(pay.amount) + " " + payLabel +
      " · " + railLabel(rail) +
      (order.trial ? " — " + L("طلب تجريبي ¥1", "¥1 trial order", "commande d'essai ¥1") : "");
    renderStages($("topupStages"), stages, 1);
    var rc = $("topupReceipt"); rc.classList.remove("hidden");
    rc.textContent = receiptText(order);
    $("shareReceiptBtn").classList.remove("hidden");
    $("shareReceiptBtn").onclick = function () { shareText(receiptText(order), $("shareResult")); };
    document.querySelectorAll("#topupStepper .step").forEach(function (s) { s.classList.add("active"); });
    renderWallet(); renderPromo();
    haptic("impact");
  });

  function shareText(text, outEl) {
    function done() { if (outEl) outEl.textContent = (lang === "ar" ? "تم النسخ — شاركه أين شئت." : "Copied — share it anywhere."); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { if (outEl) outEl.textContent = text; });
    } else if (outEl) { outEl.textContent = text; }
    if (tg && tg.switchInlineQuery) { try { tg.switchInlineQuery(text.slice(0, 200), ["users"]); } catch (e) {} }
  }
  $("shareReceiptBtn").addEventListener("click", function () {
    var orders = getOrders();
    if (orders.length) shareText(receiptText(orders[orders.length - 1]), $("shareResult"));
  });

  /* ---------- market: real order book, starts empty ---------- */
  var marketSide = "buy"; // buy CNY = show sell ads; sell CNY = show buy ads
  var marketFilter = "cheapest";
  document.querySelectorAll("#tab-market .side").forEach(function (b) {
    b.addEventListener("click", function () {
      document.querySelectorAll("#tab-market .side").forEach(function (x) { x.classList.remove("active"); });
      b.classList.add("active");
      marketSide = b.getAttribute("data-side");
      renderMarket();
      haptic("select");
    });
  });
  document.querySelectorAll("#tab-market .filter").forEach(function (b) {
    b.addEventListener("click", function () {
      document.querySelectorAll("#tab-market .filter").forEach(function (x) { x.classList.remove("active"); });
      b.classList.add("active");
      marketFilter = b.getAttribute("data-filter");
      renderMarket();
      haptic("select");
    });
  });

  function adCard(ad, isCompany) {
    var div = document.createElement("div");
    var available = !isCompany || COMPANY_STOCK_CNY != null;
    div.className = "ad" + (isCompany ? " company-ad" : "") + (!available ? " unavailable" : "");
    var depth = Math.min(100, Math.round((ad.amount || 0) / MAX_ORDER_CNY * 100));
    div.style.setProperty("--depth", depth + "%");
    var badges = "";
    if (isCompany) badges += '<span class="badge company">' + svgIcon("building", "ic-xs") + L("الشركة — admin", "Company — admin", "Société — admin") + "</span>";
    if (isCompany && !available) badges += '<span class="badge unavailable">' + (lang === "ar" ? "غير متوفر حالياً" : "Currently unavailable") + "</span>";
    var stockLine = "";
    if (isCompany) {
      stockLine = COMPANY_STOCK_CNY != null
        ? " · " + (lang === "ar" ? "المخزون اليوم: ¥" : "Today's stock: ¥") + fmtInt(COMPANY_STOCK_CNY)
        : " · " + L("المخزون: غير متوفر حالياً — يُحدَّث من admin", "Stock: currently unavailable — updated by the admin", "Stock : indisponible pour l'instant — mis à jour par l'admin");
    }
    var feeNote = "";
    if (!isCompany) {
      var fee = takerFee(ad.price * 1000);
      feeNote = " · " + (lang === "ar" ? "رسم المنفّذ ≈ " : "taker fee ≈ ") + fee + " " + (lang === "ar" ? "دج / ¥1,000" : "DZD / ¥1,000");
    }
    var initial = esc(String(ad.seller || "?").replace(/^\s*🏢\s*/, "").charAt(0) || "?");
    div.innerHTML =
      '<div class="ad-head"><span class="ad-seller"><span class="avatar' + (isCompany ? " company" : "") + '">' + initial + "</span>" + esc(ad.seller) + "</span>" +
      '<span class="ad-price">' + ad.price.toFixed(2) + ' <small>' + (lang === "ar" ? "دج/¥" : "DZD/¥") + "</small></span></div>" +
      '<div class="ad-badges">' + badges + "</div>" +
      '<div class="ad-meta">' +
      (lang === "ar" ? "الكمية: " : "Amount: ") + '<span class="num">¥' + fmtInt(ad.amount) + "</span> · " +
      (lang === "ar" ? "الحدود: " : "Limits: ") + '<span class="num">¥' + fmtInt(ad.min) + "–¥" + fmtInt(ad.max) + "</span><br>" +
      (ad.trades > 0 ? "★ " + ad.rating + " · " + ad.trades + " " + (lang === "ar" ? "صفقة مكتملة" : "completed trades") : (lang === "ar" ? "لا تقييمات بعد — كن أول من يكمل صفقة" : "No ratings yet — be the first to complete a trade")) +
      stockLine + feeNote + "</div>";
    if (available) {
      var actions = document.createElement("div");
      actions.className = "ad-actions";
      var btn = document.createElement("button");
      btn.className = marketSide === "buy" ? "btn-accept-buy" : "btn-accept-sell";
      btn.textContent = marketSide === "buy"
        ? (lang === "ar" ? "اشترِ بهذا السعر" : "Buy at this price")
        : (lang === "ar" ? "بِع بهذا السعر" : "Sell at this price");
      btn.addEventListener("click", function () { acceptAd(ad, isCompany); });
      actions.appendChild(btn);
      div.appendChild(actions);
    }
    return div;
  }

  function renderMarket() {
    var company = { seller: L("الشركة (admin)", "Company (admin)", "Société (admin)"), price: TIER_MID, amount: COMPANY_STOCK_CNY || 0, min: 10, max: MAX_ORDER_CNY, rating: 0, trades: 0 };
    var box = $("companyAd");
    box.innerHTML = "";
    box.appendChild(adCard(company, true));

    var list = getMyAds().filter(function (a) { return marketSide === "buy" ? a.side === "sell" : a.side === "buy"; });
    list.sort(function (a, b) { return marketSide === "buy" ? a.price - b.price : b.price - a.price; });
    var book = $("orderBook");
    book.innerHTML = "";
    $("marketEmpty").classList.toggle("hidden", list.length > 0);
    list.forEach(function (a) { book.appendChild(adCard(a, false)); });
  }

  function acceptAd(ad, isCompany) {
    var cny = Math.min(100, ad.max);
    var dzd = Math.round(cny * ad.price * 100) / 100;
    var fee = isCompany ? 0 : takerFee(dzd);
    var order = {
      id: nextOrderId(),
      kind: (marketSide === "buy" ? (lang === "ar" ? "شراء P2P" : "P2P buy") : (lang === "ar" ? "بيع P2P" : "P2P sell")) +
            " — " + ad.seller + (isCompany ? " (الشركة)" : ""),
      cny: cny, dzd: dzd, fee: fee, rate: ad.price,
      tier: lang === "ar" ? "سوق P2P" : "P2P market",
      status: "active", stages: P2P_STAGES, done: 2,
    };
    addOrder(order);
    renderWallet();
    showTab("order");
    haptic("impact");
  }

  /* ---------- create ad (real, yours) ---------- */
  var adType = "sell";
  document.querySelectorAll("#tab-create .adtype").forEach(function (b) {
    b.addEventListener("click", function () {
      document.querySelectorAll("#tab-create .adtype").forEach(function (x) { x.classList.remove("active"); });
      b.classList.add("active");
      adType = b.getAttribute("data-adtype");
      haptic("select");
    });
  });
  $("publishAdBtn").addEventListener("click", function () {
    var price = parseFloat($("adPrice").value);
    var amount = parseFloat($("adAmount").value);
    var min = parseFloat($("adMin").value);
    var max = parseFloat($("adMax").value);
    var res = $("adResult");
    if (!price || price <= 0 || !amount || amount <= 0 || !min || !max || max < min) {
      res.textContent = lang === "ar" ? "تحقق من الأرقام: السعر والكمية والحدود (الأقصى ≥ الأدنى)." : "Check the numbers: price, amount and limits (max ≥ min).";
      res.classList.remove("hidden"); return;
    }
    if (max > MAX_ORDER_CNY) {
      res.textContent = lang === "ar" ? "الحد الأقصى للصفقة ¥" + MAX_ORDER_CNY + "." : "Max per trade is ¥" + MAX_ORDER_CNY + ".";
      res.classList.remove("hidden"); return;
    }
    addMyAd({
      id: "ad-" + Date.now(), seller: lang === "ar" ? "إعلاني" : "My ad",
      side: adType, price: price, amount: amount, min: min, max: max,
      rating: 0, trades: 0,
    });
    res.textContent = lang === "ar"
      ? "نُشر إعلانك: " + (adType === "sell" ? "بيع" : "شراء") + " ¥" + fmtInt(amount) + " بسعر " + price.toFixed(2) + " دج/¥ — يظهر الآن في السوق."
      : "Your ad is live: " + adType + " ¥" + fmtInt(amount) + " at " + price.toFixed(2) + " DZD/¥ — now in the market.";
    res.classList.remove("hidden");
    haptic("success");
  });

  /* ---------- orders list: pay/proof steps, confirm / dispute, share receipt ---------- */
  var orderFilter = "all";
  document.querySelectorAll("#tab-order .ofilter").forEach(function (b) {
    b.addEventListener("click", function () {
      document.querySelectorAll("#tab-order .ofilter").forEach(function (x) { x.classList.remove("active"); });
      b.classList.add("active");
      orderFilter = b.getAttribute("data-ostatus");
      renderOrders();
      haptic("select");
    });
  });

  function statusText(status) {
    if (status === "pending-accept") return L("بانتظار قبول admin", "Pending the admin's acceptance", "En attente de l'acceptation de l'admin");
    if (status === "active") return lang === "ar" ? "نشط — بانتظار التأكيد" : "Active — awaiting confirmation";
    if (status === "dispute") return lang === "ar" ? "نزاع مفتوح" : "Dispute open";
    return lang === "ar" ? "مكتمل" : "Completed";
  }

  function renderOrders() {
    var orders = getOrders();
    var list = orders.filter(function (o) {
      if (orderFilter === "active") return o.status === "pending-accept" || o.status === "active";
      if (orderFilter === "completed") return o.status === "completed";
      return true;
    });
    $("ordersEmpty").classList.toggle("hidden", list.length > 0);
    var ul = $("ordersList");
    ul.innerHTML = "";
    list.slice().reverse().forEach(function (o) {
      var li = document.createElement("li");
      if (o.id === justCompletedId && o.status === "completed") { li.classList.add("just-completed"); justCompletedId = null; }
      var statusClass = o.status === "completed" ? "completed" : o.status === "dispute" ? "dispute" : "active";
      var pay = orderPayAmount(o);
      var payLabel = pay.currency === "USD" ? "USD (USDT TRC20)" : (lang === "ar" ? "دج" : "DZD");
      var railLine = o.recipient
        ? "<br>" + (lang === "ar" ? "قناة الاستلام: " : "Payout rail: ") + esc(railLabel(orderRail(o))) + " — " + esc(railRecipientText(orderRail(o), o.recipient))
        : "";
      li.innerHTML =
        "<b>" + esc(o.id) + "</b> — " + esc(o.kind) + "<br>" +
        "¥" + fmt(o.cny) + " ← " + fmt(pay.amount) + " " + esc(payLabel) +
        (o.fee ? " + " + fmt(o.fee) + " " + (lang === "ar" ? "دج رسم" : "DZD fee") : "") +
        (o.trial ? " — " + L("طلب تجريبي ¥1", "¥1 trial order", "commande d'essai ¥1") : "") +
        " · " + o.rate + " " + (lang === "ar" ? "دج/¥" : "DZD/¥") + railLine + "<br>" +
        '<span class="order-status ' + statusClass + '"><span class="dot"></span>' + esc(statusText(o.status)) + "</span>";
      if (o.stages) {
        var ol = document.createElement("ol");
        ol.className = "stages";
        renderStages(ol, o.stages, o.done || 0);
        li.appendChild(ol);
      }
      var btns = document.createElement("div");
      btns.className = "order-btns";
      if (o.status === "pending-accept" && o.done === 1) {
        var payBtn = document.createElement("button");
        payBtn.className = "btn-step";
        var paidCur = orderPayAmount(o).currency;
        payBtn.textContent = paidCur === "USD"
          ? (lang === "ar" ? "دفعت الدولار (USDT TRC20)" : "I paid the USD (USDT TRC20)")
          : (lang === "ar" ? "دفعت الدينار (BaridiMob/CCP)" : "I paid the DZD (BaridiMob/CCP)");
        payBtn.addEventListener("click", function () {
          updateOrder(o.id, { done: 2 });
          renderOrders();
        });
        btns.appendChild(payBtn);
      }
      if (o.status === "pending-accept" && o.done === 2) {
        var proofBtn = document.createElement("button");
        proofBtn.className = "btn-step";
        proofBtn.textContent = lang === "ar" ? "رفعت إثبات الدفع في البوت" : "I uploaded payment proof in the bot";
        proofBtn.addEventListener("click", function () {
          updateOrder(o.id, { done: 3, status: "active" });
          renderOrders();
        });
        btns.appendChild(proofBtn);
      }
      if (o.status === "active") {
        var confirmBtn = document.createElement("button");
        confirmBtn.className = "btn-confirm";
        confirmBtn.textContent = lang === "ar" ? "أكّد وصول اليوان" : "Confirm CNY received";
        confirmBtn.addEventListener("click", function () {
          justCompletedId = o.id; // v3: success pop on the row that just completed
          updateOrder(o.id, { status: "completed", done: 6 });
          renderOrders(); renderWallet();
          haptic("success");
        });
        var disputeBtn = document.createElement("button");
        disputeBtn.className = "btn-dispute";
        disputeBtn.textContent = lang === "ar" ? "نزاع" : "Dispute";
        disputeBtn.addEventListener("click", function () {
          updateOrder(o.id, { status: "dispute" });
          renderOrders();
        });
        btns.appendChild(confirmBtn); btns.appendChild(disputeBtn);
      }
      var shareBtn = document.createElement("button");
      shareBtn.className = "btn-share";
      shareBtn.textContent = lang === "ar" ? "شارك الإيصال" : "Share receipt";
      shareBtn.addEventListener("click", function () {
        shareText(receiptText(o), null);
        shareBtn.textContent = lang === "ar" ? "تم النسخ" : "Copied";
      });
      btns.appendChild(shareBtn);
      li.appendChild(btns);
      ul.appendChild(li);
    });
    renderWallet();
  }

  /* ---------- referral / agents ---------- */
  function base36(n) { var chars = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ", s = ""; do { s = chars[n % 36] + s; n = Math.floor(n / 36); } while (n > 0); return s; }
  var refCode = null;
  if (tg && tg.initDataUnsafe && tg.initDataUnsafe.user && tg.initDataUnsafe.user.id) {
    refCode = "YS" + base36(tg.initDataUnsafe.user.id);
  }
  if (refCode) {
    $("myRefCode").textContent = refCode;
    $("myRefLink").textContent = refCode;
  }
  $("copyRefBtn").addEventListener("click", function () {
    if (!refCode) {
      $("copyResult").textContent = lang === "ar" ? "افتح التطبيق من داخل تيليغرام أولاً لعرض كودك." : "Open the app from inside Telegram first to see your code.";
      return;
    }
    shareText("t.me/YuanSwapbot?start=" + refCode, $("copyResult"));
  });
  $("applyAgentBtn").addEventListener("click", function () {
    $("applyResult").textContent = lang === "ar"
      ? "استلمنا طلبك كوكيل — admin يوافق على كل وكيل فردياً قبل التفعيل، وسيتواصل معك في البوت."
      : "Agent application received — the admin approves each agent individually before activation and will contact you in the bot.";
    haptic("success");
  });

/* ============================================================================
   YuanSwap Mini App — PROFILE fragment JS (v4, white + gold premium)
   ----------------------------------------------------------------------------
   PASTE INSIDE the main IIFE in miniapp/app.js, after the referral/agents
   block (after the copyRefBtn / applyAgentBtn listeners) — see
   INTEGRATION.md §3. It MUST live inside the IIFE: it uses the IIFE-scoped
   helpers $, t(), L(), lang, tg, refCode, referralCount(), trialCredits(),
   completedCount(), loadStore(), saveStore(), shareText(), openShareSheet(),
   haptic(), fmtInt, REFERRAL_REWARD_DZD and STRINGS. Do NOT load it as a
   separate <script> — those helpers are not globals.

   Verification status contract (V-C28 NEUTRALIZATION):
   - The Mini App NEVER renders an approved / rejected / pending badge.
     There is NO local verification status anywhere in this file: no
     status field in the store, no status-writer bridge (the old one
     was forgeable from the dev console), no badge element. The badge
     span is removed from index.html and the profile keeps only the
     verify button + the "status lives in the bot: /profile" note.
   - Verification status lives ONLY in the bot: /profile. The verify
     button hands the user to the BOT, where /verify runs (the Mini
     App cannot receive photos). Inside Telegram it uses
     tg.sendData({action:"verify"}) — the bot receives a web_app_data
     message and starts /verify; outside Telegram it opens t.me/YuanSwapbot.
   - P2P trades likewise come from the local store (p2pTrades, default 0);
     the bot's /profile is the source of truth (the UI says so).
   ========================================================================== */

/* ---------- profile strings (merge into STRINGS; AR/EN/FR) ---------- */
var PROFILE_STRINGS = {
  ar: {
    nav_profile: "حسابي",
    profile_title: "حسابي",
    profile_lang: "اللغة",
    profile_verify_hint: "التوثيق اختياري: شارة «موثّق» وثقة أكبر في السوق. أرسل صورة الهوية + سيلفي في البوت — لا صور هنا.",
    profile_verify_btn: "وثّق حسابي في البوت",
    profile_verify_sent: "فتحنا البوت — أكمل التوثيق هناك بالأمر /verify (صورة الهوية + سيلفي).",
    profile_verify_open: "افتح البوت من تيليغرام وأرسل /verify للتوثيق.",
    profile_referral_title: "كود الإحالة",
    profile_referral_hint: "كل صديق ينضم عبر رابطك = طلب تجريبي ¥1 مجاني (بقيمة 40 دج) — بلا حد.",
    profile_copy: "نسخ رابط الإحالة",
    profile_share: "شارك رابط الدعوة",
    profile_stats_title: "حسابي بالأرقام",
    profile_stat_credits: "طلبات ¥1 مجانية",
    profile_stat_invited: "مدعوون",
    profile_stat_orders: "طلبات مكتملة",
    profile_stat_trials: "طلبات تجريبية مستعملة",
    profile_stat_p2p: "صفقات P2P مكتملة",
    profile_local_note: "الأرقام من هذا الجهاز — حسابك الكامل (بما فيه التوثيق) في البوت: /profile",
    profile_name_unknown: "مستخدم YuanSwap",
    profile_open_tg_hint: "افتح التطبيق من داخل تيليغرام لعرض اسمك وكودك."
  },
  en: {
    nav_profile: "Profile",
    profile_title: "My profile",
    profile_lang: "Language",
    profile_verify_hint: "Verification is optional: a «verified» badge and more trust in the market. Send your ID photos + selfie in the bot — no photos here.",
    profile_verify_btn: "Verify my account in the bot",
    profile_verify_sent: "Opened the bot — finish verification there with /verify (ID photos + selfie).",
    profile_verify_open: "Open the bot from Telegram and send /verify to verify.",
    profile_referral_title: "Referral code",
    profile_referral_hint: "Every friend who joins through your link = one free ¥1 trial order (worth 40 DZD) — no limit.",
    profile_copy: "Copy referral link",
    profile_share: "Share invite link",
    profile_stats_title: "My account in numbers",
    profile_stat_credits: "Free ¥1 orders",
    profile_stat_invited: "Invited",
    profile_stat_orders: "Completed orders",
    profile_stat_trials: "Trial orders used",
    profile_stat_p2p: "Completed P2P trades",
    profile_local_note: "Numbers from this device — your full account (verification included) is in the bot: /profile",
    profile_name_unknown: "YuanSwap user",
    profile_open_tg_hint: "Open the app from inside Telegram to see your name and code."
  },
  fr: {
    nav_profile: "Profil",
    profile_title: "Mon profil",
    profile_lang: "Langue",
    profile_verify_hint: "La vérification est facultative : un badge « vérifié » et plus de confiance sur le marché. Envoie tes photos d'identité + selfie dans le bot — aucune photo ici.",
    profile_verify_btn: "Vérifier mon compte dans le bot",
    profile_verify_sent: "Bot ouvert — termine la vérification là-bas avec /verify (photos d'identité + selfie).",
    profile_verify_open: "Ouvre le bot depuis Telegram et envoie /verify pour vérifier.",
    profile_referral_title: "Code de parrainage",
    profile_referral_hint: "Chaque ami venu via ton lien = une commande d'essai de ¥1 gratuite (d'une valeur de 40 DZD) — sans limite.",
    profile_copy: "Copier le lien de parrainage",
    profile_share: "Partager le lien d'invitation",
    profile_stats_title: "Mon compte en chiffres",
    profile_stat_credits: "Commandes ¥1 gratuites",
    profile_stat_invited: "Invités",
    profile_stat_orders: "Commandes terminées",
    profile_stat_trials: "Commandes d'essai utilisées",
    profile_stat_p2p: "Échanges P2P terminés",
    profile_local_note: "Chiffres de cet appareil — ton compte complet (vérification incluse) est dans le bot : /profile",
    profile_name_unknown: "Utilisateur YuanSwap",
    profile_open_tg_hint: "Ouvre l'application depuis Telegram pour voir ton nom et ton code."
  }
};
(function mergeProfileStrings() {
  var l, k;
  for (l in PROFILE_STRINGS) {
    if (!STRINGS[l]) STRINGS[l] = {};
    for (k in PROFILE_STRINGS[l]) STRINGS[l][k] = PROFILE_STRINGS[l][k];
  }
})();

/* ---------- render ---------- */
function renderProfile() {
  var el = $("tab-profile");
  if (!el) return; // HTML fragment not pasted yet — stay silent.
  var user = (tg && tg.initDataUnsafe && tg.initDataUnsafe.user) || null;
  var name = user
    ? [user.first_name, user.last_name].filter(Boolean).join(" ") || t("profile_name_unknown")
    : t("profile_name_unknown");
  var nameEl = $("pfName");
  if (nameEl) nameEl.textContent = name;
  var avatarEl = $("pfAvatar");
  if (avatarEl) avatarEl.textContent = (name || "?").trim().charAt(0) || "?";
  var langEl = $("pfLang");
  if (langEl) langEl.textContent = L("العربية", "English", "Français");

  // Referral code + link (same refCode the agents tab already computes).
  var codeEl = $("pfRefCode"), linkEl = $("pfRefLink");
  if (codeEl) codeEl.textContent = refCode || "—";
  if (linkEl) linkEl.textContent = refCode || "—";

  // Stats — device-local, same pattern as the agents tab.
  var s = loadStore();
  var set = function (id, v) { var n = $(id); if (n) n.textContent = String(v); };
  set("pfCredits", trialCredits());
  set("pfInvited", referralCount());
  set("pfOrders", completedCount());
  set("pfTrials", s.trialOrdersUsed || 0);
  set("pfP2p", s.p2pTrades || 0);

  // Verification: the Mini App NEVER renders a status badge (V-C28 —
  // local state is forgeable from the dev console). The verify button
  // always stays visible and the hint always points at the bot, where
  // /profile is the source of truth.
  var hint = $("pfVerifyHint");
  if (hint) hint.textContent = t("profile_verify_hint");
  if (!user) {
    var res = $("pfVerifyResult");
    if (res) res.textContent = t("profile_open_tg_hint");
  }
}

/* ---------- verify button: hand off to the bot (no photos in Mini App) ---------- */
(function bindProfileActions() {
  var verifyBtn = $("pfVerifyBtn");
  if (verifyBtn) verifyBtn.addEventListener("click", function () {
    var out = $("pfVerifyResult");
    var done = false;
    if (tg && typeof tg.sendData === "function") {
      try {
        tg.sendData(JSON.stringify({ action: "verify" }));
        done = true; // WebApp closes; the bot receives web_app_data.
      } catch (e) { done = false; }
    }
    if (!done) {
      var url = "https://t.me/YuanSwapbot";
      if (tg && tg.openTelegramLink) {
        try { tg.openTelegramLink(url); done = true; } catch (e) { done = false; }
      }
      if (!done) window.open(url, "_blank");
    }
    if (out) out.textContent = t("profile_verify_sent");
    haptic("success");
  });

  var copyBtn = $("pfCopyBtn");
  if (copyBtn) copyBtn.addEventListener("click", function () {
    if (!refCode) {
      var r = $("pfCopyResult");
      if (r) r.textContent = t("profile_open_tg_hint");
      return;
    }
    shareText("t.me/YuanSwapbot?start=" + refCode, $("pfCopyResult"));
  });

  var shareBtn = $("pfShareBtn");
  if (shareBtn) shareBtn.addEventListener("click", function () {
    if (!refCode) {
      var r2 = $("pfCopyResult");
      if (r2) r2.textContent = t("profile_open_tg_hint");
      return;
    }
    var shared = false;
    if (typeof openShareSheet === "function") {
      try { shared = !!openShareSheet("t.me/YuanSwapbot?start=" + refCode,
        t("profile_referral_hint")); } catch (e) { shared = false; }
    }
    if (!shared) {
      shareText("t.me/YuanSwapbot?start=" + refCode, $("pfCopyResult"));
    }
  });
})();

/* ---------- bridge: render only — NO verification-status writer ----------
   (V-C28: the old status-writer bridge was forgeable from the dev
   console, so it is gone. Verification status lives in the bot.) */
window.YuanSwapProfile = {
  render: renderProfile
};

  /* ---------- feed: daily card ---------- */
  $("shareDailyBtn").addEventListener("click", function () {
    shareText($("dailyCard").textContent, $("shareDailyResult"));
  });

  /* ---------- v4 motion: marquee, hero 3D tilt + parallax, reveal ----------
     Research §11: 120–200ms, transform + opacity only, ≤10 concurrent
     animations, 100ms tap acknowledgement, marquee = one cheap translateX
     loop paused when hidden / reduced-motion / touch-hold, low-end degrade.
     v4: stronger tilt (10°/9°), coins counter-rotate via --crx/--cry and drift
     with scroll via --py — all composed in .hero-coins' single CSS transform. */
  var prefersReducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var isLowEnd = (navigator.deviceMemory && navigator.deviceMemory <= 2) ||
    (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);
  if (isLowEnd) document.body.classList.add("low-end");

  function flashDigits(el) { // 150ms digit flash on live converter recalc
    if (!el || prefersReducedMotion) return;
    el.classList.remove("digit-flash");
    void el.offsetWidth;
    el.classList.add("digit-flash");
  }
  function initMarquee() {
    var track = $("marqueeTrack");
    if (!track) return;
    var group = track.querySelector(".marquee-group");
    if (!group || track.children.length > 1) return;
    var clone = group.cloneNode(true);
    clone.setAttribute("aria-hidden", "true");
    track.appendChild(clone);
    document.addEventListener("visibilitychange", function () {
      track.style.animationPlayState = document.hidden ? "paused" : "";
    });
  }
  function initHeroTilt() {
    var hero = document.querySelector(".hero");
    if (!hero || prefersReducedMotion || isLowEnd) return;
    if (!window.matchMedia || !window.matchMedia("(pointer: fine)").matches) return; // touch: tilt off, coins still float
    var raf = null;
    var heroRect = null;
    function cacheRect() { heroRect = hero.getBoundingClientRect(); }
    hero.addEventListener("pointerenter", function () { cacheRect(); hero.style.willChange = "transform"; });
    window.addEventListener("resize", cacheRect);
    hero.addEventListener("pointermove", function (e) {
      if (raf) return;
      raf = requestAnimationFrame(function () {
        raf = null;
        var r = heroRect || hero.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        hero.style.setProperty("--ry", (px * 10).toFixed(2) + "deg");
        hero.style.setProperty("--rx", (-py * 9).toFixed(2) + "deg");
        // coins counter-rotate a touch, so depth reads while the hero tilts
        hero.style.setProperty("--cry", (-px * 5).toFixed(2) + "deg");
        hero.style.setProperty("--crx", (py * 4).toFixed(2) + "deg");
      });
    });
    hero.addEventListener("pointerleave", function () {
      hero.style.willChange = "";
      hero.style.setProperty("--rx", "0deg");
      hero.style.setProperty("--ry", "0deg");
      hero.style.setProperty("--crx", "0deg");
      hero.style.setProperty("--cry", "0deg");
    });
  }
  function initHeroParallax() {
    var hero = document.querySelector(".hero");
    if (!hero || prefersReducedMotion || isLowEnd) return;
    var ticking = false;
    var heroVisible = true;
    if ("IntersectionObserver" in window) {
      var heroIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          heroVisible = en.isIntersecting;
          document.body.classList.toggle("hero-off", !heroVisible);
        });
      }, { threshold: 0 });
      heroIO.observe(hero);
    }
    window.addEventListener("scroll", function () {
      if (!heroVisible) return;
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        ticking = false;
        var y = Math.max(-60, Math.min(60, window.scrollY || 0));
        hero.style.setProperty("--py", (y * 0.12).toFixed(1) + "px");
      });
    }, { passive: true });
  }
  function initReveal() {
    var els = document.querySelectorAll("#tab-home .card, #tab-topup .convert, #tab-market .card");
    if (!els.length) return;
    if (prefersReducedMotion || isLowEnd || !("IntersectionObserver" in window)) {
      els.forEach(function (el) { el.classList.add("in"); });
      return;
    }
    els.forEach(function (el) { el.classList.add("reveal"); });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.08 });
    els.forEach(function (el) { io.observe(el); });
  }
  function initSheetSwipe() {
    // More sheet: 200–300ms slide-up (CSS) + swipe-down to dismiss, RTL-aware.
    var sheet = $("moreSheet");
    if (!sheet || !("ontouchstart" in window)) return;
    var startY = null, dy = 0;
    sheet.addEventListener("touchstart", function (e) {
      startY = e.touches[0].clientY; dy = 0;
      sheet.classList.add("dragging");
    }, { passive: true });
    sheet.addEventListener("touchmove", function (e) {
      if (startY == null) return;
      dy = Math.max(0, e.touches[0].clientY - startY);
      sheet.style.transform = "translate(-50%, " + dy + "px)";
    }, { passive: true });
    sheet.addEventListener("touchend", function () {
      sheet.classList.remove("dragging");
      sheet.style.transform = "";
      if (dy > 80) closeMore();
      startY = null; dy = 0;
    });
  }

  /* ---------- init ---------- */
  placeInput(); // dir defaults to CNY: the amount input starts in the receive tile
  renderWallet();
  renderPromo();
  renderMarket();
  renderOrders();
  initMarquee();
  initHeroTilt();
  initHeroParallax();
  initReveal();
  initSheetSwipe();
  applyLang();
})();
