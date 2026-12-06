/* YuanSwap Mini App — REAL model (2026-12-05), Binance P2P style.
   Saif's order 22:55 CET: no fake balances, no fake sellers, no invented
   numbers. The market starts EMPTY; the company ad shows its stock only
   when Saif sets it (unset = "غير متوفر حالياً"). Free first order:
   up to ¥50 free, once per user, covered by Saif as a marketing offer.
   Direct DZD/USD -> CNY to the user's own payout account. Payout rails
   (Saif 23:07 CET): Alipay, WeChat Pay, Chinese bank — the user picks
   one per order and each rail collects only its own recipient details.
   Pay currency (Saif 23:08 CET): DZD (BaridiMob/CCP) or USD, default
   USDT TRC20. MASKING RULE (Saif 23:08 CET): Saif's personal/payment
   details are the literal placeholder "XXXX" until he provides the real
   values — never real, never invented. USDT TRC20 address is XXXX and
   the USD rail itself is flagged unconfirmed until Saif confirms it.
   USD rate: 1 USD = 6.67 CNY, mid-market snapshot 2026-12-05
   (Finnhub 6.6655; ilovemoney 6.6706) — provisional, Saif fixes the
   final USD rate when he confirms the rail. NO crypto anywhere in the
   UI except the USD payment rail label (pivot plan §9, Law 25-10):
   the flow is DZD/USD -> CNY only. Company tiers (DZD per ¥1):
   <¥1,000 -> 40.80; ¥1,000-¥4,999 -> 40.50; ¥5,000+ -> 40.30.
   Caps: ¥5,000/order, 200,000 DZD/day, new users ¥2,000 until 3 trades.
   Orders are the user's real orders, stored on this device (localStorage)
   and confirmed with Saif in the @YuanSwapbot chat — the static app has
   no backend. Prices are a snapshot from 2026-12-05 (Binance P2P /
   YuanSwap live scans). */
