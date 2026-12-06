/* YuanSwap Mini App — v2 premium redesign (2026-12-06).
   REAL model — no fake balances, no fake sellers, no invented numbers.
   Pricing / caps / masking UNCHANGED from v1 (design rebuild only):
   Tiers (DZD per ¥1): <¥1,000 -> 40.80; ¥1,000-¥4,999 -> 40.50; ¥5,000+ -> 40.30.
   Caps: ¥5,000/order, 200,000 DZD/day, new users ¥2,000 until 3 trades.
   First order free up to ¥50, once per user (Saif covers it as an offer).
   USD rate 1 USD = 6.67 CNY (snapshot 2026-12-05, provisional until Saif confirms).
   MASKING RULE: Saif's payment details are the literal placeholder "XXXX".
   QR top-up: Saif's payment QR is a labelled PLACEHOLDER in the HTML —
   never a real or invented payment QR. User QR uploads are attached to the
   order for Saif to read (no automatic decoding is claimed).
   Design: Binance convert tiles + Bitget live-quote countdown + BitMart
   gold-gradient hero. Icons: custom inline SVG sprite (no emoji in UI). */
(function () {
  "use strict";

  /* ---------- constants (unchanged from v1) ---------- */
  var TIER_SMALL = 40.80;    // < ¥1,000
  var TIER_MID = 40.50;       // ¥1,000 - ¥4,999
  var TIER_BIG = 40.30;       // ¥5,000+
  var TRIAL_MAX_CNY = 50;     // first order free up to ¥50, once per user
  var MAX_ORDER_CNY = 5000;
  var DAILY_LIMIT_DZD = 200000;
  var NEW_USER_MAX_CNY = 2000;
  var TAKER_FEE_RATE = 0.005; // 0.5%, min 50 / max 500 DZD; maker 0%
  var TAKER_FEE_MIN = 50;
  var TAKER_FEE_MAX = 500;
  var COMPANY_STOCK_CNY = null; // unset until Saif confirms real stock — never invent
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
  var USD_RATE_CONFIRMED = false; // provisional until Saif confirms the USD rail
  var USDT_TRC20_ADDRESS = "XXXX"; // masked placeholder — Saif provides the real address
  var SAIF_BARIDIMOB = "XXXX";   // masked placeholder — Saif provides the real number
  var SAIF_CCP_RIP = "XXXX";     // masked placeholder — Saif provides the real RIP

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
    "بانتظار قبول سيف — تأكيد مخزون اليوان",
    "ادفع الدينار (BaridiMob/CCP)",
    "ارفع إثبات الدفع (لقطة / رقم العملية)",
    "سيف يؤكد وصول الدينار",
    "دفع اليوان إلى Alipay",
    "مكتمل — الإيصال",
  ];
  var P2P_STAGES = [
    "إنشاء/مطابقة — السعر مقفل 30 دقيقة",
    "دفع المشتري الدينار إلى الضمان",
    "تأكيد الضمان (سيف)",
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
  function svgIcon(name, cls) { return '<svg class="ic ' + (cls || "ic-sm") + '"><use href="#' + name + '"/></svg>'; }

  /* ---------- i18n (Arabic first, English toggle) ---------- */
  var STRINGS = {
    ar: {
      nav_home: "الرئيسية", nav_market: "السوق", nav_topup: "اشحن", nav_orders: "طلباتي",
      nav_agents: "الوكلاء", nav_more: "المزيد",
      nav_feed: "الخلاصة", nav_create: "انشر إعلاناً", nav_close: "إغلاق",
      brand_sub: "سوق اليوان P2P · الجزائر",
      real_note: "نسخة حقيقية — طلباتك تصل إلى سيف مباشرة، والدفع دينار حقيقي (BaridiMob/CCP) أو دولار (USDT TRC20)، واليوان يصل إلى حساب الاستلام الذي تختاره (Alipay / WeChat Pay / بنك صيني).",
      ticker_company: "الشركة", ticker_p2p: "أفضل P2P", ticker_ref: "المرجع",
      ticker_src: "لقطة أسعار حقيقية",
      hero_label: "سعر اليوم — ¥1 =", hero_cur: "دج", hero_sub: "الشركة · سعر مثبّت 30 دقيقة · إلغاء مجاني قبل الدفع",
      cta_topup: "اشحن يوان", cta_market: "سوق P2P",
      trial_title: "أول طلب حتى ¥50 مجاناً — مرة واحدة",
      trial_text: "جرّب الخدمة بلا مخاطرة: أول طلب لك حتى ¥50 مجاني تماماً، مرة واحدة لكل مستخدم. سيف يتحمّل التكلفة كعرض تعريفي.",
      trial_cta: "ابدأ طلبك المجاني",
      trial_available: "أول طلب مجاني متاح لك — لم تستعمله بعد.",
      trial_used: "استعملت طلبك المجاني — شكراً لثقتك.",
      wallet_title: "محفظتي", wallet_hint: "أرصدتك هنا 0 حتى تكمل أول طلب — اليوان يصل مباشرة إلى حساب الاستلام الذي تختاره (Alipay / WeChat Pay / بنك صيني)، والدينار لا يُحفظ هنا.",
      wallet_received: "يوان مستلم حتى الآن: ", wallet_orders: "طلبات مكتملة: ",
      counters_title: "السوق الآن", counter_orders: "طلبات مكتملة", counter_volume: "يوان منقول", counter_time: "متوسط التنفيذ",
      counters_best_buy: "أفضل شراء P2P", counters_best_sell: "أفضل بيع P2P",
      counters_hint: "0 طلبات مكتملة — كن الأول. لا أرقام مختلقة أبداً.",
      escrow_title: "الضمان — يُقال نصاً",
      escrow_text: "الضمان: سيف فرح (الجزائر) يحمل مبلغ الدينار في حسابه حتى تأكيد وصول اليوان. ليس بنكاً ولا شركة مرخّصة ولا وسيطاً محايداً بالمعنى القانوني — بل شخص معلوم يمكن الوصول إليه ومحاسبته.",
      faq_title: "الأسئلة الشائعة",
      faq_q1: "كيف يعمل الشحن المباشر؟", faq_a1: "تطلب المبلغ وتختار قناة الاستلام (Alipay أو WeChat Pay أو بنك صيني) وعملة الدفع (دينار أو دولار)، يقبل سيف الطلب بعد تأكيد مخزون اليوان، تدفع (BaridiMob/CCP للدينار، USDT TRC20 للدولار) وترفع إثبات الدفع، فيصل اليوان إلى حساب الاستلام الذي اخترته في الجزائر. بلا حد أدنى، والحد الأقصى ¥5,000 للطلب الواحد.",
      faq_q2: "من يدير YuanSwap هنا؟", faq_a2: "يديره سيف فرح من الجزائر — شحن مباشر وسوق P2P. للدعم: @Saif_Farah_bot.",
      faq_q3: "هل المال هنا حقيقي؟", faq_a3: "نعم — هذه نسخة حقيقية: الطلبات تصل إلى سيف، والدفع دينار حقيقي (أو دولار USDT TRC20)، واليوان يصل إلى حساب الاستلام الذي اخترته فعلاً. لا ترسل مالاً إلا بعد قبول سيف للطلب وظهور بيانات الدفع في البوت.",
      faq_q4: "ما هي حدود الطلب؟", faq_a4: "بلا حد أدنى — اطلب بأي مبلغ. الحد الأقصى ¥5,000 للطلب (≈ 200,000 دج) و200,000 دج في اليوم. المستخدم الجديد: ¥2,000 للطلب حتى 3 صفقات مكتملة.",
      faq_q5: "ما هو أول طلب مجاني؟", faq_a5: "أول طلب لك حتى ¥50 مجاني تماماً — مرة واحدة لكل مستخدم. إن كان طلبك أكبر من ¥50، تدفع الفرق فقط بالسعر العادي. سيف يتحمّل التكلفة كعرض تعريفي.",
      scam_title: "مركز مكافحة الاحتيال",
      scam_1: "لن نطلب منك أبداً كلمة سر Alipay أو رمز تحقق أو عبارة استرداد.",
      scam_2: "لا تدفع أبداً للبائع مباشرة — الدينار يذهب لحساب الضمان (سيف) فقط.",
      scam_3: "تأكد دائماً أن البوت هو @YuanSwapbot بالضبط.",
      scam_4: "لا توجد «رسوم تحرير» ولا «دفعة ثانية» — أي طلب كهذا احتيال.",
      scam_5: "شككت في شيء؟ تواصل مع سيف: @Saif_Farah_bot",
      topup_title: "شحن مباشر — ادفع بالدينار أو الدولار، واستلم يوان",
      topup_sub: "ثلاث خطوات فقط — بلا تعقيد، وبالدينار من BaridiMob أو CCP.",
      step_1: "المبلغ", step_2: "قناة الاستلام", step_3: "الدفع",
      next_hint: "ماذا بعد؟ تكتب المبلغ ← تختار أين يصلك اليوان ← ترسل الطلب، سيف يقبله، تدفع بالدينار، ويصلك اليوان.",
      tier_small: "أقل من ¥1,000", tier_hint: "السعر يتغيّر تلقائياً حسب المبلغ. أول طلب حتى ¥50 مجاني — مرة واحدة.",
      tier_tag_1: "البداية", tier_tag_2: "الأكثر شيوعاً", tier_tag_3: "أفضل سعر",
      pay_currency_label: "عملة الدفع — بأي عملة تدفع؟",
      pay_dzd: "دينار DZD — BaridiMob / CCP", pay_usd: "دولار USD — USDT (TRC20)",
      usd_rail_note: "مسار الدولار قيد التأكيد من سيف — الخيار الافتراضي USDT (TRC20)، والعنوان XXXX حتى يؤكده سيف. سعر الدولار المرجعي: 1 USD = ‏6.67 CNY (لقطة 2026-12-05) — السعر النهائي يثبّته سيف عند قبول الطلب.",
      conv_from: "تدفع", conv_to: "تستلم",
      conv_pay_hint: "اكتب المبلغ — أو اختر مبلغاً سريعاً بالأسفل",
      conv_receive_on: "على", conv_rate: "السعر:", conv_fee: "رسوم 0 دج",
      conv_lock: "السعر مثبّت 30 دقيقة", conv_free_tag: "أول طلب مجاني",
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
      topup_start: "أرسل الطلب إلى سيف",
      qr_dest_label: "أو قدّم حسابك برمز QR",
      qr_dest_hint: "امسح رمز حسابك بالكاميرا أو ارفع صورته — نرسله مع الطلب ليقرأه سيف عند التأكيد.",
      qr_scan: "امسح رمز QR", qr_upload: "ارفع صورة الرمز",
      qr_attached: "تم إرفاق رمز QR الخاص بك",
      pay_method_label: "طريقة الدفع بالدينار — اختر كيف تدفع",
      pay_method_baridimob_hint: "حوّل من تطبيق BaridiMob",
      pay_method_ccp_hint: "حوّل من تطبيق CCP",
      pay_method_qr: "امسح رمز QR",
      pay_method_qr_hint: "امسح رمز الدفع بالكاميرا",
      qr_placeholder_badge: "رمز مؤقت — يُضاف قريباً",
      qr_placeholder_text: "هذا رمز للعرض فقط ولا يُمسح. سيضيف سيف رمز BaridiMob / CCP الحقيقي هنا — امسحه من تطبيق BaridiMob أو CCP عندها للدفع مباشرة.",
      pay_baridimob_line: "رقم BaridiMob:", pay_ccp_line: "CCP RIP:",
      pc_title: "بطاقة السعر الشفافة", pc_rate: "السعر", pc_pay: "تدفع", pc_receive: "تستلم",
      pc_tier: "الفئة", pc_pay_via: "الدفع", pc_fee: "الرسوم", pc_margin: "هامش الشركة",
      pc_note: "السعر مثبّت 30 دقيقة · إلغاء مجاني قبل الدفع · أو ادفع بمسح رمز QR في خطوة الدفع",
      track_title: "تتبّع الطلب",
      track_note: "سيف يؤكد الطلب في محادثة البوت (@YuanSwapbot) بعد التحقق من مخزون اليوان — لا تدفع أي دينار قبل ظهور بيانات الدفع هناك.",
      pay_details_title: "بيانات الدفع — تُستبدل بالقيم الحقيقية عندما يجهّزها سيف",
      pay_details_usd_flag: "— مسار الدولار قيد التأكيد من سيف.",
      pay_details_hint: "لا ترسل أي مبلغ قبل أن يؤكد سيف الطلب وتظهر بيانات الدفع الحقيقية في البوت.",
      receipt_share: "شارك الإيصال",
      market_title: "سوق P2P — شراء وبيع اليوان",
      market_buy: "شراء يوان", market_sell: "بيع يوان",
      filter_cheapest: "الأرخص أولاً", filter_verified: "الموثّقون فقط", filter_all: "الكل",
      market_note: "الترتيب بالسعر دائماً. عرض الشركة مثبّت في الأعلى وموسوم بوضوح. السوق يبدأ فارغاً بصدق — الإعلانات هنا حقيقية فقط.",
      market_create: "انشر إعلاناً",
      market_empty: "لا توجد إعلانات بعد — كن أول من ينشر إعلاناً في السوق.",
      market_escrow: "الضمان: المشتري يحوّل الدينار إلى حساب سيف (BaridiMob/CCP) — لا إلى البائع مباشرة أبداً. يُفرج عنه بعد تأكيد وصول اليوان أو تلقائياً بعد ساعتين بلا نزاع.",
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
      agents_levels: "المستويات: مُحيل 100 دج/مدعو نشط · نشط (10 مدعوين) 150 دج + 0.1% لـ 90 يوماً · وكيل (50 مدعواً + موافقة سيف) 0.3% حجم + 200 دج/نشط.",
      agents_board: "لوحة المتصدرين (أسبوعية)",
      agents_board_empty: "لا متصدرين بعد — تُعرض هنا أرقام حقيقية فقط من السجلّ. لا أرقام مختلقة أبداً.",
      agents_apply: "قدّم كوكيل", agents_apply_text: "وكلاء التسويق (أفراد وشركات) يجلبون المستخدمين مقابل عمولة. سيف يوافق على كل وكيل فردياً.",
      agents_apply_btn: "قدّم طلب وكيل",
      agents_rules: "قواعد الوكيل: ممنوع الوعود الكاذبة («اربح»، «مضمون 100%»)، ممنوع الرسائل الجماعية العشوائية، ممنوع انتحال صفة الشركة. مخالفة واحدة مثبتة = إيقاف العمولة + إلغاء الوكالة.",
      feed_title: "الخلاصة — الطلبات العامة", feed_card: "بطاقة السعر اليومية — قابلة للمشاركة",
      feed_share: "شارك بطاقة اليوم",
      feed_list: "خلاصة الطلبات العامة",
      feed_empty: "لا طلبات عامة بعد — تُنشر هنا الطلبات بموافقة صريحة من أصحابها فقط (الاسم الأول + أول حرف فقط). كن الأول.",
      feed_receipts: "سجلّ الإيصالات العام",
      feed_receipts_empty: "أرقام طلبات متسلسلة (YS-0001…) مع الحالة والمبلغ — بلا أسماء. لا طلبات بعد.",
      footer_1: "يديره سيف فرح — الجزائر | @Saif_Farah_bot",
      footer_2: "Mini App حقيقية — النسخة الجديدة · استضافة GitHub Pages: YuanSwap.github.io/yuanswap-miniapp",
    },
    en: {
      nav_home: "Home", nav_market: "Market", nav_topup: "Top up", nav_orders: "My orders",
      nav_agents: "Agents", nav_more: "More",
      nav_feed: "Feed", nav_create: "Post an ad", nav_close: "Close",
      brand_sub: "CNY P2P market · Algeria",
      real_note: "Real version — your orders go straight to Saif; payment is real DZD (BaridiMob/CCP) or USD (USDT TRC20), and CNY arrives in the payout account you choose (Alipay / WeChat Pay / Chinese bank).",
      ticker_company: "Company", ticker_p2p: "Best P2P", ticker_ref: "Reference",
      ticker_src: "real price snapshot",
      hero_label: "Today's rate — ¥1 =", hero_cur: "DZD", hero_sub: "Company · price locked 30 min · free cancel before payment",
      cta_topup: "Top up CNY", cta_market: "P2P Market",
      trial_title: "First order up to ¥50 free — once",
      trial_text: "Try the service risk-free: your first order up to ¥50 is completely free, once per user. Saif covers the cost as an introductory offer.",
      trial_cta: "Start your free order",
      trial_available: "Your free first order is available — not used yet.",
      trial_used: "You have used your free first order — thank you for your trust.",
      wallet_title: "My wallet", wallet_hint: "Your balances here are 0 until your first completed order — CNY goes straight to the payout account you choose (Alipay / WeChat Pay / Chinese bank), and no DZD is held here.",
      wallet_received: "CNY received so far: ", wallet_orders: "Completed orders: ",
      counters_title: "Market now", counter_orders: "Completed orders", counter_volume: "CNY moved", counter_time: "Avg. execution",
      counters_best_buy: "Best P2P buy", counters_best_sell: "Best P2P sell",
      counters_hint: "0 completed orders — be the first. No invented numbers, ever.",
      escrow_title: "Escrow — stated in full",
      escrow_text: "Escrow: Saif Farah (Algeria) holds the DZD amount in his account until CNY arrival is confirmed. Not a bank, not a licensed company, not a neutral escrow in the legal sense — a known person you can reach and hold accountable.",
      faq_title: "FAQ",
      faq_q1: "How does direct top-up work?", faq_a1: "You place the order, pick a payout rail (Alipay, WeChat Pay or Chinese bank) and a pay currency (DZD or USD), Saif accepts it after confirming CNY stock, you pay (BaridiMob/CCP for DZD, USDT TRC20 for USD) and upload payment proof, and CNY arrives in the payout account you chose in Algeria. No minimum; max ¥5,000 per order.",
      faq_q2: "Who runs YuanSwap here?", faq_a2: "Run by Saif Farah from Algeria — direct top-ups and a P2P market. Support: @Saif_Farah_bot.",
      faq_q3: "Is the money here real?", faq_a3: "Yes — this is the real version: orders go to Saif, payment is real DZD (or USD via USDT TRC20), and CNY really arrives in the payout account you chose. Never send money before Saif accepts the order and payment details appear in the bot.",
      faq_q4: "What are the order limits?", faq_a4: "No minimum — order any amount. Max ¥5,000 per order (≈ 200,000 DZD) and 200,000 DZD per day. New users: ¥2,000 per order until 3 completed trades.",
      faq_q5: "What is the free first order?", faq_a5: "Your first order up to ¥50 is completely free — once per user. If your order is larger than ¥50, you pay only the difference at the normal price. Saif covers the cost as an introductory offer.",
      scam_title: "Anti-scam centre",
      scam_1: "We will never ask for your Alipay password, verification code or recovery phrase.",
      scam_2: "Never pay the seller directly — DZD goes to the escrow account (Saif) only.",
      scam_3: "Always check the bot is exactly @YuanSwapbot.",
      scam_4: "There is no «release fee» and no «second payment» — any such request is a scam.",
      scam_5: "Something looks off? Contact Saif: @Saif_Farah_bot",
      topup_title: "Direct top-up — pay in DZD or USD, receive CNY",
      topup_sub: "Just three steps — no hassle, pay in DZD via BaridiMob or CCP.",
      step_1: "Amount", step_2: "Payout rail", step_3: "Payment",
      next_hint: "What happens next? Enter the amount → pick where the CNY goes → send the order, Saif accepts it, you pay in DZD, and the CNY arrives.",
      tier_small: "Under ¥1,000", tier_hint: "Price changes automatically with the amount. First order up to ¥50 free — once.",
      tier_tag_1: "Starter", tier_tag_2: "Most popular", tier_tag_3: "Best rate",
      pay_currency_label: "Pay currency — how do you pay?",
      pay_dzd: "DZD — BaridiMob / CCP", pay_usd: "USD — USDT (TRC20)",
      usd_rail_note: "The USD rail is pending Saif's confirmation — the default option is USDT (TRC20), address XXXX until Saif confirms it. Reference USD rate: 1 USD = 6.67 CNY (snapshot 2026-12-05) — Saif fixes the final rate when accepting the order.",
      conv_from: "You pay", conv_to: "You receive",
      conv_pay_hint: "Enter the amount — or pick a quick amount below",
      conv_receive_on: "on", conv_rate: "Rate:", conv_fee: "0 DZD fee",
      conv_lock: "Rate locked 30 min", conv_free_tag: "Free first order",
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
      topup_start: "Send the order to Saif",
      qr_dest_label: "Or provide your account by QR code",
      qr_dest_hint: "Scan your account QR with the camera or upload its photo — we send it with the order for Saif to read when confirming.",
      qr_scan: "Scan QR code", qr_upload: "Upload QR photo",
      qr_attached: "Your QR code is attached",
      pay_method_label: "How to pay in DZD — pick your way",
      pay_method_baridimob_hint: "Send from the BaridiMob app",
      pay_method_ccp_hint: "Send from the CCP app",
      pay_method_qr: "Scan QR code",
      pay_method_qr_hint: "Scan the payment code with your camera",
      qr_placeholder_badge: "Placeholder code — coming soon",
      qr_placeholder_text: "This code is for display only and does not scan. Saif will add his real BaridiMob / CCP QR here — scan it from the BaridiMob or CCP app to pay directly.",
      pay_baridimob_line: "BaridiMob number:", pay_ccp_line: "CCP RIP:",
      pc_title: "Transparent price card", pc_rate: "Rate", pc_pay: "You pay", pc_receive: "You receive",
      pc_tier: "Tier", pc_pay_via: "Payment", pc_fee: "Fees", pc_margin: "Company margin",
      pc_note: "Rate locked 30 min · free cancel before payment · or pay by scanning the QR code in the payment step",
      track_title: "Track order",
      track_note: "Saif confirms the order in the bot chat (@YuanSwapbot) after checking CNY stock — do not pay any DZD before payment details appear there.",
      pay_details_title: "Payment details — replaced with the real values when Saif has them ready",
      pay_details_usd_flag: "— the USD rail is pending Saif's confirmation.",
      pay_details_hint: "Do not send any amount before Saif confirms the order and the real payment details appear in the bot.",
      receipt_share: "Share receipt",
      market_title: "P2P Market — buy & sell CNY",
      market_buy: "Buy CNY", market_sell: "Sell CNY",
      filter_cheapest: "Cheapest first", filter_verified: "Verified only", filter_all: "All",
      market_note: "Always sorted by price. The company ad is pinned on top and clearly labelled. The market starts empty, honestly — only real ads appear here.",
      market_create: "Post an ad",
      market_empty: "No ads yet — be the first to post an ad in the market.",
      market_escrow: "Escrow: the buyer sends DZD to Saif's account (BaridiMob/CCP) — never to the seller directly. Released after CNY arrival is confirmed, or automatically after 2 hours with no dispute.",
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
      agents_levels: "Levels: referrer 100 DZD/active invitee · active (10 invitees) 150 DZD + 0.1% for 90 days · agent (50 invitees + Saif's approval) 0.3% volume + 200 DZD/active.",
      agents_board: "Leaderboard (weekly)",
      agents_board_empty: "No leaders yet — only real numbers from the ledger are shown here. No fictional leaders.",
      agents_apply: "Apply as an agent", agents_apply_text: "Marketing agents (people & companies) bring users for commission. Saif approves each agent individually.",
      agents_apply_btn: "Apply as an agent",
      agents_rules: "Agent rules: no false promises («earn», «100% guaranteed»), no random mass messages, no impersonating the company. One proven violation = commission stopped + agency cancelled.",
      feed_title: "Feed — public orders", feed_card: "Daily price card — shareable",
      feed_share: "Share today's card",
      feed_list: "Public orders feed",
      feed_empty: "No public orders yet — orders appear here only with their owner's explicit consent (first name + first initial only). Be the first.",
      feed_receipts: "Public receipt log",
      feed_receipts_empty: "Sequential order numbers (YS-0001…) with status and amount — no names. No orders yet.",
      footer_1: "Run by Saif Farah — Algeria | @Saif_Farah_bot",
      footer_2: "Real Mini App — new version · GitHub Pages hosting: YuanSwap.github.io/yuanswap-miniapp",
    },
  };
  var lang = "ar";

  function t(key) { return (STRINGS[lang] && STRINGS[lang][key]) || STRINGS.ar[key] || key; }
  function applyLang() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var key = el.getAttribute("data-i18n");
      if (STRINGS[lang][key] != null) el.textContent = STRINGS[lang][key];
    });
    $("langLabel").textContent = lang === "ar" ? "EN" : "عربي";
    updatePayDirLabel();
    renderTrial();
    renderMarket();
    renderOrders();
    renderWallet();
    previewTopup();
  }
  $("langToggle").addEventListener("click", function () {
    lang = lang === "ar" ? "en" : "ar";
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
  function isTrialFree(cny) {
    var s = loadStore();
    return !s.trialUsed && cny > 0 && cny <= TRIAL_MAX_CNY;
  }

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
  function markTrialUsed() { var s = loadStore(); s.trialUsed = true; saveStore(s); }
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
    if (name === "home") { renderWallet(); renderTrial(); }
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

  /* ---------- trial banner + real wallet (0 until you trade) ---------- */
  function renderTrial() {
    var used = !!loadStore().trialUsed;
    $("trialStatus").textContent = used ? t("trial_used") : t("trial_available");
    $("trialBanner").style.opacity = used ? "0.65" : "1";
  }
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
    if (trial) pay = 0;
    var dzdEquiv = Math.round(cny * rate * 100) / 100; // daily-limit check, both currencies
    return { valid: true, cny: cny, pay: pay, rate: rate, tierName: tierName, trial: trial, dzdEquiv: dzdEquiv };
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
      var r = new FileReader();
      r.onload = function () {
        qrData[rail] = r.result;
        $(rail + "QrImg").src = r.result;
        $(rail + "QrPreview").classList.remove("hidden");
        haptic("success");
      };
      r.readAsDataURL(f);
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
        (USD_RATE_CONFIRMED ? "" : (lang === "ar" ? " (مرجعي — يثبّته سيف)" : " (reference — Saif fixes it)")) +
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
        (o.usdRateConfirmed ? "" : (lang === "ar" ? " (مرجعي — يثبّته سيف)" : " (reference — Saif fixes it)")) +
        " · " + o.rate + " " + (lang === "ar" ? "دج/¥1 مرجع" : "DZD/¥1 ref")
      : (lang === "ar" ? "السعر: " : "Price: ") + o.rate + " " + (lang === "ar" ? "دج/¥1" : "DZD/¥1");
    var recipientLine = o.recipient
      ? "\n" + (lang === "ar" ? "قناة الاستلام: " : "Payout rail: ") + railLabel(rail) + " — " + railRecipientText(rail, o.recipient)
      : "";
    return (lang === "ar" ? "إيصال طلب" : "Order receipt") + "\n" +
      (lang === "ar" ? "رقم الطلب: " : "Order: ") + o.id + "\n" +
      (lang === "ar" ? "النوع: " : "Type: ") + o.kind + "\n" +
      (lang === "ar" ? "المبلغ: " : "Amount: ") + "¥" + fmt(o.cny) + " ← " + fmt(pay.amount) + " " + payLabel +
      (o.trial ? (lang === "ar" ? " (طلب مجاني)" : " (free first order)") : "") + "\n" +
      rateLine + " — " + o.tier + recipientLine + "\n" +
      (lang === "ar" ? "الحالة: " : "Status: ") + o.status + "\n" +
      (lang === "ar" ? "سيف فرح — الجزائر | @YuanSwapbot" : "Saif Farah — Algeria | @YuanSwapbot");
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
    if (lastTopup.trial) markTrialUsed();
    addOrder(order);
    $("topupTrack").classList.remove("hidden");
    var pay = orderPayAmount(order);
    var payLabel = pay.currency === "USD" ? "USD" : "دج";
    $("topupOrderId").textContent = order.id + " — ¥" + fmt(order.cny) + " ← " + fmt(pay.amount) + " " + payLabel +
      " · " + railLabel(rail) +
      (order.trial ? (lang === "ar" ? " — أول طلب مجاني" : " — free first order") : "");
    renderStages($("topupStages"), stages, 1);
    var rc = $("topupReceipt"); rc.classList.remove("hidden");
    rc.textContent = receiptText(order);
    $("shareReceiptBtn").classList.remove("hidden");
    $("shareReceiptBtn").onclick = function () { shareText(receiptText(order), $("shareResult")); };
    document.querySelectorAll("#topupStepper .step").forEach(function (s) { s.classList.add("active"); });
    renderWallet(); renderTrial();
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
    if (isCompany) badges += '<span class="badge company">' + svgIcon("building", "ic-xs") + (lang === "ar" ? "الشركة — سيف" : "Company — Saif") + "</span>";
    if (ad.verified) badges += '<span class="badge verified">' + svgIcon("check", "ic-xs") + (lang === "ar" ? "موثّق" : "Verified") + "</span>";
    if (isCompany && !available) badges += '<span class="badge unavailable">' + (lang === "ar" ? "غير متوفر حالياً" : "Currently unavailable") + "</span>";
    var stockLine = "";
    if (isCompany) {
      stockLine = COMPANY_STOCK_CNY != null
        ? " · " + (lang === "ar" ? "المخزون اليوم: ¥" : "Today's stock: ¥") + fmtInt(COMPANY_STOCK_CNY)
        : " · " + (lang === "ar" ? "المخزون: غير متوفر حالياً — يُحدَّث من سيف" : "Stock: currently unavailable — updated by Saif");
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
    var company = { seller: lang === "ar" ? "الشركة (سيف)" : "Company (Saif)", price: TIER_MID, amount: COMPANY_STOCK_CNY || 0, min: 10, max: MAX_ORDER_CNY, rating: 0, trades: 0, verified: true };
    var box = $("companyAd");
    box.innerHTML = "";
    box.appendChild(adCard(company, true));

    var list = getMyAds().filter(function (a) { return marketSide === "buy" ? a.side === "sell" : a.side === "buy"; });
    if (marketFilter === "verified") list = list.filter(function (a) { return a.verified; });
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
      rating: 0, trades: 0, verified: false,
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
    if (status === "pending-accept") return lang === "ar" ? "بانتظار قبول سيف" : "Pending Saif's acceptance";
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
        (o.trial ? (lang === "ar" ? " — أول طلب مجاني" : " — free first order") : "") +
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
      ? "استلمنا طلبك كوكيل — سيف يوافق على كل وكيل فردياً قبل التفعيل، وسيتواصل معك في البوت."
      : "Agent application received — Saif approves each agent individually before activation and will contact you in the bot.";
    haptic("success");
  });

  /* ---------- feed: daily card ---------- */
  $("shareDailyBtn").addEventListener("click", function () {
    shareText($("dailyCard").textContent, $("shareDailyResult"));
  });

  /* ---------- init ---------- */
  placeInput(); // dir defaults to CNY: the amount input starts in the receive tile
  renderWallet();
  renderTrial();
  renderMarket();
  renderOrders();
  applyLang();
})();