(function () {
  "use strict";

  /* ---------- constants (pivot plan §5, §8; trial per Saif 22:55 CET) ---------- */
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

  /* Payout rails (Saif 23:07 CET): user picks one per top-up order. */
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

  /* Pay currencies (Saif 23:08 CET): DZD or USD. USD rail = USDT TRC20,
     CONFIGURABLE — default shown, Saif must confirm the rail + rate. */
  var USD_CNY_RATE = 6.67;      // 1 USD = 6.67 CNY, mid-market snapshot 2026-12-05
  var USD_RATE_CONFIRMED = false; // provisional until Saif confirms the USD rail
  var USDT_TRC20_ADDRESS = "XXXX"; // masked placeholder — Saif provides the real address
  var SAIF_BARIDIMOB = "XXXX";   // masked placeholder — Saif provides the real number
  var SAIF_CCP_RIP = "XXXX";     // masked placeholder — Saif provides the real RIP

  /* Payout stage text per rail (stage 5 of the top-up flow). */
  var RAIL_PAYOUT_STAGE = {
    alipay: ["دفع اليوان إلى Alipay", "CNY sent to Alipay"],
    wechat: ["دفع اليوان إلى WeChat Pay", "CNY sent to WeChat Pay"],
    bank: ["دفع اليوان إلى الحساب البنكي الصيني", "CNY sent to the Chinese bank account"],
  };
  /* Pay step text per currency (stage 2 of the top-up flow). */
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

  /* ---------- i18n (Arabic first, English toggle) ---------- */
  var STRINGS = {
    ar: {
      nav_home: "الرئيسية", nav_market: "السوق", nav_topup: "اشحن", nav_orders: "طلباتي",
      nav_agents: "الوكلاء", nav_more: "المزيد",
      nav_feed: "الخلاصة", nav_create: "انشر إعلاناً", nav_close: "إغلاق",
      real_note: "نسخة حقيقية — طلباتك تصل إلى سيف مباشرة، والدفع دينار حقيقي (BaridiMob/CCP) أو دولار (USDT TRC20)، واليوان يصل إلى حساب الاستلام الذي تختاره (Alipay / WeChat Pay / بنك صيني).",
      ticker_company: "🏢 الشركة", ticker_p2p: "🤝 أفضل P2P", ticker_ref: "📊 المرجع",
      ticker_src: "لقطة أسعار حقيقية",
      hero_label: "سعر اليوم — ¥1 =", hero_cur: "دج", hero_sub: "الشركة · سعر مثبّت 30 دقيقة · إلغاء مجاني قبل الدفع",
      cta_topup: "💱 اشحن يوان", cta_market: "🤝 سوق P2P",
      trial_title: "🎁 أول طلب حتى ¥50 مجاناً — مرة واحدة",
      trial_text: "جرّب الخدمة بلا مخاطرة: أول طلب لك حتى ¥50 مجاني تماماً، مرة واحدة لكل مستخدم. سيف يتحمّل التكلفة كعرض تعريفي.",
      trial_cta: "ابدأ طلبك المجاني",
      trial_available: "أول طلب مجاني متاح لك — لم تستعمله بعد.",
      trial_used: "استعملت طلبك المجاني — شكراً لثقتك.",
      wallet_title: "💰 محفظتي", wallet_hint: "أرصدتك هنا 0 حتى تكمل أول طلب — اليوان يصل مباشرة إلى حساب الاستلام الذي تختاره (Alipay / WeChat Pay / بنك صيني)، والدينار لا يُحفظ هنا.",
      wallet_received: "يوان مستلم حتى الآن: ", wallet_orders: "طلبات مكتملة: ",
      counters_title: "📊 السوق الآن", counter_orders: "طلبات مكتملة", counter_volume: "يوان منقول", counter_time: "متوسط التنفيذ",
      counters_hint: "0 طلبات مكتملة — كن الأول. لا أرقام مختلقة أبداً.",
      escrow_title: "🛡️ الضمان — يُقال نصاً",
      escrow_text: "الضمان: سيف فرح (الجزائر) يحمل مبلغ الدينار في حسابه حتى تأكيد وصول اليوان. ليس بنكاً ولا شركة مرخّصة ولا وسيطاً محايداً بالمعنى القانوني — بل شخص معلوم يمكن الوصول إليه ومحاسبته.",
      faq_title: "❓ الأسئلة الشائعة",
      faq_q1: "كيف يعمل الشحن المباشر؟", faq_a1: "تطلب المبلغ وتختار قناة الاستلام (Alipay أو WeChat Pay أو بنك صيني) وعملة الدفع (دينار أو دولار)، يقبل سيف الطلب بعد تأكيد مخزون اليوان، تدفع (BaridiMob/CCP للدينار، USDT TRC20 للدولار) وترفع إثبات الدفع، فيصل اليوان إلى حساب الاستلام الذي اخترته في الجزائر. بلا حد أدنى، والحد الأقصى ¥5,000 للطلب الواحد.",
      faq_q2: "من يدير YuanSwap هنا؟", faq_a2: "يديره سيف فرح من الجزائر — شحن مباشر وسوق P2P. للدعم: @Saif_Farah_bot.",
      faq_q3: "هل المال هنا حقيقي؟", faq_a3: "نعم — هذه نسخة حقيقية: الطلبات تصل إلى سيف، والدفع دينار حقيقي (أو دولار USDT TRC20)، واليوان يصل إلى حساب الاستلام الذي اخترته فعلاً. لا ترسل مالاً إلا بعد قبول سيف للطلب وظهور بيانات الدفع في البوت.",
      faq_q4: "ما هي حدود الطلب؟", faq_a4: "بلا حد أدنى — اطلب بأي مبلغ. الحد الأقصى ¥5,000 للطلب (≈ 200,000 دج) و200,000 دج في اليوم. المستخدم الجديد: ¥2,000 للطلب حتى 3 صفقات مكتملة.",
      faq_q5: "ما هو أول طلب مجاني؟", faq_a5: "أول طلب لك حتى ¥50 مجاني تماماً — مرة واحدة لكل مستخدم. إن كان طلبك أكبر من ¥50، تدفع الفرق فقط بالسعر العادي. سيف يتحمّل التكلفة كعرض تعريفي.",
      scam_title: "🛡️ مركز مكافحة الاحتيال",
      scam_1: "لن نطلب منك أبداً كلمة سر Alipay أو رمز تحقق أو عبارة استرداد.",
      scam_2: "لا تدفع أبداً للبائع مباشرة — الدينار يذهب لحساب الضمان (سيف) فقط.",
      scam_3: "تأكد دائماً أن البوت هو @YuanSwapbot بالضبط.",
      scam_4: "لا توجد «رسوم تحرير» ولا «دفعة ثانية» — أي طلب كهذا احتيال.",
      scam_5: "شككت في شيء؟ تواصل مع سيف: @Saif_Farah_bot",
      topup_title: "💱 شحن مباشر — ادفع بالدينار أو الدولار، واستلم يوان",
      tier_small: "أقل من ¥1,000", tier_hint: "السعر يتغيّر تلقائياً حسب المبلغ. أول طلب حتى ¥50 مجاني — مرة واحدة.",
      pay_currency_label: "💵 عملة الدفع — بأي عملة تدفع؟",
      usd_rail_note: "⚠️ مسار الدولار قيد التأكيد من سيف — الخيار الافتراضي USDT (TRC20)، والعنوان XXXX حتى يؤكده سيف. سعر الدولار المرجعي: 1 USD = ‏6.67 CNY (لقطة 2026-12-05) — السعر النهائي يثبّته سيف عند قبول الطلب.",
      rail_label: "📥 قناة الاستلام — أين يصلك اليوان؟",
      rail_alipay: "Alipay", rail_wechat: "WeChat Pay", rail_bank: "بنك صيني",
      topup_amount: "المبلغ باليوان (¥)", topup_alipay: "حساب Alipay المستلم (ID أو رقم الهاتف)",
      topup_name: "الاسم الحقيقي على حساب Alipay", topup_calc: "احسب — Calculate",
      topup_wechat: "حساب WeChat Pay المستلم (WeChat ID أو رقم الهاتف)",
      topup_wechat_name: "الاسم الحقيقي على حساب WeChat",
      topup_bank_name: "الاسم القانوني لصاحب الحساب البنكي",
      topup_bank_account: "رقم الحساب البنكي",
      topup_bank_bank: "اسم البنك",
      topup_bank_swift: "SWIFT / BIC",
      topup_bank_cnaps: "CNAPS (رمز المقاصة الصيني)",
      topup_start: "📩 أرسل الطلب إلى سيف",
      track_title: "📦 تتبّع الطلب",
      track_note: "سيف يؤكد الطلب في محادثة البوت (@YuanSwapbot) بعد التحقق من مخزون اليوان — لا تدفع أي دينار قبل ظهور بيانات الدفع هناك.",
      pay_details_title: "💳 بيانات الدفع — تُستبدل بالقيم الحقيقية عندما يجهّزها سيف",
      pay_details_usd_flag: "— مسار الدولار قيد التأكيد من سيف.",
      pay_details_hint: "لا ترسل أي مبلغ قبل أن يؤكد سيف الطلب وتظهر بيانات الدفع الحقيقية في البوت.",
      receipt_share: "📤 شارك الإيصال",
      market_title: "🤝 سوق P2P — شراء وبيع اليوان",
      market_buy: "🟢 شراء يوان", market_sell: "🔴 بيع يوان",
      filter_cheapest: "الأرخص أولاً", filter_verified: "الموثّقون فقط", filter_all: "الكل",
      market_note: "الترتيب بالسعر دائماً. عرض الشركة مثبّت في الأعلى وموسوم بوضوح. السوق يبدأ فارغاً بصدق — الإعلانات هنا حقيقية فقط.",
      market_create: "＋ انشر إعلاناً",
      market_empty: "لا توجد إعلانات بعد — كن أول من ينشر إعلاناً في السوق.",
      market_escrow: "الضمان: المشتري يحوّل الدينار إلى حساب سيف (BaridiMob/CCP) — لا إلى البائع مباشرة أبداً. يُفرج عنه بعد تأكيد وصول اليوان أو تلقائياً بعد ساعتين بلا نزاع.",
      create_title: "＋ إنشاء إعلان P2P", create_sell: "أبيع يواناً", create_buy: "أشتري يواناً",
      create_price: "السعر (دج / ¥1)", create_amount: "الكمية المتاحة (¥)",
      create_min: "الحد الأدنى للصفقة (¥)", create_max: "الحد الأقصى للصفقة (¥)",
      create_ref: "السعر المرجعي اليوم: الشركة 40.50 · نطاق Binance P2P ‏39.35–40.68 · رسم المنفّذ 0.5% (50–500 دج)، الصانع 0%.",
      create_publish: "📢 انشر إعلاني",
      orders_title: "📦 طلباتي", orders_all: "الكل", orders_active: "نشطة", orders_done: "مكتملة",
      orders_empty: "لا توجد طلبات بعد — اطلب من تبويب الشحن أو السوق. طلباتك الحقيقية تظهر هنا مع التتبّع.",
      agents_title: "🎁 الإحالة والوكلاء", agents_code: "كودي الخاص", agents_copy: "📋 نسخ رابط الإحالة",
      agents_code_hint: "افتح التطبيق من داخل تيليغرام لعرض كود الإحالة الخاص بك.",
      agents_stats: "إحالاتي (أرقام حقيقية فقط)", agents_invited: "مدعوون", agents_active: "أكملوا أول طلب", agents_earned: "مكافأة مستحقة",
      agents_levels: "المستويات: مُحيل 100 دج/مدعو نشط · نشط (10 مدعوين) 150 دج + 0.1% لـ 90 يوماً · وكيل (50 مدعواً + موافقة سيف) 0.3% حجم + 200 دج/نشط.",
      agents_board: "🏆 لوحة المتصدرين (أسبوعية)",
      agents_board_empty: "لا متصدرين بعد — تُعرض هنا أرقام حقيقية فقط من السجلّ. لا أرقام مختلقة أبداً.",
      agents_apply: "🤝 قدّم كوكيل", agents_apply_text: "وكلاء التسويق (أفراد وشركات) يجلبون المستخدمين مقابل عمولة. سيف يوافق على كل وكيل فردياً.",
      agents_apply_btn: "قدّم طلب وكيل",
      agents_rules: "قواعد الوكيل: ممنوع الوعود الكاذبة («اربح»، «مضمون 100%»)، ممنوع الرسائل الجماعية العشوائية، ممنوع انتحال صفة الشركة. مخالفة واحدة مثبتة = إيقاف العمولة + إلغاء الوكالة.",
      feed_title: "📰 الخلاصة — الطلبات العامة", feed_card: "بطاقة السعر اليومية — قابلة للمشاركة",
      feed_share: "📤 شارك بطاقة اليوم",
      feed_list: "خلاصة الطلبات العامة",
      feed_empty: "لا طلبات عامة بعد — تُنشر هنا الطلبات بموافقة صريحة من أصحابها فقط (الاسم الأول + أول حرف فقط). كن الأول.",
      feed_receipts: "سجلّ الإيصالات العام",
      feed_receipts_empty: "أرقام طلبات متسلسلة (YS-0001…) مع الحالة والمبلغ — بلا أسماء. لا طلبات بعد.",
      footer_1: "يديره سيف فرح — الجزائر | @Saif_Farah_bot",
      footer_2: "Mini App حقيقية — النسخة الجديدة (Binance-style) · استضافة GitHub Pages: YuanSwap.github.io/yuanswap-miniapp",
    },
    en: {
      nav_home: "Home", nav_market: "Market", nav_topup: "Top up", nav_orders: "My orders",
      nav_agents: "Agents", nav_more: "More",
      nav_feed: "Feed", nav_create: "Post an ad", nav_close: "Close",
      real_note: "Real version — your orders go straight to Saif; payment is real DZD (BaridiMob/CCP) or USD (USDT TRC20), and CNY arrives in the payout account you choose (Alipay / WeChat Pay / Chinese bank).",
      ticker_company: "🏢 Company", ticker_p2p: "🤝 Best P2P", ticker_ref: "📊 Reference",
      ticker_src: "real price snapshot",
      hero_label: "Today's rate — ¥1 =", hero_cur: "DZD", hero_sub: "Company · price locked 30 min · free cancel before payment",
      cta_topup: "💱 Top up CNY", cta_market: "🤝 P2P Market",
      trial_title: "🎁 First order up to ¥50 free — once",
      trial_text: "Try the service risk-free: your first order up to ¥50 is completely free, once per user. Saif covers the cost as an introductory offer.",
      trial_cta: "Start your free order",
      trial_available: "Your free first order is available — not used yet.",
      trial_used: "You have used your free first order — thank you for your trust.",
      wallet_title: "💰 My wallet", wallet_hint: "Your balances here are 0 until your first completed order — CNY goes straight to the payout account you choose (Alipay / WeChat Pay / Chinese bank), and no DZD is held here.",
      wallet_received: "CNY received so far: ", wallet_orders: "Completed orders: ",
      counters_title: "📊 Market now", counter_orders: "Completed orders", counter_volume: "CNY moved", counter_time: "Avg. execution",
      counters_hint: "0 completed orders — be the first. No invented numbers, ever.",
      escrow_title: "🛡️ Escrow — stated in full",
      escrow_text: "Escrow: Saif Farah (Algeria) holds the DZD amount in his account until CNY arrival is confirmed. Not a bank, not a licensed company, not a neutral escrow in the legal sense — a known person you can reach and hold accountable.",
      faq_title: "❓ FAQ",
      faq_q1: "How does direct top-up work?", faq_a1: "You place the order, pick a payout rail (Alipay, WeChat Pay or Chinese bank) and a pay currency (DZD or USD), Saif accepts it after confirming CNY stock, you pay (BaridiMob/CCP for DZD, USDT TRC20 for USD) and upload payment proof, and CNY arrives in the payout account you chose in Algeria. No minimum; max ¥5,000 per order.",
      faq_q2: "Who runs YuanSwap here?", faq_a2: "Run by Saif Farah from Algeria — direct top-ups and a P2P market. Support: @Saif_Farah_bot.",
      faq_q3: "Is the money here real?", faq_a3: "Yes — this is the real version: orders go to Saif, payment is real DZD (or USD via USDT TRC20), and CNY really arrives in the payout account you chose. Never send money before Saif accepts the order and payment details appear in the bot.",
      faq_q4: "What are the order limits?", faq_a4: "No minimum — order any amount. Max ¥5,000 per order (≈ 200,000 DZD) and 200,000 DZD per day. New users: ¥2,000 per order until 3 completed trades.",
      faq_q5: "What is the free first order?", faq_a5: "Your first order up to ¥50 is completely free — once per user. If your order is larger than ¥50, you pay only the difference at the normal price. Saif covers the cost as an introductory offer.",
      scam_title: "🛡️ Anti-scam centre",
      scam_1: "We will never ask for your Alipay password, verification code or recovery phrase.",
      scam_2: "Never pay the seller directly — DZD goes to the escrow account (Saif) only.",
      scam_3: "Always check the bot is exactly @YuanSwapbot.",
      scam_4: "There is no «release fee» and no «second payment» — any such request is a scam.",
      scam_5: "Something looks off? Contact Saif: @Saif_Farah_bot",
      topup_title: "💱 Direct top-up — pay in DZD or USD, receive CNY",
      tier_small: "Under ¥1,000", tier_hint: "Price changes automatically with the amount. First order up to ¥50 free — once.",
      pay_currency_label: "💵 Pay currency — how do you pay?",
      usd_rail_note: "⚠️ The USD rail is pending Saif's confirmation — the default option is USDT (TRC20), address XXXX until Saif confirms it. Reference USD rate: 1 USD = 6.67 CNY (snapshot 2026-12-05) — Saif fixes the final rate when accepting the order.",
      rail_label: "📥 Payout rail — where does the CNY go?",
      rail_alipay: "Alipay", rail_wechat: "WeChat Pay", rail_bank: "Chinese bank",
      topup_amount: "Amount in CNY (¥)", topup_alipay: "Recipient Alipay account (ID or phone)",
      topup_name: "Real name on the Alipay account", topup_calc: "Calculate",
      topup_wechat: "Recipient WeChat Pay account (WeChat ID or phone)",
      topup_wechat_name: "Real name on the WeChat account",
      topup_bank_name: "Legal name of the bank account holder",
      topup_bank_account: "Bank account number",
      topup_bank_bank: "Bank name",
      topup_bank_swift: "SWIFT / BIC",
      topup_bank_cnaps: "CNAPS (Chinese clearing code)",
      topup_start: "📩 Send the order to Saif",
      track_title: "📦 Track order",
      track_note: "Saif confirms the order in the bot chat (@YuanSwapbot) after checking CNY stock — do not pay any DZD before payment details appear there.",
      pay_details_title: "💳 Payment details — replaced with the real values when Saif has them ready",
      pay_details_usd_flag: "— the USD rail is pending Saif's confirmation.",
      pay_details_hint: "Do not send any amount before Saif confirms the order and the real payment details appear in the bot.",
      receipt_share: "📤 Share receipt",
      market_title: "🤝 P2P Market — buy & sell CNY",
      market_buy: "🟢 Buy CNY", market_sell: "🔴 Sell CNY",
      filter_cheapest: "Cheapest first", filter_verified: "Verified only", filter_all: "All",
      market_note: "Always sorted by price. The company ad is pinned on top and clearly labelled. The market starts empty, honestly — only real ads appear here.",
      market_create: "＋ Post an ad",
      market_empty: "No ads yet — be the first to post an ad in the market.",
      market_escrow: "Escrow: the buyer sends DZD to Saif's account (BaridiMob/CCP) — never to the seller directly. Released after CNY arrival is confirmed, or automatically after 2 hours with no dispute.",
      create_title: "＋ Create a P2P ad", create_sell: "I sell CNY", create_buy: "I buy CNY",
      create_price: "Price (DZD / ¥1)", create_amount: "Available amount (¥)",
      create_min: "Minimum per trade (¥)", create_max: "Maximum per trade (¥)",
      create_ref: "Today's reference: Company 40.50 · Binance P2P range 39.35–40.68 · taker fee 0.5% (50–500 DZD), maker 0%.",
      create_publish: "📢 Publish my ad",
      orders_title: "📦 My orders", orders_all: "All", orders_active: "Active", orders_done: "Completed",
      orders_empty: "No orders yet — order from the Top-up or Market tab. Your real orders appear here with tracking.",
      agents_title: "🎁 Referrals & agents", agents_code: "My personal code", agents_copy: "📋 Copy referral link",
      agents_code_hint: "Open the app from inside Telegram to see your referral code.",
      agents_stats: "My referrals (real numbers only)", agents_invited: "Invited", agents_active: "Completed first order", agents_earned: "Reward due",
      agents_levels: "Levels: referrer 100 DZD/active invitee · active (10 invitees) 150 DZD + 0.1% for 90 days · agent (50 invitees + Saif's approval) 0.3% volume + 200 DZD/active.",
      agents_board: "🏆 Leaderboard (weekly)",
      agents_board_empty: "No leaders yet — only real numbers from the ledger are shown here. No fictional leaders.",
      agents_apply: "🤝 Apply as an agent", agents_apply_text: "Marketing agents (people & companies) bring users for commission. Saif approves each agent individually.",
      agents_apply_btn: "Apply as an agent",
      agents_rules: "Agent rules: no false promises («earn», «100% guaranteed»), no random mass messages, no impersonating the company. One proven violation = commission stopped + agency cancelled.",
      feed_title: "📰 Feed — public orders", feed_card: "Daily price card — shareable",
      feed_share: "📤 Share today's card",
      feed_list: "Public orders feed",
      feed_empty: "No public orders yet — orders appear here only with their owner's explicit consent (first name + first initial only). Be the first.",
      feed_receipts: "Public receipt log",
      feed_receipts_empty: "Sequential order numbers (YS-0001…) with status and amount — no names. No orders yet.",
      footer_1: "Run by Saif Farah — Algeria | @Saif_Farah_bot",
      footer_2: "Real Mini App — new version (Binance-style) · GitHub Pages hosting: YuanSwap.github.io/yuanswap-miniapp",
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
    $("langToggle").textContent = lang === "ar" ? "EN 🌐" : "عربي 🌐";
    renderTrial();
    renderMarket();
    renderOrders();
    renderWallet();
  }
  $("langToggle").addEventListener("click", function () {
    lang = lang === "ar" ? "en" : "ar";
    applyLang();
  });

  /* ---------- pricing (pivot plan §8) ---------- */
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
  function showTab(name) {
    document.querySelectorAll("#bottomNav button[data-tab]").forEach(function (b) {
      b.classList.toggle("active", b.getAttribute("data-tab") === name);
    });
    document.querySelectorAll(".tab").forEach(function (sec) { sec.classList.remove("active"); });
    var el = $("tab-" + name);
    if (el) el.classList.add("active");
    $("moreSheet").classList.add("hidden");
    if (name === "market") renderMarket();
    if (name === "order") renderOrders();
    if (name === "home") { renderWallet(); renderTrial(); }
    window.scrollTo(0, 0);
  }
  document.querySelectorAll("[data-tab]").forEach(function (b) {
    b.addEventListener("click", function () { showTab(b.getAttribute("data-tab")); });
  });
  document.querySelectorAll("[data-goto]").forEach(function (b) {
    b.addEventListener("click", function () { showTab(b.getAttribute("data-goto")); });
  });
  $("moreBtn").addEventListener("click", function () { $("moreSheet").classList.toggle("hidden"); });
  $("moreClose").addEventListener("click", function () { $("moreSheet").classList.add("hidden"); });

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

  function railLabel(rail, lng) {
    var r = RAILS[rail] || RAILS.alipay;
    return (lng || lang) === "ar" ? r.ar : r.en;
  }
  function railRecipient(rail) {
    // Returns the recipient details for the chosen rail only (user-entered).
    if (rail === "wechat") {
      return { account: $("wechatId").value.trim(), name: $("wechatName").value.trim() };
    }
    if (rail === "bank") {
      return {
        name: $("bankName").value.trim(), account: $("bankAccount").value.trim(),
        bank: $("bankBankName").value.trim(), swift: $("bankSwift").value.trim(),
        cnaps: $("bankCnaps").value.trim(),
      };
    }
    return { account: $("alipayId").value.trim(), name: $("alipayName").value.trim() };
  }
  function railRecipientComplete(rail, rec) {
    if (rail === "wechat" || rail === "alipay") return !!(rec.account && rec.name);
    return !!(rec.name && rec.account && rec.bank && rec.swift && rec.cnaps);
  }
  function railRecipientText(rail, rec, lng) {
    var ar = (lng || lang) === "ar";
    if (rail === "wechat") {
      return (ar ? "WeChat Pay: " : "WeChat Pay: ") + rec.account + " (" + rec.name + ")";
    }
    if (rail === "bank") {
      return (ar ? "بنك صيني: " : "Chinese bank: ") + rec.name + " · " + rec.account +
        " · " + rec.bank + " · SWIFT " + rec.swift + " · CNAPS " + rec.cnaps;
    }
    return "Alipay: " + rec.account + " (" + rec.name + ")";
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
    });
  });
  function payDirLabel() {
    return payCurrency === "USD" ? "$ USD" : "💵 دج DZD";
  }
  document.querySelectorAll("#payCurrencySeg .pay-cur").forEach(function (b) {
    b.addEventListener("click", function () {
      document.querySelectorAll("#payCurrencySeg .pay-cur").forEach(function (x) { x.classList.remove("active"); });
      b.classList.add("active");
      payCurrency = b.getAttribute("data-pay");
      $("dirPayBtn").textContent = payDirLabel();
      $("usdRailNote").style.display = payCurrency === "USD" ? "" : "none";
    });
  });
  $("usdRailNote").style.display = "none"; // DZD is the default; USD note shows only for USD
  document.querySelectorAll("#tab-topup .dir").forEach(function (b) {
    b.addEventListener("click", function () {
      document.querySelectorAll("#tab-topup .dir").forEach(function (x) { x.classList.remove("active"); });
      b.classList.add("active");
      dir = b.getAttribute("data-dir");
    });
  });
  document.querySelectorAll(".tier").forEach(function (el) {
    el.addEventListener("click", function () {
      document.querySelectorAll(".tier").forEach(function (x) { x.classList.remove("active"); });
      el.classList.add("active");
    });
  });

  $("calcTopupBtn").addEventListener("click", function () {
    var amount = parseFloat($("topupCny").value);
    var card = $("topupCard"), startBtn = $("startTopupBtn");
    if (!amount || amount <= 0) {
      card.textContent = "⚠️ " + (lang === "ar" ? "اكتب مبلغاً صحيحاً." : "Enter a valid amount.");
      card.classList.remove("hidden"); startBtn.classList.add("hidden"); return;
    }
    var cny, pay;
    if (dir === "CNY") { cny = amount; } else { cny = null; /* from pay amount below */ }
    // DZD tier rate depends on CNY; USD rate is the reference USD->CNY rate.
    var rate, tierName;
    if (payCurrency === "USD") {
      rate = USD_CNY_RATE;
      if (dir === "CNY") { pay = amount / USD_CNY_RATE; cny = amount; }
      else { pay = amount; cny = amount * USD_CNY_RATE; }
      rate = tierForCny(cny)[0]; // DZD tier still shown as reference for the margin
      tierName = tierForCny(cny)[1];
    } else {
      if (dir === "CNY") { cny = amount; } else { cny = amount / TIER_MID; }
      rate = tierForCny(cny)[0];
      tierName = tierForCny(cny)[1];
      if (dir === "CNY") { pay = Math.round(cny * rate * 100) / 100; }
      else { pay = amount; cny = Math.round(pay / rate * 100) / 100; }
    }
    var trial = isTrialFree(cny);
    if (trial) pay = 0;
    if (payCurrency === "USD" && dir === "CNY") pay = Math.round(pay * 100) / 100;
    if (payCurrency === "USD" && dir === "PAY") cny = Math.round(cny * 100) / 100;
    var margin = Math.round((rate - 39.60) * 100) / 100;
    var dzdEquiv = Math.round(cny * rate * 100) / 100; // daily-limit check, both currencies

    if (cny > MAX_ORDER_CNY) {
      card.textContent = "⚠️ " + (lang === "ar"
        ? "الحد الأقصى للطلب الواحد ¥" + MAX_ORDER_CNY + " (≈ " + fmtInt(DAILY_LIMIT_DZD) + " دج)."
        : "Max per order is ¥" + MAX_ORDER_CNY + " (≈ " + fmtInt(DAILY_LIMIT_DZD) + " DZD).");
      card.classList.remove("hidden"); startBtn.classList.add("hidden"); return;
    }
    if (dzdEquiv > DAILY_LIMIT_DZD) {
      card.textContent = "⚠️ " + (lang === "ar" ? "تجاوزت الحد اليومي 200,000 دج." : "Over the 200,000 DZD daily limit.");
      card.classList.remove("hidden"); startBtn.classList.add("hidden"); return;
    }
    if (completedCount() < 3 && cny > NEW_USER_MAX_CNY) {
      card.textContent = "⚠️ " + (lang === "ar"
        ? "المستخدم الجديد: الحد ¥" + NEW_USER_MAX_CNY + " للطلب حتى 3 صفقات مكتملة."
        : "New users: max ¥" + NEW_USER_MAX_CNY + " per order until 3 completed trades.");
      card.classList.remove("hidden"); startBtn.classList.add("hidden"); return;
    }
    var payLabel = payCurrency === "USD" ? "USD (USDT TRC20)" : (lang === "ar" ? "دج" : "DZD");
    var rateLine = payCurrency === "USD"
      ? (lang === "ar" ? "السعر: 1 USD = " : "Rate: 1 USD = ") + USD_CNY_RATE + " CNY" +
        (USD_RATE_CONFIRMED ? "" : (lang === "ar" ? " (مرجعي — يثبّته سيف)" : " (reference — Saif fixes it)")) +
        " · " + (lang === "ar" ? "مرجع الدينار: " : "DZD ref: ") + rate + " " + (lang === "ar" ? "دج / ¥1" : "DZD / ¥1")
      : (lang === "ar" ? "السعر: " : "Price: ") + rate + " " + (lang === "ar" ? "دج / ¥1" : "DZD / ¥1");
    lastTopup = { cny: cny, dzd: dzdEquiv, pay: pay, payCurrency: payCurrency, rate: rate, tier: tierName, trial: trial, rail: payoutRail };
    card.textContent =
      "💳 " + (lang === "ar" ? "بطاقة السعر الشفافة" : "Transparent price card") + "\n" +
      rateLine +
      (trial ? (lang === "ar" ? " — 🎁 أول طلب مجاني: 0 " + payLabel + "!" : " — 🎁 free first order: 0 " + payLabel + "!") : "") + "\n" +
      (lang === "ar" ? "تدفع: " : "You pay: ") + fmt(pay) + " " + payLabel + "  ←  " +
      (lang === "ar" ? "تستلم: " : "You receive: ") + "¥" + fmt(cny) + " " + (lang === "ar" ? "على " : "on ") + railLabel(payoutRail) + "\n" +
      (lang === "ar" ? "الفئة: " : "Tier: ") + tierName + "\n" +
      (payCurrency === "USD"
        ? (lang === "ar" ? "الدفع: USDT (TRC20) — العنوان XXXX — ⚠️ مسار الدولار قيد التأكيد من سيف." : "Payment: USDT (TRC20) — address XXXX — ⚠️ USD rail pending Saif's confirmation.") + "\n"
        : (lang === "ar" ? "الدفع: BaridiMob/CCP — بيانات الدفع تظهر في البوت بعد القبول." : "Payment: BaridiMob/CCP — payment details appear in the bot after acceptance.") + "\n") +
      (lang === "ar" ? "الرسوم: 0 دج — الهامش في السعر فقط" : "Fees: 0 DZD — margin is in the price only") + "\n" +
      (trial ? "" : (lang === "ar" ? "هامش الشركة: ~" : "Company margin: ~") + margin + " " + (lang === "ar" ? "دج / ¥1 (≈2.2% فوق تكلفتنا ~39.60)" : "DZD / ¥1 (≈2.2% above our ~39.60 cost)") + "\n") +
      (lang === "ar" ? "السعر مثبّت 30 دقيقة | إلغاء مجاني قبل الدفع" : "Price locked 30 min | free cancel before payment");
    card.classList.remove("hidden");
    startBtn.classList.remove("hidden");
  });

  /* ---------- real order: pending accept -> pay -> proof -> complete ---------- */
  function renderStages(listEl, stages, doneCount) {
    listEl.innerHTML = "";
    stages.forEach(function (s, i) {
      var li = document.createElement("li");
      li.textContent = (i < doneCount ? "✅ " : i === doneCount ? "⏳ " : "⬜ ") + (i + 1) + "/6 — " + s;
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
    return "🧾 " + (lang === "ar" ? "إيصال طلب" : "Order receipt") + "\n" +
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
        ? (lang === "ar" ? "⚠️ أكمل بيانات الحساب البنكي: الاسم القانوني + رقم الحساب + اسم البنك + SWIFT + CNAPS." : "⚠️ Complete the bank details: legal name + account number + bank name + SWIFT + CNAPS.")
        : rail === "wechat"
          ? (lang === "ar" ? "⚠️ أدخل حساب WeChat Pay والاسم الحقيقي أولاً." : "⚠️ Enter the WeChat Pay account and real name first.")
          : (lang === "ar" ? "⚠️ أدخل حساب Alipay والاسم الحقيقي أولاً." : "⚠️ Enter the Alipay account and real name first.");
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
    $("topupOrderId").textContent = "📦 " + order.id + " — ¥" + fmt(order.cny) + " ← " + fmt(pay.amount) + " " + payLabel +
      " · " + railLabel(rail) +
      (order.trial ? (lang === "ar" ? " — 🎁 أول طلب مجاني" : " — 🎁 free first order") : "");
    renderStages($("topupStages"), stages, 1);
    var rc = $("topupReceipt"); rc.classList.remove("hidden");
    rc.textContent = receiptText(order);
    $("shareReceiptBtn").classList.remove("hidden");
    $("shareReceiptBtn").onclick = function () { shareText(receiptText(order), $("shareResult")); };
    renderWallet(); renderTrial();
  });

  function shareText(text, outEl) {
    function done() { if (outEl) outEl.textContent = "✅ " + (lang === "ar" ? "تم النسخ — شاركه أين شئت." : "Copied — share it anywhere."); }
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
    });
  });
  document.querySelectorAll("#tab-market .filter").forEach(function (b) {
    b.addEventListener("click", function () {
      document.querySelectorAll("#tab-market .filter").forEach(function (x) { x.classList.remove("active"); });
      b.classList.add("active");
      marketFilter = b.getAttribute("data-filter");
      renderMarket();
    });
  });

  function adCard(ad, isCompany) {
    var div = document.createElement("div");
    var available = !isCompany || COMPANY_STOCK_CNY != null;
    div.className = "ad" + (isCompany ? " company-ad" : "") + (!available ? " unavailable" : "");
    var badges = "";
    if (isCompany) badges += '<span class="badge company">🏢 ' + (lang === "ar" ? "الشركة — سيف" : "Company — Saif") + "</span>";
    if (ad.verified) badges += '<span class="badge verified">✓ ' + (lang === "ar" ? "موثّق" : "Verified") + "</span>";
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
    div.innerHTML =
      '<div class="ad-head"><span class="ad-seller">' + ad.seller + "</span>" +
      '<span class="ad-price">' + ad.price.toFixed(2) + ' <small>' + (lang === "ar" ? "دج/¥" : "DZD/¥") + "</small></span></div>" +
      '<div class="ad-badges">' + badges + "</div>" +
      '<div class="ad-meta">' +
      (lang === "ar" ? "الكمية: " : "Amount: ") + "¥" + fmtInt(ad.amount) + " · " +
      (lang === "ar" ? "الحدود: " : "Limits: ") + "¥" + fmtInt(ad.min) + "–¥" + fmtInt(ad.max) + "<br>" +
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
    var company = { seller: lang === "ar" ? "🏢 الشركة (سيف)" : "🏢 Company (Saif)", price: TIER_MID, amount: COMPANY_STOCK_CNY || 0, min: 10, max: MAX_ORDER_CNY, rating: 0, trades: 0, verified: true };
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
            " — " + ad.seller + (isCompany ? " 🏢" : ""),
      cny: cny, dzd: dzd, fee: fee, rate: ad.price,
      tier: lang === "ar" ? "سوق P2P" : "P2P market",
      status: "active", stages: P2P_STAGES, done: 2,
    };
    addOrder(order);
    renderWallet();
    showTab("order");
  }

  /* ---------- create ad (real, yours) ---------- */
  var adType = "sell";
  document.querySelectorAll("#tab-create .adtype").forEach(function (b) {
    b.addEventListener("click", function () {
      document.querySelectorAll("#tab-create .adtype").forEach(function (x) { x.classList.remove("active"); });
      b.classList.add("active");
      adType = b.getAttribute("data-adtype");
    });
  });
  $("publishAdBtn").addEventListener("click", function () {
    var price = parseFloat($("adPrice").value);
    var amount = parseFloat($("adAmount").value);
    var min = parseFloat($("adMin").value);
    var max = parseFloat($("adMax").value);
    var res = $("adResult");
    if (!price || price <= 0 || !amount || amount <= 0 || !min || !max || max < min) {
      res.textContent = "⚠️ " + (lang === "ar" ? "تحقق من الأرقام: السعر والكمية والحدود (الأقصى ≥ الأدنى)." : "Check the numbers: price, amount and limits (max ≥ min).");
      res.classList.remove("hidden"); return;
    }
    if (max > MAX_ORDER_CNY) {
      res.textContent = "⚠️ " + (lang === "ar" ? "الحد الأقصى للصفقة ¥" + MAX_ORDER_CNY + "." : "Max per trade is ¥" + MAX_ORDER_CNY + ".");
      res.classList.remove("hidden"); return;
    }
    addMyAd({
      id: "ad-" + Date.now(), seller: lang === "ar" ? "إعلاني" : "My ad",
      side: adType, price: price, amount: amount, min: min, max: max,
      rating: 0, trades: 0, verified: false,
    });
    res.textContent = "✅ " + (lang === "ar"
      ? "نُشر إعلانك: " + (adType === "sell" ? "بيع" : "شراء") + " ¥" + fmtInt(amount) + " بسعر " + price.toFixed(2) + " دج/¥ — يظهر الآن في السوق."
      : "Your ad is live: " + adType + " ¥" + fmtInt(amount) + " at " + price.toFixed(2) + " DZD/¥ — now in the market.");
    res.classList.remove("hidden");
  });

  /* ---------- orders list: pay/proof steps, confirm / dispute, share receipt ---------- */
  var orderFilter = "all";
  document.querySelectorAll("#tab-order .ofilter").forEach(function (b) {
    b.addEventListener("click", function () {
      document.querySelectorAll("#tab-order .ofilter").forEach(function (x) { x.classList.remove("active"); });
      b.classList.add("active");
      orderFilter = b.getAttribute("data-ostatus");
      renderOrders();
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
        ? "<br>" + (lang === "ar" ? "قناة الاستلام: " : "Payout rail: ") + railLabel(orderRail(o)) + " — " + railRecipientText(orderRail(o), o.recipient)
        : "";
      li.innerHTML =
        "<b>" + o.id + "</b> — " + o.kind + "<br>" +
        "¥" + fmt(o.cny) + " ← " + fmt(pay.amount) + " " + payLabel +
        (o.fee ? " + " + fmt(o.fee) + " " + (lang === "ar" ? "دج رسم" : "DZD fee") : "") +
        (o.trial ? (lang === "ar" ? " — 🎁 أول طلب مجاني" : " — 🎁 free first order") : "") +
        " · " + o.rate + " " + (lang === "ar" ? "دج/¥" : "DZD/¥") + railLine + "<br>" +
        '<span class="order-status ' + statusClass + '">' + statusText(o.status) + "</span>";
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
          ? (lang === "ar" ? "✅ دفعت الدولار (USDT TRC20)" : "✅ I paid the USD (USDT TRC20)")
          : (lang === "ar" ? "✅ دفعت الدينار (BaridiMob/CCP)" : "✅ I paid the DZD (BaridiMob/CCP)");
        payBtn.addEventListener("click", function () {
          updateOrder(o.id, { done: 2 });
          renderOrders();
        });
        btns.appendChild(payBtn);
      }
      if (o.status === "pending-accept" && o.done === 2) {
        var proofBtn = document.createElement("button");
        proofBtn.className = "btn-step";
        proofBtn.textContent = lang === "ar" ? "📤 رفعت إثبات الدفع في البوت" : "📤 I uploaded payment proof in the bot";
        proofBtn.addEventListener("click", function () {
          updateOrder(o.id, { done: 3, status: "active" });
          renderOrders();
        });
        btns.appendChild(proofBtn);
      }
      if (o.status === "active") {
        var confirmBtn = document.createElement("button");
        confirmBtn.className = "btn-confirm";
        confirmBtn.textContent = lang === "ar" ? "✅ أكّد وصول اليوان" : "✅ Confirm CNY received";
        confirmBtn.addEventListener("click", function () {
          updateOrder(o.id, { status: "completed", done: 6 });
          renderOrders(); renderWallet();
        });
        var disputeBtn = document.createElement("button");
        disputeBtn.className = "btn-dispute";
        disputeBtn.textContent = lang === "ar" ? "⚠️ نزاع" : "⚠️ Dispute";
        disputeBtn.addEventListener("click", function () {
          updateOrder(o.id, { status: "dispute" });
          renderOrders();
        });
        btns.appendChild(confirmBtn); btns.appendChild(disputeBtn);
      }
      var shareBtn = document.createElement("button");
      shareBtn.className = "btn-share";
      shareBtn.textContent = lang === "ar" ? "📤 شارك الإيصال" : "📤 Share receipt";
      shareBtn.addEventListener("click", function () {
        shareText(receiptText(o), null);
        shareBtn.textContent = "✅ " + (lang === "ar" ? "تم النسخ" : "Copied");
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
      $("copyResult").textContent = lang === "ar" ? "⚠️ افتح التطبيق من داخل تيليغرام أولاً لعرض كودك." : "⚠️ Open the app from inside Telegram first to see your code.";
      return;
    }
    shareText("t.me/YuanSwapbot?start=" + refCode, $("copyResult"));
  });
  $("applyAgentBtn").addEventListener("click", function () {
    $("applyResult").textContent = "✅ " + (lang === "ar"
      ? "استلمنا طلبك كوكيل — سيف يوافق على كل وكيل فردياً قبل التفعيل، وسيتواصل معك في البوت."
      : "Agent application received — Saif approves each agent individually before activation and will contact you in the bot.");
  });

  /* ---------- feed: daily card ---------- */
  $("shareDailyBtn").addEventListener("click", function () {
    shareText($("dailyCard").textContent, $("shareDailyResult"));
  });

  /* ---------- init ---------- */
  renderWallet();
  renderTrial();
  renderMarket();
  renderOrders();
  applyLang();
})();
