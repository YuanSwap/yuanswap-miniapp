/* YuanSwap Mini App — v8 FULL REBUILD (2026-12-06), with the v9 login
   design (2026-12-06): Telegram direct linking (primary, one tap),
   email/phone step 1 only, Google as a disabled honest row.
   Written fresh from the v8 audit + fix + verify reports and the v9
   login design spec. The v8 patch files are reference only.
   Rules baked into this file, verbatim from the rebuild brief:
   - REAL model — no fake balances, no fake sellers, no invented numbers.
     Local records are sent-references only; the bot is the only source
     of truth for accounts, orders, balances and verification.
   - Pricing / caps / masking UNCHANGED:
     Tiers (DZD per ¥1): <¥1,000 -> 40.80; ¥1,000-¥4,999 -> 40.50; ¥5,000+ -> 40.30.
     Caps: ¥5,000/order, 205,000 DZD/day, new users ¥2,000 until 3 trades.
   - PROMO: first order free = ¥1, repeatable — each referral adds ¥1 to
     the CNY wallet balance (never a separate counter).
   - USD rate 1 USD = 6.67 CNY is a provisional reference until the
     admin confirms the real one.
   - MASKING RULE: admin payment details are the literal placeholder "XXXX".
   - QR top-up: the admin's payment QR is a labelled PLACEHOLDER — never a
     real or invented payment QR. User QR uploads are sent in the bot chat
     after the order is created (sendData cannot carry photos).
   - LOGIN: an account is only real when the bot created it in accounts.json
     keyed by Telegram id. Anything in localStorage is UI state, never an
     account. No password, code or account data is ever written to
     localStorage. No password or code field exists in this app.
   - ONE loud-fail handoff (sendToBot / openBotNotice): outside Telegram
     the user gets an inline notice + a real link + window.open — never a
     silent no-op, never a false success line.
   - Design: Binance convert tiles + live-quote countdown + gold-gradient
     hero. Icons: custom inline SVG sprite (no emoji in UI). */
(function () {
  "use strict";

  /* ---------- constants ---------- */
  var TIER_SMALL = 40.80;    // < ¥1,000
  var TIER_MID = 40.50;       // ¥1,000 - ¥4,999
  var TIER_BIG = 40.30;       // ¥5,000+
  var FREE_ORDER_MAX_CNY = 1;      // first free order = ¥1 per referral credit (repeatable)
  var REFERRAL_REWARD_DZD = 40.50; // per successful referral (= ¥1 at the 40.50 mid tier)
  var SITE_URL = "https://yuanswap.github.io/yuanswap-miniapp";
  var MAX_ORDER_CNY = 5000;
  var DAILY_LIMIT_DZD = 205000;
  var NEW_USER_MAX_CNY = 2000;
  var TAKER_FEE_RATE = 0.005; // 0.5%, min 50 / max 500 DZD; maker 0%
  var TAKER_FEE_MIN = 50;
  var TAKER_FEE_MAX = 500;
  /* Fees (2026-12-06 18:42 CET) — mirror config.py. The deposit
     fee's CNY/USDT equivalents are computed by the bot at live rates
     and shown in the bot chat — this app never invents a market rate. */
  var VERIFICATION_FEE_DZD = 0;
  var DEPOSIT_FEE_DZD = 100;
  var WITHDRAWAL_FEE_DZD = 100;
  var ALIPAY_ACCOUNT_FEE_DZD = 1500;
  var VISA_CARD_FEE_DZD = 500;
  /* P2P USDT ad price band (DZD per USDT) — mirror config.USDT_AD_PRICE_MIN_DZD / MAX_DZD. */
  var USDT_AD_PRICE_MIN = 100;
  var USDT_AD_PRICE_MAX = 1000;
  var COMPANY_STOCK_CNY = null; // unset until the admin confirms real stock — never invent
  var STORE_KEY = "yuanswap_real_v1";
  var REG_TERMS_VERSION = "v5.1"; // Terms version agreed by the Telegram-link tap
  var BOT_URL = "https://t.me/YuanSwapbot";

  var RAILS = {
    alipay: { name: "Alipay", fields: ["alipayId", "alipayName"] },
    wechat: { name: "WeChat Pay", fields: ["wechatId", "wechatName"] },
    bank: { name: "بنك صيني", fields: ["bankName", "bankAccount", "bankBankName", "bankSwift", "bankCnaps"] }
  };
  var RAIL_FIELDS = {
    alipay: ["alipayId", "alipayName"],
    wechat: ["wechatId", "wechatName"],
    bank: ["bankName", "bankAccount", "bankBankName", "bankSwift", "bankCnaps"]
  };
  var USD_CNY_RATE = 6.67; // 1 USD = 6.67 CNY (provisional reference, admin to confirm)
  var USD_RATE_CONFIRMED = false;
  var USDT_TRC20_ADDRESS = "XXXX";
  var ADMIN_BARIDIMOB = "XXXX";
  var ADMIN_CCP_RIP = "XXXX";
  /* v8.1: the top-up tracking stages are built localised inside
     renderTopupStages() (L) — the old Arabic-only TOPUP_STAGES /
     PAY_STEP / RAIL_PAYOUT_STAGE arrays were removed (they kept the
     tracking list Arabic in EN/FR). P2P_STAGES stays as the documented
     P2P flow for a future tracking render. */
  var P2P_STAGES = [
    "إنشاء/مطابقة — السعر مقفل 30 دقيقة",
    "دفع المشتري الدينار إلى الضمان",
    "تأكيد الضمان (admin)",
    "دفع البائع اليوان إلى Alipay المشتري",
    "تأكيد الاستلام — الإفراج عن الدينار",
    "التقييم (نجوم + تعليق)"
  ];

  /* ---------- Telegram bootstrap ---------- */
  var tg = (window.Telegram && window.Telegram.WebApp) || {};
  try { if (typeof tg.ready === "function") tg.ready(); } catch (e) {}
  try { if (typeof tg.setHeaderColor === "function") tg.setHeaderColor("#FBFAF7"); } catch (e) {}
  try {
    if (typeof tg.requestFullscreen === "function") tg.requestFullscreen();
    else if (typeof tg.expand === "function") tg.expand();
  } catch (e) {
    try { if (typeof tg.expand === "function") tg.expand(); } catch (e2) {}
  }
  if (tg.onEvent) {
    try {
      tg.onEvent("fullscreenFailed", function () {
        try { if (typeof tg.expand === "function") tg.expand(); } catch (e) {}
      });
      tg.onEvent("fullscreenChanged", function () {});
    } catch (e) {}
  }
  try { if (tg.setBackgroundColor) tg.setBackgroundColor("#FBFAF7"); } catch (e) {}

  function isInTelegram() {
    return !!(tg.initDataUnsafe && tg.initDataUnsafe.user && tg.initDataUnsafe.user.id);
  }
  function tgUser() {
    return (tg.initDataUnsafe && tg.initDataUnsafe.user) || null;
  }

  /* ---------- ONE loud-fail handoff ---------- */
  function openBotNotice(outEl) {
    var opened = null;
    try { opened = window.open(BOT_URL, "_blank"); } catch (e) {}
    if (outEl) {
      if (opened) {
        outEl.innerHTML = esc(t("open_in_tg")) + ' <a href="' + BOT_URL + '" target="_blank" rel="noopener">@YuanSwapbot</a>';
      } else {
        outEl.innerHTML = esc(t("senddata_stalled")) + ' <a href="' + BOT_URL + '" target="_blank" rel="noopener">@YuanSwapbot</a>';
      }
      /* v8.1: the notice is only useful if the user SEES it — the result
         line often sits below the fold, so bring it into view. */
      try { if (typeof outEl.scrollIntoView === "function") outEl.scrollIntoView({ behavior: "smooth", block: "nearest" }); } catch (e) {}
    }
    return !!opened;
  }
  function armSendWatchdog(outEl) {
    /* B-1: a successful sendData closes the WebApp, so this timer never
       fires. If the app is still open after 3 s, the launch path did not
       deliver the message (e.g. menu-button launch without a keyboard
       button) — say so loudly instead of leaving a dead screen. The
       wording stays true even if the close was merely slow: it only
       asks the user to check whether a reply arrived. */
    setTimeout(function () {
      if (!outEl) return;
      outEl.innerHTML = esc(t("senddata_stalled")) + ' <a href="' + BOT_URL + '" target="_blank" rel="noopener">@YuanSwapbot</a>';
      try { window.open(BOT_URL, "_blank"); } catch (e) {}
    }, 3000);
  }
  function sendToBot(payload, outEl) {
    if (isInTelegram()) {
      try {
        tg.sendData(JSON.stringify(payload));
        armSendWatchdog(outEl);
        return true;
      } catch (e) { /* fall through to the loud degrade below */ }
    }
    openBotNotice(outEl);
    return false;
  }
  function openBotChat(outEl) {
    if (isInTelegram() && typeof tg.openTelegramLink === "function") {
      try { tg.openTelegramLink(BOT_URL); return true; } catch (e) { /* fall through */ }
    }
    openBotNotice(outEl);
    return false;
  }

  /* ---------- helpers ---------- */
  function $(id) { return document.getElementById(id); }
  function fmt(n, d) {
    if (n == null || isNaN(n)) return "—";
    return Number(n).toLocaleString("en-US", { minimumFractionDigits: (d == null ? 2 : d), maximumFractionDigits: (d == null ? 2 : d) });
  }
  function fmtInt(n) {
    if (n == null || isNaN(n)) return "—";
    return Number(n).toLocaleString("en-US", { maximumFractionDigits: 0 });
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function haptic(kind) {
    try {
      if (tg.HapticFeedback && tg.HapticFeedback.impactOccurred) tg.HapticFeedback.impactOccurred(kind || "medium");
    } catch (e) {}
  }
  function svgIcon(name) {
    return '<svg class="ic" aria-hidden="true"><use href="#' + name + '"/></svg>';
  }
  var prefersReducedMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var isLowEnd = false;
  try {
    isLowEnd = (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) ||
      (navigator.deviceMemory && navigator.deviceMemory <= 2);
  } catch (e) {}

  /* ---------- i18n ---------- */
  var lang = "ar";
  try {
    var savedLang = window.localStorage && window.localStorage.getItem("yuanswap_lang");
    if (savedLang === "en" || savedLang === "fr") lang = savedLang;
  } catch (e) {}
  function L(ar, en, fr) {
    return lang === "en" ? en : (lang === "fr" ? fr : ar);
  }
  /* v8.1: the DZD currency label follows the UI language (دج in AR,
     DZD in EN/FR) — every JS-rendered "دج" goes through here so the
     whole visible UI switches language, not just data-i18n nodes. */
  function dzdLabel() { return lang === "ar" ? "دج" : "DZD"; }
var STRINGS = {
  ar: {
    nav_home: "الرئيسية",
    nav_market: "السوق",
    nav_topup: "اشحن",
    nav_orders: "طلباتي",
    nav_agents: "الوكلاء",
    nav_wallet: "محفظتي",
    nav_more: "المزيد",
    app_title: "YuanSwap — سوق اليوان P2P",
    wallet_tab_sub: "أرصدتك وتاريخ طلباتك — اليوان يصل مباشرة إلى حساب الاستلام الذي تختاره.",
    trust_1: "الدينار عند admin حتى وصول اليوان",
    trust_2: "نسخة حقيقية — طلباتك تصل إلى admin",
    trust_3: "إلغاء مجاني قبل الدفع",
    more_faq: "الأسئلة الشائعة",
    more_antiscam: "مكافحة الاحتيال",
    more_language: "اللغة",
    more_about: "عن YuanSwap",
    more_homescreen: "أضف إلى الشاشة الرئيسية",
    homescreen_added: "تمت الإضافة إلى الشاشة الرئيسية ✓",
    homescreen_unsupported: "إضافة إلى الشاشة الرئيسية غير مدعومة في هذا التطبيق — افتح التطبيق من تيليغرام.",
    nav_feed: "الخلاصة",
    nav_create: "انشر إعلاناً",
    nav_close: "إغلاق",
    brand_sub: "سوق اليوان P2P · الجزائر",
    real_note: "نسخة حقيقية — طلباتك تصل إلى admin مباشرة، والدفع دينار حقيقي (BaridiMob/CCP) أو دولار (USDT TRC20)، واليوان يصل إلى حساب الاستلام الذي تختاره (Alipay / WeChat Pay / بنك صيني).",
    ticker_company: "الشركة",
    ticker_live: "أسعار السوق المباشرة في البوت: /rates",
    mq_1: "¥1 = 40.50 دج · سعر الشركة",
    mq_2: "أسعار الشركة: 40.80 / 40.50 / 40.30 حسب المبلغ",
    mq_3: "أسعار السوق المباشرة في البوت — /rates",
    mq_4: "أول طلب مجاني ¥1 — كل إحالة = ¥1 مجاني",
    mq_5: "ادفع بالدينار عبر BaridiMob / CCP — واستلم اليوان على Alipay أو WeChat Pay أو بنك صيني",
    mq_6: "الضمان: الدينار عند admin حتى وصول اليوان",
    hero_label: "سعر اليوم — ¥1 =",
    hero_cur: "دج",
    hero_sub: "الشركة · سعر مثبّت 30 دقيقة · إلغاء مجاني قبل الدفع",
    cta_topup: "اشحن يوان",
    cta_market: "سوق P2P",
    promo_title: "أول طلب مجاني ¥1 — كل إحالة = ¥1",
    promo_text: "جرّب الخدمة بلا مخاطرة: كل إحالة ناجحة تضيف ¥1 إلى رصيد يوان محفظتك (بقيمة 40.50 دج) — بلا حد، وكلما دعوت أكثر حصلت على أكثر. admin يتحمّل التكلفة كعرض تعريفي.",
    promo_cta: "ابدأ أول طلب مجاني",
    promo_static: "كل إحالة ناجحة = ¥1 في رصيد يوان محفظتك — يُستعمل في الطلبات في البوت.",
    promo_refs_static: "رصيدك المجاني يُحفظ في البوت — تحقّق منه في /wallet.",
    promo_no_credits: "لا يوان مجاني بعد — ادعُ صديقاً عبر رابطك: كل إحالة = ¥1 في رصيد يوان محفظتك (بقيمة 40.50 دج).",
    promo_how: "كيف تحصل عليه؟ كل شخص ينضم عبر رابطك = ¥1 في رصيد يوان محفظتك (بقيمة 40.50 دج) — بلا حد وبلا شروط دفع.",
    promo_share_ref: "شارك رابط الإحالة",
    promo_share_site: "شارك رابط الموقع",
    promo_shared: "تمت مشاركة الرابط — شكراً لنشرك YuanSwap!",
    promo_share_no_code: "افتح التطبيق من داخل تيليغرام أولاً لعرض رابط الإحالة الخاص بك — أو شارك رابط الموقع.",
    invite_title: "ادعُ أصدقاءك",
    invite_text: "كل صديق ينضم عبر رابطك = ¥1 في رصيد يوان محفظتك (بقيمة 40.50 دج) — بلا حد. يستحق بعد 24 ساعة + تفاعل ثانٍ، ويُستعمل في الطلبات فقط. شارك رابطك في كل مكان.",
    invite_share: "شارك رابط الدعوة",
    invite_ideas_title: "أفكار سهلة للترويج",
    invite_idea_1: "شارك رابطك مع عائلتك وأصدقائك في تيليغرام وواتساب.",
    invite_idea_2: "انشر بطاقة السعر اليومية من تبويب الخلاصة — السعر يجذب الانتباه.",
    invite_idea_3: "كل إحالة ناجحة تضاف إلى رصيد يوان محفظتك — تحقّق منه في البوت: /wallet.",
    footer_promo: "شارك YuanSwap مع أصدقائك — كل إحالة = ¥1 في رصيد يوان محفظتك.",
    wallet_title: "محفظتي",
    wallet_hint: "أرصدتك الحقيقية في البوت فقط — هذا التطبيق لا يعرض أي مبلغ أبداً. اضغط «افتح محفظتي» لعرضها في البوت.",
    wallet_open_tab: "افتح محفظتي",
    wallet_tab_title: "محفظتي",
    wallet_tab_balances_title: "أرصدتك (DZD · CNY · USDT TRC20)",
    wallet_tab_bot_truth: "أرصدتك تُحفظ في البوت فقط — هذا التطبيق لا يعرض أي مبلغ أبداً، لأن الأرقام المحلية قابلة للتزوير. اضغط الزر لعرض محفظتك الحقيقية في البوت.",
    wallet_show_in_bot: "عرض محفظتي في البوت",
    wallet_tab_add_title: "شحن المحفظة",
    wallet_tab_add_text: "ادفع من BaridiMob / CCP أو حوّل USDT (TRC20) — admin يؤكد الإيداع من كشفه الخاص قبل أن يُضاف الرصيد.",
    wallet_add_dzd: "شحن بالدينار (BaridiMob / CCP)",
    wallet_add_usdt: "شحن USDT (TRC20)",
    wallet_tab_withdraw_title: "سحب من المحفظة",
    wallet_tab_withdraw_text: "السحب من الأموال المدفوعة فقط وبعد تأكيد التوثيق — رصيد ¥1 المجاني يُستعمل في الطلبات فقط ولا يُسحب أبداً.",
    wallet_withdraw: "طلب سحب",
    wallet_tab_rules_title: "قواعد المحفظة",
    wallet_rule_1: "كل إحالة ناجحة = ¥1 في رصيد يوان المحفظة — تُستعمل في الطلبات فقط، ولا تُسحب ولا تُباع في P2P.",
    wallet_rule_2: "¥1 المجاني يستحق بعد 24 ساعة + تفاعل ثانٍ من المدعو.",
    wallet_rule_3: "الدفع من المحفظة: يوان المحفظة يُخصم أولاً من الرصيد المجاني ثم المدفوع.",
    wallet_rule_4: "السجلّ الكامل (كل إيداع وسحب وطلب) يظهر في البوت: /wallet",
    wallet_fees_title: "رسوم المحفظة والخدمات",
    wallet_fee_deposit: "رسوم الإيداع: 100 دج — تُخصم من المبلغ المودع. ما يعادلها باليوان/USDT يظهر في البوت عند الإيداع (بالأسعار المباشرة).",
    wallet_fee_withdraw: "رسوم السحب: 100 دج — تُخصم من مبلغ السحب.",
    wallet_fee_verify: "التوثيق: مجاني.",
    wallet_fee_services: "فتح حساب Alipay: 1,500 دج · فتح بطاقة فيزا: 500 دج.",
    wallet_received: "يوان مستلم حتى الآن: ",
    wallet_orders: "طلبات مكتملة: ",
    counters_title: "السوق الآن",
    counter_orders: "طلبات مكتملة",
    counter_volume: "يوان منقول",
    counter_time: "متوسط التنفيذ",
    counters_best_buy: "أفضل شراء P2P",
    counters_best_sell: "أفضل بيع P2P",
    counters_hint: "0 طلبات مكتملة — كن الأول. لا أرقام مختلقة أبداً.",
    escrow_title: "الضمان — يُقال نصاً",
    escrow_text: "الضمان: admin (الجزائر) يحمل مبلغ الدينار في حسابه حتى تأكيد وصول اليوان. ليس بنكاً ولا شركة مرخّصة ولا وسيطاً محايداً بالمعنى القانوني — بل شخص معلوم يمكن الوصول إليه ومحاسبته.",
    faq_title: "الأسئلة الشائعة",
    faq_q1: "كيف يعمل الشحن المباشر؟",
    faq_a1: "تطلب المبلغ وتختار قناة الاستلام (Alipay أو WeChat Pay أو بنك صيني) وعملة الدفع (دينار أو دولار)، يقبل admin الطلب بعد تأكيد مخزون اليوان، تدفع (BaridiMob/CCP للدينار، USDT TRC20 للدولار) وترفع إثبات الدفع، فيصل اليوان إلى حساب الاستلام الذي اخترته في الجزائر. بلا حد أدنى، والحد الأقصى ¥5,000 للطلب الواحد.",
    faq_q2: "من يدير YuanSwap هنا؟",
    faq_a2: "يديره admin من الجزائر — شحن مباشر وسوق P2P. للدعم: راسل admin عبر البوت.",
    faq_q3: "هل المال هنا حقيقي؟",
    faq_a3: "نعم — هذه نسخة حقيقية: الطلبات تصل إلى admin، والدفع دينار حقيقي (أو دولار USDT TRC20)، واليوان يصل إلى حساب الاستلام الذي اخترته فعلاً. لا ترسل مالاً إلا بعد قبول admin للطلب وظهور بيانات الدفع في البوت.",
    faq_q4: "ما هي حدود الطلب؟",
    faq_a4: "بلا حد أدنى — اطلب بأي مبلغ. الحد الأقصى ¥5,000 للطلب (≈ 205,000 دج) و205,000 دج في اليوم. المستخدم الجديد: ¥2,000 للطلب حتى 3 صفقات مكتملة.",
    faq_q5: "ما هو أول طلب مجاني ¥1؟",
    faq_a5: "مع كل إحالة ناجحة يُضاف ¥1 إلى رصيد يوان محفظتك (بقيمة 40.50 دج) — بلا حد وبلا شروط دفع. شارك رابط الإحالة الخاص بك؛ عندما ينضم شخص عبر رابطك يُضاف ¥1 إلى رصيد يوان محفظتك. إن كان طلبك أكبر من ¥1، تدفع الفرق فقط بالسعر العادي. admin يتحمّل التكلفة كعرض تعريفي.",
    faq_q6: "ما هي رسوم الخدمة؟",
    faq_a6: "التوثيق مجاني. رسوم الإيداع في المحفظة 100 دج (تُخصم من المبلغ المودع؛ ما يعادلها باليوان/USDT يظهر في البوت بالأسعار المباشرة)، ورسوم السحب 100 دج. فتح حساب Alipay: 1,500 دج. فتح بطاقة فيزا: 500 دج. الشحن المباشر بلا رسوم (0 دج) — وكل الأسعار سعر السوق، بلا أي زيادة.",
    scam_title: "مركز مكافحة الاحتيال",
    scam_1: "لن نطلب منك أبداً كلمة سر Alipay أو رمز تحقق أو عبارة استرداد.",
    scam_2: "لا تدفع أبداً للبائع مباشرة — الدينار يذهب لحساب الضمان (admin) فقط.",
    scam_3: "تأكد دائماً أن البوت هو @YuanSwapbot بالضبط.",
    scam_4: "لا توجد «رسوم تحرير» ولا «دفعة ثانية» — أي طلب كهذا احتيال.",
    scam_5: "شككت في شيء؟ تواصل مع admin في البوت.",
    topup_title: "شحن مباشر — ادفع بالدينار أو الدولار، واستلم يوان",
    topup_sub: "ثلاث خطوات فقط — بلا تعقيد، وبالدينار من BaridiMob أو CCP.",
    step_1: "المبلغ",
    step_2: "قناة الاستلام",
    step_3: "الدفع",
    next_hint: "ماذا بعد؟ تكتب المبلغ ← تختار أين يصلك اليوان ← ترسل الطلب، يقبله admin، تدفع بالدينار، ويصلك اليوان.",
    tier_small: "أقل من ¥1,000",
    tier_hint: "السعر يتغيّر تلقائياً حسب المبلغ. كل إحالة = أول طلب مجاني ¥1 (بقيمة 40.50 دج).",
    tier_tag_1: "البداية",
    tier_tag_2: "الأكثر شيوعاً",
    tier_tag_3: "أفضل سعر",
    pay_currency_label: "عملة الدفع — بأي عملة تدفع؟",
    pay_dzd: "دينار DZD — BaridiMob / CCP",
    pay_usd: "دولار USD — USDT (TRC20)",
    usd_rail_note: "مسار الدولار قيد التأكيد من admin — الخيار الافتراضي USDT (TRC20)، والعنوان XXXX حتى يؤكده admin. سعر الدولار المرجعي: 1 USD = ‏6.67 CNY — السعر النهائي يثبّته admin عند قبول الطلب.",
    conv_from: "تدفع",
    conv_to: "تستلم",
    conv_pay_hint: "اكتب المبلغ — أو اختر مبلغاً سريعاً بالأسفل",
    conv_receive_on: "على",
    conv_rate: "السعر:",
    conv_fee: "رسوم 0 دج",
    conv_lock: "السعر مثبّت 30 دقيقة",
    conv_free_tag: "أول طلب مجاني ¥1",
    quick_dzd: "مبالغ سريعة بالدينار",
    quick_cny: "مبالغ سريعة باليوان",
    dir_cny: "أكتب باليوان CNY",
    dir_pay: "أكتب بالدينار DZD",
    dir_pay_usd: "أكتب بالدولار USD",
    rail_label: "قناة الاستلام — أين يصلك اليوان؟",
    rail_alipay: "Alipay",
    rail_wechat: "WeChat Pay",
    rail_bank: "بنك صيني",
    rail_alipay_sub: "حساب Alipay",
    rail_wechat_sub: "حساب WeChat",
    rail_bank_sub: "حساب بنكي",
    topup_amount: "المبلغ باليوان (¥)",
    topup_alipay: "حساب Alipay المستلم (ID أو رقم الهاتف)",
    topup_name: "الاسم الحقيقي على حساب Alipay",
    topup_calc: "اعرض السعر",
    topup_wechat: "حساب WeChat Pay المستلم (WeChat ID أو رقم الهاتف)",
    topup_wechat_name: "الاسم الحقيقي على حساب WeChat",
    topup_bank_name: "الاسم القانوني لصاحب الحساب البنكي",
    topup_bank_account: "رقم الحساب البنكي",
    topup_bank_bank: "اسم البنك",
    topup_bank_swift: "SWIFT / BIC",
    topup_bank_cnaps: "CNAPS (رمز المقاصة الصيني)",
    topup_start: "أرسل الطلب إلى admin",
    qr_dest_label: "أو قدّم حسابك برمز QR",
    qr_dest_hint: "امسح رمز حسابك بالكاميرا أو ارفع صورته — سيطلب منك البوت إرسالها في المحادثة بعد إنشاء الطلب.",
    qr_scan: "امسح رمز QR",
    qr_upload: "ارفع صورة الرمز",
    qr_attached: "اختيرت صورة الرمز — ستُرسل في محادثة البوت بعد إنشاء الطلب",
    pay_method_label: "طريقة الدفع بالدينار — اختر كيف تدفع",
    pay_method_baridimob_hint: "حوّل من تطبيق BaridiMob",
    pay_method_ccp_hint: "حوّل من تطبيق CCP",
    pay_method_qr: "امسح رمز QR",
    pay_method_qr_hint: "امسح رمز الدفع بالكاميرا",
    qr_placeholder_badge: "رمز مؤقت — يُضاف قريباً",
    qr_placeholder_text: "هذا رمز للعرض فقط ولا يُمسح. سيضيف admin رمز BaridiMob / CCP الحقيقي هنا — امسحه من تطبيق BaridiMob أو CCP عندها للدفع مباشرة.",
    pay_baridimob_line: "رقم BaridiMob:",
    pay_ccp_line: "CCP RIP:",
    pc_title: "بطاقة السعر الشفافة",
    pc_rate: "السعر",
    pc_pay: "تدفع",
    pc_receive: "تستلم",
    pc_tier: "الفئة",
    pc_pay_via: "الدفع",
    pc_fee: "الرسوم",
    pc_margin: "هامش الشركة",
    pc_note: "السعر مثبّت 30 دقيقة · إلغاء مجاني قبل الدفع · أو ادفع بمسح رمز QR في خطوة الدفع",
    track_title: "تتبّع الطلب",
    track_note: "يؤكد admin الطلب في محادثة البوت (@YuanSwapbot) بعد التحقق من مخزون اليوان — لا تدفع أي دينار قبل ظهور بيانات الدفع هناك.",
    pay_details_title: "بيانات الدفع — تُستبدل بالقيم الحقيقية عندما يجهّزها admin",
    pay_details_usd_flag: "— مسار الدولار قيد التأكيد من admin.",
    pay_details_hint: "لا ترسل أي مبلغ قبل أن يؤكد admin الطلب وتظهر بيانات الدفع الحقيقية في البوت.",
    receipt_share: "شارك الإيصال",
    market_title: "سوق P2P — شراء وبيع اليوان وUSDT",
    market_buy: "شراء يوان",
    market_sell: "بيع يوان",
    market_buy_usdt: "شراء USDT",
    market_sell_usdt: "بيع USDT",
    market_pair_cny: "يوان (CNY)",
    market_pair_usdt: "USDT",
    filter_cheapest: "الأرخص أولاً",
    filter_all: "الكل",
    market_note: "الترتيب بالسعر دائماً. اختر العملة (يوان أو USDT) — عرض الشركة مثبّت في الأعلى وموسوم بوضوح. السوق يبدأ فارغاً بصدق — الإعلانات هنا حقيقية فقط.",
    market_create: "انشر إعلاناً",
    market_alert: "تنبيه سعر",
    market_empty: "لا توجد إعلانات بعد — كن أول من ينشر إعلاناً في السوق.",
    market_empty_usdt: "لا توجد إعلانات USDT بعد — كن أول من ينشر إعلاناً في سوق USDT.",
    market_escrow: "الضمان: المشتري يحوّل الدينار إلى حساب admin (BaridiMob/CCP) — لا إلى البائع مباشرة أبداً. يُفرج عنه بعد تأكيد وصول اليوان أو تلقائياً بعد ساعتين بلا نزاع.",
    market_escrow_usdt: "الضمان: المشتري يحوّل الدينار إلى حساب admin (BaridiMob/CCP) — لا إلى البائع مباشرة أبداً. يُفرج عنه بعد تأكيد وصول USDT أو تلقائياً بعد ساعتين بلا نزاع.",
    company_usdt_note: "الشركة تبيع USDT بسعر السوق المرجعي — بلا أي زيادة. السعر المباشر يظهر في البوت.",
    company_usdt_btn: "عرض سعر USDT في البوت",
    create_title: "إنشاء إعلان P2P",
    create_sell: "أبيع يواناً",
    create_buy: "أشتري يواناً",
    create_sell_usdt: "أبيع USDT",
    create_buy_usdt: "أشتري USDT",
    create_price: "السعر (دج / ¥1)",
    create_amount: "الكمية المتاحة (¥)",
    create_min: "الحد الأدنى للصفقة (¥)",
    create_max: "الحد الأقصى للصفقة (¥)",
    create_price_usdt: "السعر (دج / 1 USDT)",
    create_amount_usdt: "الكمية المتاحة (USDT)",
    create_min_usdt: "الحد الأدنى للصفقة (USDT)",
    create_max_usdt: "الحد الأقصى للصفقة (USDT)",
    create_ref: "أسعار الشركة: 40.80 / 40.50 / 40.30 حسب المبلغ · رسم المنفّذ 0.5% (50–500 دج)، الصانع 0% — أسعار السوق المباشرة في البوت: /rates.",
    create_ref_usdt: "أسعار USDT: السعر المرجعي للسوق (100–1,000 دج لكل USDT) · رسم المنفّذ 0.5% (50–500 دج)، الصانع 0% — أسعار السوق المباشرة في البوت: /rates.",
    create_publish: "انشر إعلاني",
    orders_title: "طلباتي",
    orders_all: "الكل",
    orders_active: "نشطة",
    orders_done: "مكتملة",
    orders_empty: "لا توجد طلبات بعد — اطلب من تبويب الشحن أو السوق. طلباتك الحقيقية (رقمها وحالتها) تظهر في البوت: /orders.",
    agents_title: "الإحالة والوكلاء",
    agents_code: "كودي الخاص",
    agents_copy: "نسخ رابط الإحالة",
    agents_code_hint: "افتح التطبيق من داخل تيليغرام لعرض كود الإحالة الخاص بك.",
    agents_stats: "إحالاتي (أرقام حقيقية فقط)",
    agents_invited: "مدعوون",
    agents_active: "أكملوا أول طلب",
    agents_earned: "مكافأة مستحقة",
    agents_levels: "كل إحالة ناجحة = ¥1 في رصيد يوان محفظتك. مستويات الوكلاء والعمولات تُعلن لاحقاً من admin في البوت — لا أرقام هنا بعد.",
    agents_board: "لوحة المتصدرين (أسبوعية)",
    agents_board_empty: "لا متصدرين بعد — تُعرض هنا أرقام حقيقية فقط من السجلّ. لا أرقام مختلقة أبداً.",
    agents_apply: "قدّم كوكيل",
    agents_apply_text: "وكلاء التسويق (أفراد وشركات) يجلبون المستخدمين مقابل عمولة. admin يوافق على كل وكيل فردياً.",
    agents_apply_btn: "قدّم طلب وكيل",
    agents_rules: "قواعد الوكيل: ممنوع الوعود الكاذبة («اربح»، «مضمون 100%»)، ممنوع الرسائل الجماعية العشوائية، ممنوع انتحال صفة الشركة. مخالفة واحدة مثبتة = إيقاف العمولة + إلغاء الوكالة.",
    feed_title: "الخلاصة — الطلبات العامة",
    feed_card: "بطاقة السعر اليومية — قابلة للمشاركة",
    feed_share: "شارك بطاقة اليوم",
    feed_list: "خلاصة الطلبات العامة",
    feed_empty: "لا طلبات عامة بعد — تُنشر هنا الطلبات بموافقة صريحة من أصحابها فقط (الاسم الأول + أول حرف فقط). كن الأول.",
    feed_receipts: "سجلّ الإيصالات العام",
    feed_receipts_empty: "أرقام طلبات متسلسلة (YS-0001…) مع الحالة والمبلغ — بلا أسماء. لا طلبات بعد.",
    footer_1: "يديره admin — الجزائر",
    footer_2: "Mini App حقيقية — النسخة الجديدة · استضافة GitHub Pages: YuanSwap.github.io/yuanswap-miniapp · v8.1",
    chart_title: "سعر الشركة حسب المبلغ",
    chart_sub: "منحنى الشرائح — سعر اليوم · الحد الأقصى ¥5,000 للطلب",
    chart_note: "هذا المنحنى يعرض شرائح سعر الشركة فقط — لا سجلّ أسعار ولا توقّعات.",
    chart_today: "سعر اليوم: 40.50 — الشريحة الوسطى",
    alipay_svc_price: "السعر: 1,500 دج — يُدفع بعد قبول الطلب.",
    market_alert_hint: "حدّد السعر المستهدف في البوت — تصلك رسالة عندما يصل السوق إليه.",
    ph_alipay_id: "مثال: 138****1234 أو Alipay ID",
    ph_alipay_name: "يجب أن يطابق اسم الحساب الموثّق",
    ph_wechat_id: "مثال: WeChat ID أو رقم الهاتف",
    ph_bank_name: "الاسم الكامل كما في البنك",
    ph_bank_account: "رقم الحساب",
    ph_bank_bank: "مثال: Bank of China",
    ph_bank_swift: "مثال: BKCHCNBJ",
    ph_bank_cnaps: "رمز CNAPS للفرع"
  },
  en: {
    nav_home: "Home",
    nav_market: "Market",
    nav_topup: "Top up",
    nav_orders: "My orders",
    nav_agents: "Agents",
    nav_wallet: "My wallet",
    nav_more: "More",
    app_title: "YuanSwap — Yuan P2P Market",
    wallet_tab_sub: "Your balances and order history — CNY goes straight to the payout account you choose.",
    trust_1: "Your DZD stays with the admin until the CNY arrives",
    trust_2: "Real version — your orders reach the admin",
    trust_3: "Free cancel before payment",
    more_faq: "FAQ",
    more_antiscam: "Anti-scam centre",
    more_language: "Language",
    more_about: "About YuanSwap",
    more_homescreen: "Add to home screen",
    homescreen_added: "Added to your home screen ✓",
    homescreen_unsupported: "Add to home screen isn't supported in this app — open the app from Telegram.",
    nav_feed: "Feed",
    nav_create: "Post an ad",
    nav_close: "Close",
    brand_sub: "CNY P2P market · Algeria",
    real_note: "Real version — your orders go straight to the admin; payment is real DZD (BaridiMob/CCP) or USD (USDT TRC20), and CNY arrives in the payout account you choose (Alipay / WeChat Pay / Chinese bank).",
    ticker_company: "Company",
    ticker_live: "Live market prices in the bot: /rates",
    mq_1: "¥1 = 40.50 DZD · Company rate",
    mq_2: "Company rates: 40.80 / 40.50 / 40.30 by amount",
    mq_3: "Live market prices in the bot — /rates",
    mq_4: "Free ¥1 first order — every referral earns ¥1 free",
    mq_5: "Pay in DZD via BaridiMob / CCP — receive CNY on Alipay, WeChat Pay or a Chinese bank",
    mq_6: "Escrow: your DZD stays with the admin until the CNY arrives",
    hero_label: "Today's rate — ¥1 =",
    hero_cur: "DZD",
    hero_sub: "Company · price locked 30 min · free cancel before payment",
    cta_topup: "Top up CNY",
    cta_market: "P2P Market",
    promo_title: "Free ¥1 first order — every referral earns ¥1",
    promo_text: "Try the service risk-free: every successful referral adds ¥1 to your CNY wallet balance (worth 40.50 DZD) — no limit, the more you invite, the more you get. The admin covers the cost as an introductory offer.",
    promo_cta: "Start your first free order",
    promo_static: "Every successful referral = ¥1 in your CNY wallet balance — usable for orders in the bot.",
    promo_refs_static: "Your free balance is kept in the bot — check it in /wallet.",
    promo_no_credits: "No free CNY yet — invite a friend through your link: every referral = ¥1 in your CNY wallet balance (worth 40.50 DZD).",
    promo_how: "How do you earn it? Everyone who joins through your link = ¥1 in your CNY wallet balance (worth 40.50 DZD) — no limit, no payment conditions.",
    promo_share_ref: "Share referral link",
    promo_share_site: "Share site link",
    promo_shared: "Link shared — thank you for spreading YuanSwap!",
    promo_share_no_code: "Open the app from inside Telegram first to see your referral link — or share the site link.",
    invite_title: "Invite your friends",
    invite_text: "Every friend who joins through your link = ¥1 in your CNY wallet balance (worth 40.50 DZD) — no limit. It vests after 24 hours + a second interaction, and is usable for orders only. Share your link everywhere.",
    invite_share: "Share invite link",
    invite_ideas_title: "Easy promotion ideas",
    invite_idea_1: "Share your link with family and friends on Telegram and WhatsApp.",
    invite_idea_2: "Post the daily price card from the Feed tab — the rate catches attention.",
    invite_idea_3: "Every successful referral is added to your CNY wallet balance — check it in the bot: /wallet.",
    footer_promo: "Share YuanSwap with your friends — every referral = ¥1 in your CNY wallet balance.",
    wallet_title: "My wallet",
    wallet_hint: "Your real balances live in the bot only — this app never shows any amount. Tap “Open my wallet” to see them in the bot.",
    wallet_open_tab: "Open my wallet",
    wallet_tab_title: "My wallet",
    wallet_tab_balances_title: "Your balances (DZD · CNY · USDT TRC20)",
    wallet_tab_bot_truth: "Your balances are kept in the bot only — this app never shows any amount, because local numbers can be forged. Tap the button to see your real wallet in the bot.",
    wallet_show_in_bot: "Show my wallet in the bot",
    wallet_tab_add_title: "Add funds",
    wallet_tab_add_text: "Pay via BaridiMob / CCP or send USDT (TRC20) — the admin confirms the deposit from his own statement before the balance is credited.",
    wallet_add_dzd: "Add DZD (BaridiMob / CCP)",
    wallet_add_usdt: "Add USDT (TRC20)",
    wallet_tab_withdraw_title: "Withdraw from wallet",
    wallet_tab_withdraw_text: "Withdrawals come from paid funds only and after verification — the ¥1 free balance is usable for orders only and can never be withdrawn.",
    wallet_withdraw: "Request withdrawal",
    wallet_tab_rules_title: "Wallet rules",
    wallet_rule_1: "Every successful referral = ¥1 in your CNY wallet balance — usable for orders only, never withdrawable and never sellable in P2P.",
    wallet_rule_2: "The ¥1 free credit vests after 24 hours + a second interaction from the invitee.",
    wallet_rule_3: "Paying from the wallet: wallet CNY is deducted from the free balance first, then the paid balance.",
    wallet_rule_4: "The full history (every deposit, withdrawal and order) is in the bot: /wallet",
    wallet_fees_title: "Wallet & service fees",
    wallet_fee_deposit: "Deposit fee: 100 DZD — deducted from the deposited amount. Its CNY/USDT equivalent is shown in the bot when you deposit (at live rates).",
    wallet_fee_withdraw: "Withdrawal fee: 100 DZD — deducted from the withdrawal amount.",
    wallet_fee_verify: "Verification: free.",
    wallet_fee_services: "Alipay account opening: 1,500 DZD · Visa card opening: 500 DZD.",
    wallet_received: "CNY received so far: ",
    wallet_orders: "Completed orders: ",
    counters_title: "Market now",
    counter_orders: "Completed orders",
    counter_volume: "CNY moved",
    counter_time: "Avg. execution",
    counters_best_buy: "Best P2P buy",
    counters_best_sell: "Best P2P sell",
    counters_hint: "0 completed orders — be the first. No invented numbers, ever.",
    escrow_title: "Escrow — stated in full",
    escrow_text: "Escrow: The admin (Algeria) holds the DZD amount in their account until CNY arrival is confirmed. Not a bank, not a licensed company, not a neutral escrow in the legal sense — a known person you can reach and hold accountable.",
    faq_title: "FAQ",
    faq_q1: "How does direct top-up work?",
    faq_a1: "You place the order, pick a payout rail (Alipay, WeChat Pay or Chinese bank) and a pay currency (DZD or USD), the admin accepts it after confirming CNY stock, you pay (BaridiMob/CCP for DZD, USDT TRC20 for USD) and upload payment proof, and CNY arrives in the payout account you chose in Algeria. No minimum; max ¥5,000 per order.",
    faq_q2: "Who runs YuanSwap here?",
    faq_a2: "Run by the admin from Algeria — direct top-ups and a P2P market. Support: message the admin in the bot.",
    faq_q3: "Is the money here real?",
    faq_a3: "Yes — this is the real version: orders go to the admin, payment is real DZD (or USD via USDT TRC20), and CNY really arrives in the payout account you chose. Never send money before the admin accepts the order and payment details appear in the bot.",
    faq_q4: "What are the order limits?",
    faq_a4: "No minimum — order any amount. Max ¥5,000 per order (≈ 205,000 DZD) and 205,000 DZD per day. New users: ¥2,000 per order until 3 completed trades.",
    faq_q5: "What is the free ¥1 first order?",
    faq_a5: "With every successful referral, ¥1 is added to your CNY wallet balance (worth 40.50 DZD) — no limit and no payment conditions. Share your referral link; when someone joins through it, ¥1 is added to your CNY wallet balance. If your order is larger than ¥1, you pay only the difference at the normal price. The admin covers the cost as an introductory offer.",
    faq_q6: "What are the service fees?",
    faq_a6: "Verification is free. The wallet deposit fee is 100 DZD (deducted from the deposited amount; its CNY/USDT equivalent is shown in the bot at live rates), and the withdrawal fee is 100 DZD. Alipay account opening: 1,500 DZD. Visa card opening: 500 DZD. Direct top-up has no fee (0 DZD) — and all prices are the market price, with no markup.",
    scam_title: "Anti-scam centre",
    scam_1: "We will never ask for your Alipay password, verification code or recovery phrase.",
    scam_2: "Never pay the seller directly — DZD goes to the escrow account (the admin) only.",
    scam_3: "Always check the bot is exactly @YuanSwapbot.",
    scam_4: "There is no «release fee» and no «second payment» — any such request is a scam.",
    scam_5: "Something looks off? Contact the admin in the bot.",
    topup_title: "Direct top-up — pay in DZD or USD, receive CNY",
    topup_sub: "Just three steps — no hassle, pay in DZD via BaridiMob or CCP.",
    step_1: "Amount",
    step_2: "Payout rail",
    step_3: "Payment",
    next_hint: "What happens next? Enter the amount → pick where the CNY goes → send the order, the admin accepts it, you pay in DZD, and the CNY arrives.",
    tier_small: "Under ¥1,000",
    tier_hint: "Price changes automatically with the amount. Every referral = one free ¥1 first order (worth 40.50 DZD).",
    tier_tag_1: "Starter",
    tier_tag_2: "Most popular",
    tier_tag_3: "Best rate",
    pay_currency_label: "Pay currency — how do you pay?",
    pay_dzd: "DZD — BaridiMob / CCP",
    pay_usd: "USD — USDT (TRC20)",
    usd_rail_note: "The USD rail is pending the admin's confirmation — the default option is USDT (TRC20), address XXXX until the admin confirms it. Reference USD rate: 1 USD = 6.67 CNY — The admin fixes the final rate when accepting the order.",
    conv_from: "You pay",
    conv_to: "You receive",
    conv_pay_hint: "Enter the amount — or pick a quick amount below",
    conv_receive_on: "on",
    conv_rate: "Rate:",
    conv_fee: "0 DZD fee",
    conv_lock: "Rate locked 30 min",
    conv_free_tag: "Free ¥1 first order",
    quick_dzd: "Quick amounts in DZD",
    quick_cny: "Quick amounts in CNY",
    dir_cny: "Enter in CNY",
    dir_pay: "Enter in DZD",
    dir_pay_usd: "Enter in USD",
    rail_label: "Payout rail — where does the CNY go?",
    rail_alipay: "Alipay",
    rail_wechat: "WeChat Pay",
    rail_bank: "Chinese bank",
    rail_alipay_sub: "Alipay account",
    rail_wechat_sub: "WeChat account",
    rail_bank_sub: "Bank account",
    topup_amount: "Amount in CNY (¥)",
    topup_alipay: "Recipient Alipay account (ID or phone)",
    topup_name: "Real name on the Alipay account",
    topup_calc: "Preview price",
    topup_wechat: "Recipient WeChat Pay account (WeChat ID or phone)",
    topup_wechat_name: "Real name on the WeChat account",
    topup_bank_name: "Legal name of the bank account holder",
    topup_bank_account: "Bank account number",
    topup_bank_bank: "Bank name",
    topup_bank_swift: "SWIFT / BIC",
    topup_bank_cnaps: "CNAPS (Chinese clearing code)",
    topup_start: "Send the order to the admin",
    qr_dest_label: "Or provide your account by QR code",
    qr_dest_hint: "Scan your account QR with the camera or upload its photo — the bot will ask you to send it in the chat after the order is created.",
    qr_scan: "Scan QR code",
    qr_upload: "Upload QR photo",
    qr_attached: "QR photo chosen — it will be sent in the bot chat after the order is created",
    pay_method_label: "How to pay in DZD — pick your way",
    pay_method_baridimob_hint: "Send from the BaridiMob app",
    pay_method_ccp_hint: "Send from the CCP app",
    pay_method_qr: "Scan QR code",
    pay_method_qr_hint: "Scan the payment code with your camera",
    qr_placeholder_badge: "Placeholder code — coming soon",
    qr_placeholder_text: "This code is for display only and does not scan. The admin will add the real BaridiMob / CCP QR here — scan it from the BaridiMob or CCP app to pay directly.",
    pay_baridimob_line: "BaridiMob number:",
    pay_ccp_line: "CCP RIP:",
    pc_title: "Transparent price card",
    pc_rate: "Rate",
    pc_pay: "You pay",
    pc_receive: "You receive",
    pc_tier: "Tier",
    pc_pay_via: "Payment",
    pc_fee: "Fees",
    pc_margin: "Company margin",
    pc_note: "Rate locked 30 min · free cancel before payment · or pay by scanning the QR code in the payment step",
    track_title: "Track order",
    track_note: "The admin confirms the order in the bot chat (@YuanSwapbot) after checking CNY stock — do not pay any DZD before payment details appear there.",
    pay_details_title: "Payment details — replaced with the real values when the admin has them ready",
    pay_details_usd_flag: "— the USD rail is pending the admin's confirmation.",
    pay_details_hint: "Do not send any amount before the admin confirms the order and the real payment details appear in the bot.",
    receipt_share: "Share receipt",
    market_title: "P2P Market — buy & sell CNY and USDT",
    market_buy: "Buy CNY",
    market_sell: "Sell CNY",
    market_buy_usdt: "Buy USDT",
    market_sell_usdt: "Sell USDT",
    market_pair_cny: "CNY",
    market_pair_usdt: "USDT",
    filter_cheapest: "Cheapest first",
    filter_all: "All",
    market_note: "Always sorted by price. Pick the currency (CNY or USDT) — the company ad is pinned on top and clearly labelled. The market starts empty, honestly — only real ads appear here.",
    market_create: "Post an ad",
    market_alert: "Price alert",
    market_empty: "No ads yet — be the first to post an ad in the market.",
    market_empty_usdt: "No USDT ads yet — be the first to post an ad in the USDT market.",
    market_escrow: "Escrow: the buyer sends DZD to the admin's account (BaridiMob/CCP) — never to the seller directly. Released after CNY arrival is confirmed, or automatically after 2 hours with no dispute.",
    market_escrow_usdt: "Escrow: the buyer sends DZD to the admin's account (BaridiMob/CCP) — never to the seller directly. Released after USDT arrival is confirmed, or automatically after 2 hours with no dispute.",
    company_usdt_note: "The company sells USDT at the market reference price — no markup at all. The live price shows in the bot.",
    company_usdt_btn: "View the USDT price in the bot",
    create_title: "Create a P2P ad",
    create_sell: "I sell CNY",
    create_buy: "I buy CNY",
    create_sell_usdt: "I sell USDT",
    create_buy_usdt: "I buy USDT",
    create_price: "Price (DZD / ¥1)",
    create_amount: "Available amount (¥)",
    create_min: "Minimum per trade (¥)",
    create_max: "Maximum per trade (¥)",
    create_price_usdt: "Price (DZD / 1 USDT)",
    create_amount_usdt: "Available amount (USDT)",
    create_min_usdt: "Minimum per trade (USDT)",
    create_max_usdt: "Maximum per trade (USDT)",
    create_ref: "Company rates: 40.80 / 40.50 / 40.30 by amount · taker fee 0.5% (50–500 DZD), maker 0% — live market prices in the bot: /rates.",
    create_ref_usdt: "USDT prices: market reference (100–1,000 DZD per USDT) · taker fee 0.5% (50–500 DZD), maker 0% — live market prices in the bot: /rates.",
    create_publish: "Publish my ad",
    orders_title: "My orders",
    orders_all: "All",
    orders_active: "Active",
    orders_done: "Completed",
    orders_empty: "No orders yet — order from the Top-up or Market tab. Your real orders (number and status) show in the bot: /orders.",
    agents_title: "Referrals & agents",
    agents_code: "My personal code",
    agents_copy: "Copy referral link",
    agents_code_hint: "Open the app from inside Telegram to see your referral code.",
    agents_stats: "My referrals (real numbers only)",
    agents_invited: "Invited",
    agents_active: "Completed first order",
    agents_earned: "Reward due",
    agents_levels: "Every successful referral = ¥1 in your CNY wallet balance. Agent levels and commissions will be announced later by the admin in the bot — no numbers here yet.",
    agents_board: "Leaderboard (weekly)",
    agents_board_empty: "No leaders yet — only real numbers from the ledger are shown here. No fictional leaders.",
    agents_apply: "Apply as an agent",
    agents_apply_text: "Marketing agents (people & companies) bring users for commission. The admin approves each agent individually.",
    agents_apply_btn: "Apply as an agent",
    agents_rules: "Agent rules: no false promises («earn», «100% guaranteed»), no random mass messages, no impersonating the company. One proven violation = commission stopped + agency cancelled.",
    feed_title: "Feed — public orders",
    feed_card: "Daily price card — shareable",
    feed_share: "Share today's card",
    feed_list: "Public orders feed",
    feed_empty: "No public orders yet — orders appear here only with their owner's explicit consent (first name + first initial only). Be the first.",
    feed_receipts: "Public receipt log",
    feed_receipts_empty: "Sequential order numbers (YS-0001…) with status and amount — no names. No orders yet.",
    footer_1: "Run by the admin — Algeria",
    footer_2: "Real Mini App — new version · GitHub Pages hosting: YuanSwap.github.io/yuanswap-miniapp · v8.1",
    chart_title: "Company rate by amount",
    chart_sub: "Tier curve — today's rate · max ¥5,000 per order",
    chart_note: "This curve shows the company tiers only — no price history, no forecasts.",
    chart_today: "Today's rate: 40.50 — the middle tier",
    alipay_svc_price: "Price: 1,500 DZD — paid after the request is accepted.",
    market_alert_hint: "Set your target price in the bot — you get a message when the market reaches it.",
    ph_alipay_id: "e.g. 138****1234 or Alipay ID",
    ph_alipay_name: "Must match the verified account name",
    ph_wechat_id: "e.g. WeChat ID or phone number",
    ph_bank_name: "Full name as in the bank",
    ph_bank_account: "Account number",
    ph_bank_bank: "e.g. Bank of China",
    ph_bank_swift: "e.g. BKCHCNBJ",
    ph_bank_cnaps: "Branch CNAPS code"
  },
  fr: {
    nav_home: "Accueil",
    nav_market: "Marché",
    nav_topup: "Recharger",
    nav_orders: "Mes commandes",
    nav_agents: "Agents",
    nav_wallet: "Mon portefeuille",
    nav_more: "Plus",
    app_title: "YuanSwap — Marché P2P du yuan",
    wallet_tab_sub: "Vos soldes et l'historique de vos commandes — les CNY arrivent directement sur le compte de réception choisi.",
    trust_1: "Vos DZD restent chez l'admin jusqu'à l'arrivée des CNY",
    trust_2: "Version réelle — vos commandes arrivent à l'admin",
    trust_3: "Annulation gratuite avant paiement",
    more_faq: "FAQ",
    more_antiscam: "Centre anti-arnaque",
    more_language: "Langue",
    more_about: "À propos de YuanSwap",
    more_homescreen: "Ajouter à l'écran d'accueil",
    homescreen_added: "Ajouté à votre écran d'accueil ✓",
    homescreen_unsupported: "L'ajout à l'écran d'accueil n'est pas pris en charge dans cette application — ouvrez l'application depuis Telegram.",
    nav_feed: "Fil",
    nav_create: "Publier une annonce",
    nav_close: "Fermer",
    brand_sub: "Marché du yuan P2P · Algérie",
    real_note: "Version réelle — vos commandes vont directement à l'admin ; le paiement se fait en DZD réel (BaridiMob/CCP) ou en USD (USDT TRC20), et les CNY arrivent sur le compte de réception que vous choisissez (Alipay / WeChat Pay / banque chinoise).",
    ticker_company: "Société",
    ticker_live: "Prix du marché en direct dans le bot : /rates",
    mq_1: "¥1 = 40,50 DZD · Taux de la société",
    mq_2: "Tarifs de la société : 40,80 / 40,50 / 40,30 selon le montant",
    mq_3: "Prix du marché en direct dans le bot — /rates",
    mq_4: "Première commande gratuite ¥1 — chaque parrainage = ¥1 gratuit",
    mq_5: "Payez en DZD via BaridiMob / CCP — recevez des CNY sur Alipay, WeChat Pay ou une banque chinoise",
    mq_6: "Séquestre : vos DZD restent chez l'admin jusqu'à l'arrivée des CNY",
    hero_label: "Taux du jour — ¥1 =",
    hero_cur: "DZD",
    hero_sub: "Société · prix bloqué 30 min · annulation gratuite avant paiement",
    cta_topup: "Recharger en CNY",
    cta_market: "Marché P2P",
    promo_title: "Première commande gratuite ¥1 — chaque parrainage = ¥1",
    promo_text: "Essayez le service sans risque : chaque parrainage réussi ajoute ¥1 à votre solde en yuans (valeur 40.50 DZD) — sans limite, plus vous invitez, plus vous gagnez. L'admin prend en charge le coût à titre d'offre de lancement.",
    promo_cta: "Commencer votre première commande gratuite",
    promo_static: "Chaque parrainage réussi = ¥1 dans votre solde CNY — utilisable pour les commandes dans le bot.",
    promo_refs_static: "Votre solde gratuit est conservé dans le bot — vérifiez-le dans /wallet.",
    promo_no_credits: "Aucun CNY gratuit pour l'instant — invitez un ami via votre lien : chaque parrainage = ¥1 dans votre solde en yuans (valeur 40.50 DZD).",
    promo_how: "Comment en gagner ? Chaque personne qui s'inscrit via votre lien = ¥1 dans votre solde en yuans (valeur 40.50 DZD) — sans limite, sans condition de paiement.",
    promo_share_ref: "Partager le lien de parrainage",
    promo_share_site: "Partager le lien du site",
    promo_shared: "Lien partagé — merci de faire connaître YuanSwap !",
    promo_share_no_code: "Ouvrez l'application depuis Telegram pour voir votre lien de parrainage — ou partagez le lien du site.",
    invite_title: "Invitez vos amis",
    invite_text: "Chaque ami qui rejoint via votre lien = ¥1 dans votre solde CNY (valeur 40.50 DZD) — sans limite. Il est acquis après 24 h + une deuxième interaction, et sert aux commandes uniquement. Partagez votre lien partout.",
    invite_share: "Partager le lien d'invitation",
    invite_ideas_title: "Idées faciles de promotion",
    invite_idea_1: "Partagez votre lien avec votre famille et vos amis sur Telegram et WhatsApp.",
    invite_idea_2: "Publiez la carte de prix du jour depuis l'onglet Fil — le taux attire l'attention.",
    invite_idea_3: "Chaque parrainage réussi est ajouté à votre solde CNY — vérifiez-le dans le bot : /wallet.",
    footer_promo: "Partagez YuanSwap avec vos amis — chaque parrainage = ¥1 dans votre solde CNY.",
    wallet_title: "Mon portefeuille",
    wallet_hint: "Vos vrais soldes sont dans le bot uniquement — cette appli n'affiche jamais aucun montant. Appuyez sur « Ouvrir mon portefeuille » pour les voir dans le bot.",
    wallet_open_tab: "Ouvrir mon portefeuille",
    wallet_tab_title: "Mon portefeuille",
    wallet_tab_balances_title: "Vos soldes (DZD · CNY · USDT TRC20)",
    wallet_tab_bot_truth: "Vos soldes sont conservés dans le bot uniquement — cette appli n'affiche jamais aucun montant, car les chiffres locaux peuvent être falsifiés. Appuyez sur le bouton pour voir votre vrai portefeuille dans le bot.",
    wallet_show_in_bot: "Voir mon portefeuille dans le bot",
    wallet_tab_add_title: "Recharger le portefeuille",
    wallet_tab_add_text: "Payez via BaridiMob / CCP ou envoyez des USDT (TRC20) — l'admin confirme le dépôt depuis son propre relevé avant que le solde soit crédité.",
    wallet_add_dzd: "Recharger en DZD (BaridiMob / CCP)",
    wallet_add_usdt: "Recharger en USDT (TRC20)",
    wallet_tab_withdraw_title: "Retirer du portefeuille",
    wallet_tab_withdraw_text: "Les retraits viennent des fonds payés uniquement et après vérification — le solde gratuit ¥1 sert aux commandes uniquement et ne peut jamais être retiré.",
    wallet_withdraw: "Demander un retrait",
    wallet_tab_rules_title: "Règles du portefeuille",
    wallet_rule_1: "Chaque parrainage réussi = ¥1 dans votre solde CNY — utilisable pour les commandes uniquement, jamais retirable ni vendable en P2P.",
    wallet_rule_2: "Le ¥1 gratuit est acquis après 24 h + une deuxième interaction de l'invité.",
    wallet_rule_3: "Paiement depuis le portefeuille : les CNY sont déduits du solde gratuit d'abord, puis du solde payé.",
    wallet_rule_4: "L'historique complet (chaque dépôt, retrait et commande) est dans le bot : /wallet",
    wallet_fees_title: "Frais du portefeuille et des services",
    wallet_fee_deposit: "Frais de dépôt : 100 DZD — déduits du montant déposé. L'équivalent en CNY/USDT s'affiche dans le bot au moment du dépôt (aux taux en direct).",
    wallet_fee_withdraw: "Frais de retrait : 100 DZD — déduits du montant du retrait.",
    wallet_fee_verify: "Vérification : gratuite.",
    wallet_fee_services: "Ouverture de compte Alipay : 1 500 DZD · Ouverture de carte Visa : 500 DZD.",
    wallet_received: "CNY reçus jusqu'à présent : ",
    wallet_orders: "Commandes terminées : ",
    counters_title: "Le marché en ce moment",
    counter_orders: "Commandes terminées",
    counter_volume: "CNY transférés",
    counter_time: "Exécution moyenne",
    counters_best_buy: "Meilleur achat P2P",
    counters_best_sell: "Meilleure vente P2P",
    counters_hint: "0 commande terminée — soyez le premier. Aucun chiffre inventé, jamais.",
    escrow_title: "Séquestre — dit en entier",
    escrow_text: "Séquestre : L'admin (Algérie) conserve le montant en DZD sur son compte jusqu'à confirmation de l'arrivée des CNY. Ce n'est pas une banque, pas une société agréée, pas un séquestre neutre au sens juridique — une personne connue, joignable et responsable.",
    faq_title: "FAQ",
    faq_q1: "Comment fonctionne la recharge directe ?",
    faq_a1: "Vous passez la commande, choisissez un moyen de réception (Alipay, WeChat Pay ou banque chinoise) et une devise de paiement (DZD ou USD), l'admin l'accepte après avoir confirmé le stock de CNY, vous payez (BaridiMob/CCP pour le DZD, USDT TRC20 pour l'USD) et téléversez la preuve de paiement, et les CNY arrivent sur le compte de réception que vous avez choisi en Algérie. Aucun minimum ; max ¥5 000 par commande.",
    faq_q2: "Qui gère YuanSwap ici ?",
    faq_a2: "Géré par l'admin depuis l'Algérie — recharges directes et marché P2P. Support : écrivez à l'admin dans le bot.",
    faq_q3: "L'argent ici est-il réel ?",
    faq_a3: "Oui — c'est la version réelle : les commandes vont à l'admin, le paiement se fait en DZD réel (ou en USD via USDT TRC20), et les CNY arrivent vraiment sur le compte de réception que vous avez choisi. N'envoyez jamais d'argent avant que l'admin ait accepté la commande et que les coordonnées de paiement apparaissent dans le bot.",
    faq_q4: "Quelles sont les limites de commande ?",
    faq_a4: "Aucun minimum — commandez n'importe quel montant. Max ¥5 000 par commande (≈ 205 000 DZD) et 205 000 DZD par jour. Nouveaux utilisateurs : ¥2 000 par commande jusqu'à 3 échanges terminés.",
    faq_q5: "Qu'est-ce que la première commande gratuite ¥1 ?",
    faq_a5: "Avec chaque parrainage réussi, ¥1 est ajouté à votre solde en yuans (valeur 40.50 DZD) — sans limite et sans condition de paiement. Partagez votre lien de parrainage ; quand quelqu'un s'inscrit via ce lien, ¥1 est ajouté à votre solde en yuans. Si votre commande dépasse ¥1, vous ne payez que la différence au prix normal. L'admin prend en charge le coût à titre d'offre de lancement.",
    faq_q6: "Quels sont les frais de service ?",
    faq_a6: "La vérification est gratuite. Les frais de dépôt sont de 100 DZD (déduits du montant déposé ; l'équivalent en CNY/USDT s'affiche dans le bot aux taux en direct), et les frais de retrait sont de 100 DZD. Ouverture de compte Alipay : 1 500 DZD. Ouverture de carte Visa : 500 DZD. La recharge directe est sans frais (0 DZD) — et tous les prix sont au prix du marché, sans aucune majoration.",
    scam_title: "Centre anti-arnaque",
    scam_1: "Nous ne vous demanderons jamais votre mot de passe Alipay, un code de vérification ou une phrase de récupération.",
    scam_2: "Ne payez jamais le vendeur directement — les DZD vont uniquement au compte séquestre (l'admin).",
    scam_3: "Vérifiez toujours que le bot est exactement @YuanSwapbot.",
    scam_4: "Il n'y a ni « frais de déblocage » ni « second paiement » — toute demande de ce type est une arnaque.",
    scam_5: "Quelque chose vous semble suspect ? Contactez l'admin dans le bot.",
    topup_title: "Recharge directe — payez en DZD ou en USD, recevez des CNY",
    topup_sub: "Trois étapes seulement — sans complication, payez en DZD via BaridiMob ou CCP.",
    step_1: "Montant",
    step_2: "Moyen de réception",
    step_3: "Paiement",
    next_hint: "Et ensuite ? Saisissez le montant → choisissez où arrivent les CNY → envoyez la commande, l'admin l'accepte, vous payez en DZD, et les CNY arrivent.",
    tier_small: "Moins de ¥1 000",
    tier_hint: "Le prix change automatiquement selon le montant. Chaque parrainage = une première commande gratuite ¥1 (valeur 40.50 DZD).",
    tier_tag_1: "Débutant",
    tier_tag_2: "Le plus populaire",
    tier_tag_3: "Meilleur taux",
    pay_currency_label: "Devise de paiement — comment payez-vous ?",
    pay_dzd: "DZD — BaridiMob / CCP",
    pay_usd: "USD — USDT (TRC20)",
    usd_rail_note: "Le moyen de paiement en USD attend la confirmation de l'admin — l'option par défaut est l'USDT (TRC20), adresse XXXX jusqu'à confirmation par l'admin. Taux USD de référence : 1 USD = 6,67 CNY — L'admin fixe le taux final lors de l'acceptation de la commande.",
    conv_from: "Vous payez",
    conv_to: "Vous recevez",
    conv_pay_hint: "Saisissez le montant — ou choisissez un montant rapide ci-dessous",
    conv_receive_on: "sur",
    conv_rate: "Taux :",
    conv_fee: "0 DZD de frais",
    conv_lock: "Taux bloqué 30 min",
    conv_free_tag: "Première commande gratuite ¥1",
    quick_dzd: "Montants rapides en DZD",
    quick_cny: "Montants rapides en CNY",
    dir_cny: "Saisir en CNY",
    dir_pay: "Saisir en DZD",
    dir_pay_usd: "Saisir en USD",
    rail_label: "Moyen de réception — où arrivent les CNY ?",
    rail_alipay: "Alipay",
    rail_wechat: "WeChat Pay",
    rail_bank: "Banque chinoise",
    rail_alipay_sub: "Compte Alipay",
    rail_wechat_sub: "Compte WeChat",
    rail_bank_sub: "Compte bancaire",
    topup_amount: "Montant en CNY (¥)",
    topup_alipay: "Compte Alipay destinataire (ID ou téléphone)",
    topup_name: "Nom réel sur le compte Alipay",
    topup_calc: "Aperçu du prix",
    topup_wechat: "Compte WeChat Pay destinataire (ID WeChat ou téléphone)",
    topup_wechat_name: "Nom réel sur le compte WeChat",
    topup_bank_name: "Nom légal du titulaire du compte bancaire",
    topup_bank_account: "Numéro de compte bancaire",
    topup_bank_bank: "Nom de la banque",
    topup_bank_swift: "SWIFT / BIC",
    topup_bank_cnaps: "CNAPS (code de compensation chinois)",
    topup_start: "Envoyer la commande à l'admin",
    qr_dest_label: "Ou fournissez votre compte par code QR",
    qr_dest_hint: "Scannez le QR de votre compte avec l'appareil photo ou téléversez sa photo — le bot te demandera de l'envoyer dans la conversation après la création de la commande.",
    qr_scan: "Scanner le QR",
    qr_upload: "Téléverser la photo du QR",
    qr_attached: "Photo QR choisie — elle sera envoyée dans la conversation du bot après la création de la commande",
    pay_method_label: "Comment payer en DZD — choisissez votre moyen",
    pay_method_baridimob_hint: "Envoyez depuis l'app BaridiMob",
    pay_method_ccp_hint: "Envoyez depuis l'app CCP",
    pay_method_qr: "Scanner le QR",
    pay_method_qr_hint: "Scannez le code de paiement avec votre appareil photo",
    qr_placeholder_badge: "Code provisoire — bientôt disponible",
    qr_placeholder_text: "Ce code est affiché uniquement et ne se scanne pas. L'admin ajoutera ici son vrai QR BaridiMob / CCP — scannez-le depuis l'app BaridiMob ou CCP pour payer directement.",
    pay_baridimob_line: "Numéro BaridiMob :",
    pay_ccp_line: "CCP RIP :",
    pc_title: "Carte de prix transparente",
    pc_rate: "Taux",
    pc_pay: "Vous payez",
    pc_receive: "Vous recevez",
    pc_tier: "Catégorie",
    pc_pay_via: "Paiement",
    pc_fee: "Frais",
    pc_margin: "Marge de la société",
    pc_note: "Taux bloqué 30 min · annulation gratuite avant paiement · ou payez en scannant le QR à l'étape du paiement",
    track_title: "Suivi de commande",
    track_note: "L'admin confirme la commande dans le bot (@YuanSwapbot) après avoir vérifié le stock de CNY — ne payez aucun DZD avant que les coordonnées de paiement y apparaissent.",
    pay_details_title: "Coordonnées de paiement — remplacées par les vraies valeurs quand l'admin les aura prêtes",
    pay_details_usd_flag: "— le moyen de paiement en USD attend la confirmation de l'admin.",
    pay_details_hint: "N'envoyez aucun montant avant que l'admin confirme la commande et que les vraies coordonnées de paiement apparaissent dans le bot.",
    receipt_share: "Partager le reçu",
    market_title: "Marché P2P — acheter et vendre des CNY et des USDT",
    market_buy: "Acheter des CNY",
    market_sell: "Vendre des CNY",
    market_buy_usdt: "Acheter des USDT",
    market_sell_usdt: "Vendre des USDT",
    market_pair_cny: "Yuan (CNY)",
    market_pair_usdt: "USDT",
    filter_cheapest: "Moins cher d'abord",
    filter_all: "Tous",
    market_note: "Toujours trié par prix. Choisissez la devise (yuans ou USDT) — l'annonce de la société est épinglée en haut et clairement étiquetée. Le marché commence vide, honnêtement — seules les annonces réelles y apparaissent.",
    market_create: "Publier une annonce",
    market_alert: "Alerte de prix",
    market_empty: "Aucune annonce pour l'instant — soyez le premier à publier une annonce sur le marché.",
    market_empty_usdt: "Aucune annonce USDT pour l'instant — soyez le premier à publier une annonce sur le marché USDT.",
    market_escrow: "Séquestre : l'acheteur envoie les DZD au compte de l'admin (BaridiMob/CCP) — jamais directement au vendeur. Libéré après confirmation de l'arrivée des CNY, ou automatiquement après 2 heures sans litige.",
    market_escrow_usdt: "Séquestre : l'acheteur envoie les DZD au compte de l'admin (BaridiMob/CCP) — jamais directement au vendeur. Libéré après confirmation de l'arrivée des USDT, ou automatiquement après 2 heures sans litige.",
    company_usdt_note: "La société vend des USDT au prix de référence du marché — sans aucune majoration. Le prix en direct s'affiche dans le bot.",
    company_usdt_btn: "Voir le prix USDT dans le bot",
    create_title: "Créer une annonce P2P",
    create_sell: "Je vends des CNY",
    create_buy: "J'achète des CNY",
    create_sell_usdt: "Je vends des USDT",
    create_buy_usdt: "J'achète des USDT",
    create_price: "Prix (DZD / ¥1)",
    create_amount: "Montant disponible (¥)",
    create_min: "Minimum par échange (¥)",
    create_price_usdt: "Prix (DZD / 1 USDT)",
    create_amount_usdt: "Montant disponible (USDT)",
    create_min_usdt: "Minimum par échange (USDT)",
    create_max: "Maximum par échange (¥)",
    create_max_usdt: "Maximum par échange (USDT)",
    create_ref: "Tarifs de la société : 40,80 / 40,50 / 40,30 selon le montant · frais du preneur 0,5 % (50–500 DZD), donneur 0 % — prix du marché en direct dans le bot : /rates.",
    create_ref_usdt: "Prix USDT : prix de référence du marché (100–1 000 DZD par USDT) · frais du preneur 0,5 % (50–500 DZD), donneur 0 % — prix du marché en direct dans le bot : /rates.",
    create_publish: "Publier mon annonce",
    orders_title: "Mes commandes",
    orders_all: "Toutes",
    orders_active: "Actives",
    orders_done: "Terminées",
    orders_empty: "Aucune commande pour l'instant — commande depuis l'onglet Recharger ou Marché. Tes vraies commandes (numéro et statut) s'affichent dans le bot : /orders.",
    agents_title: "Parrainage et agents",
    agents_code: "Mon code personnel",
    agents_copy: "Copier le lien de parrainage",
    agents_code_hint: "Ouvrez l'application depuis Telegram pour voir votre code de parrainage.",
    agents_stats: "Mes parrainages (chiffres réels uniquement)",
    agents_invited: "Invités",
    agents_active: "Première commande terminée",
    agents_earned: "Récompense due",
    agents_levels: "Chaque parrainage réussi = ¥1 dans votre solde CNY. Les niveaux d'agent et les commissions seront annoncés plus tard par l'admin dans le bot — aucun chiffre ici pour l'instant.",
    agents_board: "Classement (hebdomadaire)",
    agents_board_empty: "Aucun leader pour l'instant — seuls les chiffres réels du registre sont affichés ici. Aucun leader fictif.",
    agents_apply: "Postuler comme agent",
    agents_apply_text: "Les agents marketing (personnes et entreprises) amènent des utilisateurs contre commission. L'admin approuve chaque agent individuellement.",
    agents_apply_btn: "Postuler comme agent",
    agents_rules: "Règles des agents : pas de fausses promesses (« gagnez », « 100 % garanti »), pas de messages de masse aléatoires, pas d'usurpation de la société. Une violation prouvée = commission arrêtée + agence annulée.",
    feed_title: "Fil — commandes publiques",
    feed_card: "Carte de prix du jour — partageable",
    feed_share: "Partager la carte du jour",
    feed_list: "Fil des commandes publiques",
    feed_empty: "Aucune commande publique pour l'instant — les commandes n'apparaissent ici qu'avec le consentement explicite de leur propriétaire (prénom + première initiale uniquement). Soyez le premier.",
    feed_receipts: "Registre public des reçus",
    feed_receipts_empty: "Numéros de commande séquentiels (YS-0001…) avec statut et montant — sans noms. Aucune commande pour l'instant.",
    footer_1: "Géré par l'admin — Algérie",
    footer_2: "Vraie Mini App — nouvelle version · Hébergement GitHub Pages : YuanSwap.github.io/yuanswap-miniapp · v8.1",
    chart_title: "Taux de l'entreprise par montant",
    chart_sub: "Courbe des tranches — taux du jour · max ¥5 000 par commande",
    chart_note: "Cette courbe montre uniquement les tranches de l'entreprise — aucun historique des prix, aucune prévision.",
    chart_today: "Taux du jour : 40.50 — la tranche médiane",
    alipay_svc_price: "Prix : 1 500 DZD — payé après l'acceptation de la demande.",
    market_alert_hint: "Fixez votre prix cible dans le bot — vous recevez un message quand le marché l'atteint.",
    ph_alipay_id: "p. ex. 138****1234 ou ID Alipay",
    ph_alipay_name: "Doit correspondre au nom du compte vérifié",
    ph_wechat_id: "p. ex. ID WeChat ou numéro de téléphone",
    ph_bank_name: "Nom complet tel qu'à la banque",
    ph_bank_account: "Numéro de compte",
    ph_bank_bank: "p. ex. Bank of China",
    ph_bank_swift: "p. ex. BKCHCNBJ",
    ph_bank_cnaps: "Code CNAPS de l'agence"
  }
};

var V8_STRINGS = {
  ar: {
    open_in_tg: "هذا الزر يعمل داخل تيليغرام — افتح التطبيق من البوت @YuanSwapbot وأعد المحاولة. فتحنا محادثة البوت في تبويب جديد:",
    refresh_btn: "تحديث",
    refresh_done: "تم التحديث الآن — الأسعار أسعار الشركة الثابتة (40.80 / 40.50 / 40.30)؛ أسعار السوق المباشرة في البوت: /rates.",
    refresh_updated: "آخر تحديث: ",
    lock_expired: "انتهى تثبيت السعر (30 دقيقة) — أعد عرض السعر لتثبيت سعر جديد.",
    chip_switched_dzd: "مبالغ الدينار السريعة تعمل بالدينار — بدّلنا عملة الدفع إلى دينار.",
    conv_type_cny: "تستلم — اكتب باليوان",
    conv_type_pay: "تدفع — اكتب بالدينار",
    conv_type_pay_usd: "تدفع — اكتب بالدولار",
    conv_receive_pay: "تدفع",
    conv_receive_cny: "تستلم",
    how_title: "كيف يعمل؟",
    how_step1: "1 — اكتب المبلغ",
    how_step2: "2 — اختر أين يصلك اليوان",
    how_step3: "3 — أرسل الطلب، يقبله admin، تدفع، ويصلك اليوان",
    home_register_cta: "أنشئ حسابك — دقيقة واحدة",
    gate_check: "سجّلت من قبل في المحادثة؟ تحقّق من حسابك في البوت",
    verify_card_title: "التوثيق — شارة «موثّق»",
    verify_card_hint: "التوثيق اختياري، ويزيد الثقة في السوق ويسمح بالسحب. الحالة الحقيقية تظهر في البوت فقط (/profile) — هذا التطبيق لا يعرض حالة محلية أبداً.",
    verify_step_front: "1 — صورة وجه بطاقة الهوية",
    verify_step_back: "2 — صورة ظهر بطاقة الهوية",
    verify_step_selfie: "3 — سيلفي وأنت تحمل الهوية",
    verify_status_btn: "عرض حالتي في البوت",
    verify_delete_btn: "احذف بيانات التوثيق",
    verify_resubmit_note: "إن رُفض توثيقك: انتظر 24 ساعة قبل إعادة المحاولة، والحد 3 محاولات في 30 يوماً. سبب الرفض يظهر في البوت فقط.",
    wallet_verify_note: "السحب يحتاج توثيقاً معتمداً — وثّق حسابك أولاً، ثم اطلب السحب.",
    wallet_verify_btn: "وثّق حسابي في البوت",
    market_verify_hint: "التوثيق يزيد ثقة الطرف الآخر في صفقاتك — /verify في البوت.",
    market_view_btn: "عرض السوق الحقيقي في البوت",
    my_alerts_btn: "تنبيهاتي",
    orders_sent_note: "أُرسل هذا الطلب إلى البوت — رقمه الحقيقي وحالته في المحادثة (/orders).",
    orders_view_in_bot: "عرض طلباتي في البوت",
    orders_legacy_note: "طلب قديم من هذا الجهاز فقط — لم يُرسل إلى البوت أبداً. أعد الطلب من تبويب الشحن ليصل إلى admin.",
    orders_sent: "أُرسل إلى البوت",
    topup_sent_note: "أُرسل طلبك إلى البوت — رقمه الحقيقي يصلك في المحادثة، ولا تدفع شيئاً قبل قبول admin وظهور بيانات الدفع هناك.",
    agent_apply_sent: "أُرسل طلبك كوكيل إلى البوت — admin يوافق على كل وكيل فردياً قبل التفعيل، وسيتواصل معك في البوت.",
    ad_sent_note: "أُرسل إعلانك إلى البوت — يظهر الآن في /market.",
    profile_view_in_bot: "عرض حسابي الكامل في البوت",
    agents_view_in_bot: "عرض إحالاتي في البوت",
    qr_too_big: "الصورة أكبر من 15 MB — اختر صورة أصغر.",
    qr_chosen: "اختيرت صورة الرمز — ستُرسل في محادثة البوت بعد إنشاء الطلب.",
    company_topup_btn: "اشحن من الشركة",
    accept_amount_label: "المبلغ (¥)",
    accept_confirm_btn: "تأكيد — إرسال إلى البوت",
    order_action_proof: "أرسلت الإثبات",
    order_action_cancel: "إلغاء الطلب",
    order_action_dispute: "نزاع",
    order_action_confirm: "أكّد وصول اليوان",
    order_action_paid: "دفعت الدينار",
    order_action_sent: "أرسلت اليوان",
    ticker_cur: "دج/¥",
    alipay_svc_title: "فتح حساب Alipay — بتواصل مع admin",
    alipay_svc_text: "ما عندك حساب Alipay؟ admin يفتح لك حساباً — أرسل طلبك هنا وسيتواصل معك في محادثة البوت.",
    alipay_svc_btn: "اطلب فتح حساب Alipay",
    alipay_svc_name_label: "الاسم الكامل",
    alipay_svc_name_ph: "اكتب اسمك الكامل",
    alipay_svc_phone_label: "رقم الهاتف",
    alipay_svc_phone_ph: "مثال: 0550123456",
    alipay_svc_wechat_label: "WeChat (اختياري)",
    alipay_svc_wechat_ph: "معرّف WeChat إن وجد",
    alipay_svc_note_label: "ملاحظة (اختياري)",
    alipay_svc_note_ph: "مثال: أريد حساب Alipay باسمي لاستلام اليوان",
    alipay_svc_send: "أرسل الطلب إلى admin",
    alipay_svc_sent: "أُرسل طلبك إلى البوت — سيتواصل معك admin في المحادثة.",
    alipay_svc_error_name: "اكتب اسمك الكامل أولاً.",
    alipay_svc_error_phone: "اكتب رقم هاتف صحيح أولاً.",
    visa_svc_title: "فتح بطاقة فيزا — بتواصل مع admin",
    visa_svc_text: "ما عندك بطاقة فيزا؟ admin يفتح لك بطاقة — أرسل طلبك هنا وسيتواصل معك في محادثة البوت.",
    visa_svc_price: "السعر: 500 دج — يُدفع بعد قبول الطلب.",
    visa_svc_btn: "اطلب فتح بطاقة فيزا",
    visa_svc_name_label: "الاسم الكامل",
    visa_svc_name_ph: "اكتب اسمك الكامل",
    visa_svc_phone_label: "رقم الهاتف",
    visa_svc_phone_ph: "مثال: 0550123456",
    visa_svc_wechat_label: "WeChat (اختياري)",
    visa_svc_wechat_ph: "معرّف WeChat إن وجد",
    visa_svc_note_label: "ملاحظة (اختياري)",
    visa_svc_note_ph: "مثال: أريد بطاقة فيزا باسمي للدفع عبر الإنترنت",
    visa_svc_send: "أرسل الطلب إلى admin",
    visa_svc_sent: "أُرسل طلبك إلى البوت — سيتواصل معك admin في المحادثة.",
    visa_svc_error_name: "اكتب اسمك الكامل أولاً.",
    visa_svc_error_phone: "اكتب رقم هاتف صحيح أولاً."
  },
  en: {
    open_in_tg: "This button works inside Telegram — open the app from the @YuanSwapbot bot and try again. We opened the bot chat in a new tab:",
    refresh_btn: "Refresh",
    refresh_done: "Refreshed just now — prices are the fixed company tiers (40.80 / 40.50 / 40.30); live market prices are in the bot: /rates.",
    refresh_updated: "Last updated: ",
    lock_expired: "The price lock expired (30 minutes) — show the price again to lock a new price.",
    chip_switched_dzd: "DZD quick amounts work in DZD — we switched the pay currency to DZD.",
    conv_type_cny: "You receive — type in CNY",
    conv_type_pay: "You pay — type in DZD",
    conv_type_pay_usd: "You pay — type in USD",
    conv_receive_pay: "You pay",
    conv_receive_cny: "You receive",
    how_title: "How it works",
    how_step1: "1 — Type the amount",
    how_step2: "2 — Choose where the CNY reaches you",
    how_step3: "3 — Send the order, the admin accepts, you pay, the CNY arrives",
    home_register_cta: "Create your account — one minute",
    gate_check: "Already registered in the chat? Check your account in the bot",
    verify_card_title: "Verification — the «verified» badge",
    verify_card_hint: "Verification is optional, and it builds trust in the market and allows withdrawals. The real status shows in the bot only (/profile) — this app never shows a local status.",
    verify_step_front: "1 — Photo of the front of your ID",
    verify_step_back: "2 — Photo of the back of your ID",
    verify_step_selfie: "3 — Selfie holding your ID",
    verify_status_btn: "Show my status in the bot",
    verify_delete_btn: "Delete my verification data",
    verify_resubmit_note: "If your verification was rejected: wait 24 hours before retrying, max 3 attempts in 30 days. The rejection reason shows in the bot only.",
    wallet_verify_note: "Withdrawals need an approved verification — verify first, then request a withdrawal.",
    wallet_verify_btn: "Verify my account in the bot",
    market_verify_hint: "Verification builds the other party's trust in your trades — /verify in the bot.",
    market_view_btn: "Show the real market in the bot",
    my_alerts_btn: "My alerts",
    orders_sent_note: "This order was sent to the bot — its real number and status are in the chat (/orders).",
    orders_view_in_bot: "Show my orders in the bot",
    orders_legacy_note: "Old order from this device only — it was never sent to the bot. Re-order from the Top-up tab so it reaches the admin.",
    orders_sent: "Sent to the bot",
    topup_sent_note: "Your order was sent to the bot — its real number will reach you in the chat, and do not pay anything before the admin accepts and payment details appear there.",
    agent_apply_sent: "Your agent application was sent to the bot — the admin approves each agent individually before activation and will contact you in the bot.",
    ad_sent_note: "Your ad was sent to the bot — it now shows in /market.",
    profile_view_in_bot: "Show my full account in the bot",
    agents_view_in_bot: "Show my referrals in the bot",
    qr_too_big: "The photo is over 15 MB — pick a smaller one.",
    qr_chosen: "QR photo chosen — it will be sent in the bot chat after the order is created.",
    company_topup_btn: "Top up from the company",
    accept_amount_label: "Amount (¥)",
    accept_confirm_btn: "Confirm — send to the bot",
    order_action_proof: "I sent the proof",
    order_action_cancel: "Cancel order",
    order_action_dispute: "Dispute",
    order_action_confirm: "Confirm CNY received",
    order_action_paid: "I paid the DZD",
    order_action_sent: "I sent the CNY",
    ticker_cur: "DZD/¥",
    alipay_svc_title: "Open an Alipay account — contact the admin",
    alipay_svc_text: "No Alipay account yet? The admin opens one for you — send your request here and the admin will contact you in the bot chat.",
    alipay_svc_btn: "Request an Alipay account",
    alipay_svc_name_label: "Full name",
    alipay_svc_name_ph: "Type your full name",
    alipay_svc_phone_label: "Phone number",
    alipay_svc_phone_ph: "Example: 0550123456",
    alipay_svc_wechat_label: "WeChat (optional)",
    alipay_svc_wechat_ph: "Your WeChat ID if you have one",
    alipay_svc_note_label: "Note (optional)",
    alipay_svc_note_ph: "Example: I want an Alipay account in my name to receive CNY",
    alipay_svc_send: "Send the request to the admin",
    alipay_svc_sent: "Your request was sent to the bot — the admin will contact you in the chat.",
    alipay_svc_error_name: "Type your full name first.",
    alipay_svc_error_phone: "Type a valid phone number first.",
    visa_svc_title: "Open a Visa card — contact the admin",
    visa_svc_text: "No Visa card yet? The admin opens one for you — send your request here and the admin will contact you in the bot chat.",
    visa_svc_price: "Price: 500 DZD — paid after the request is accepted.",
    visa_svc_btn: "Request a Visa card",
    visa_svc_name_label: "Full name",
    visa_svc_name_ph: "Type your full name",
    visa_svc_phone_label: "Phone number",
    visa_svc_phone_ph: "Example: 0550123456",
    visa_svc_wechat_label: "WeChat (optional)",
    visa_svc_wechat_ph: "Your WeChat ID if you have one",
    visa_svc_note_label: "Note (optional)",
    visa_svc_note_ph: "Example: I want a Visa card in my name for online payments",
    visa_svc_send: "Send the request to the admin",
    visa_svc_sent: "Your request was sent to the bot — the admin will contact you in the chat.",
    visa_svc_error_name: "Type your full name first.",
    visa_svc_error_phone: "Type a valid phone number first."
  },
  fr: {
    open_in_tg: "Ce bouton fonctionne dans Telegram — ouvre l'application depuis le bot @YuanSwapbot et recommence. On a ouvert la conversation du bot dans un nouvel onglet :",
    refresh_btn: "Actualiser",
    refresh_done: "Actualisé à l'instant — les prix sont les tarifs fixes de la société (40.80 / 40.50 / 40.30) ; les prix du marché en direct sont dans le bot : /rates.",
    refresh_updated: "Dernière mise à jour : ",
    lock_expired: "Le verrouillage du prix a expiré (30 minutes) — affiche de nouveau le prix pour verrouiller un nouveau prix.",
    chip_switched_dzd: "Les montants rapides en DZD fonctionnent en DZD — on a changé la devise de paiement en DZD.",
    conv_type_cny: "Tu reçois — écris en CNY",
    conv_type_pay: "Tu paies — écris en DZD",
    conv_type_pay_usd: "Tu paies — écris en USD",
    conv_receive_pay: "Tu paies",
    conv_receive_cny: "Tu reçois",
    how_title: "Comment ça marche",
    how_step1: "1 — Écris le montant",
    how_step2: "2 — Choisis où les CNY te parviennent",
    how_step3: "3 — Envoie la commande, l'admin accepte, tu paies, les CNY arrivent",
    home_register_cta: "Crée ton compte — une minute",
    gate_check: "Déjà inscrit dans la conversation ? Vérifie ton compte dans le bot",
    verify_card_title: "Vérification — le badge « vérifié »",
    verify_card_hint: "La vérification est facultative, elle renforce la confiance sur le marché et permet les retraits. Le vrai statut s'affiche uniquement dans le bot (/profile) — cette application n'affiche jamais de statut local.",
    verify_step_front: "1 — Photo du recto de ta pièce d'identité",
    verify_step_back: "2 — Photo du verso de ta pièce d'identité",
    verify_step_selfie: "3 — Selfie en tenant ta pièce d'identité",
    verify_status_btn: "Voir mon statut dans le bot",
    verify_delete_btn: "Supprimer mes données de vérification",
    verify_resubmit_note: "Si ta vérification a été refusée : attends 24 heures avant de réessayer, 3 tentatives maximum en 30 jours. La raison du refus s'affiche uniquement dans le bot.",
    wallet_verify_note: "Les retraits exigent une vérification approuvée — vérifie d'abord, puis demande un retrait.",
    wallet_verify_btn: "Vérifier mon compte dans le bot",
    market_verify_hint: "La vérification renforce la confiance de l'autre partie dans tes échanges — /verify dans le bot.",
    market_view_btn: "Voir le vrai marché dans le bot",
    my_alerts_btn: "Mes alertes",
    orders_sent_note: "Cette commande a été envoyée au bot — son vrai numéro et son statut sont dans la conversation (/orders).",
    orders_view_in_bot: "Voir mes commandes dans le bot",
    orders_legacy_note: "Ancienne commande de cet appareil seulement — elle n'a jamais été envoyée au bot. Commande de nouveau depuis l'onglet Recharger pour qu'elle parvienne à l'admin.",
    orders_sent: "Envoyée au bot",
    topup_sent_note: "Ta commande a été envoyée au bot — son vrai numéro te parviendra dans la conversation, et ne paie rien avant l'acceptation de l'admin et l'apparition des coordonnées de paiement là-bas.",
    agent_apply_sent: "Ta demande d'agent a été envoyée au bot — l'admin approuve chaque agent individuellement avant activation et te contactera dans le bot.",
    ad_sent_note: "Ton annonce a été envoyée au bot — elle apparaît maintenant dans /market.",
    profile_view_in_bot: "Voir mon compte complet dans le bot",
    agents_view_in_bot: "Voir mes parrainages dans le bot",
    qr_too_big: "La photo dépasse 15 Mo — choisis-en une plus petite.",
    qr_chosen: "Photo QR choisie — elle sera envoyée dans la conversation du bot après la création de la commande.",
    company_topup_btn: "Recharger depuis la société",
    accept_amount_label: "Montant (¥)",
    accept_confirm_btn: "Confirmer — envoyer au bot",
    order_action_proof: "J'ai envoyé la preuve",
    order_action_cancel: "Annuler la commande",
    order_action_dispute: "Litige",
    order_action_confirm: "Confirmer la réception des CNY",
    order_action_paid: "J'ai payé les DZD",
    order_action_sent: "J'ai envoyé les CNY",
    ticker_cur: "DZD/¥",
    alipay_svc_title: "Ouvrir un compte Alipay — contactez l'admin",
    alipay_svc_text: "Pas encore de compte Alipay ? L'admin en ouvre un pour vous — envoyez votre demande ici et l'admin vous contactera dans la conversation du bot.",
    alipay_svc_btn: "Demander un compte Alipay",
    alipay_svc_name_label: "Nom complet",
    alipay_svc_name_ph: "Écrivez votre nom complet",
    alipay_svc_phone_label: "Numéro de téléphone",
    alipay_svc_phone_ph: "Exemple : 0550123456",
    alipay_svc_wechat_label: "WeChat (facultatif)",
    alipay_svc_wechat_ph: "Votre identifiant WeChat si vous en avez un",
    alipay_svc_note_label: "Note (facultative)",
    alipay_svc_note_ph: "Exemple : je veux un compte Alipay à mon nom pour recevoir des yuans",
    alipay_svc_send: "Envoyer la demande à l'admin",
    alipay_svc_sent: "Votre demande a été envoyée au bot — l'admin vous contactera dans la conversation.",
    alipay_svc_error_name: "Écrivez d'abord votre nom complet.",
    alipay_svc_error_phone: "Écrivez d'abord un numéro de téléphone valide.",
    visa_svc_title: "Ouvrir une carte Visa — contactez l'admin",
    visa_svc_text: "Pas encore de carte Visa ? L'admin en ouvre une pour vous — envoyez votre demande ici et l'admin vous contactera dans la conversation du bot.",
    visa_svc_price: "Prix : 500 DZD — payé après l'acceptation de la demande.",
    visa_svc_btn: "Demander une carte Visa",
    visa_svc_name_label: "Nom complet",
    visa_svc_name_ph: "Écrivez votre nom complet",
    visa_svc_phone_label: "Numéro de téléphone",
    visa_svc_phone_ph: "Exemple : 0550123456",
    visa_svc_wechat_label: "WeChat (facultatif)",
    visa_svc_wechat_ph: "Votre identifiant WeChat si vous en avez un",
    visa_svc_note_label: "Note (facultative)",
    visa_svc_note_ph: "Exemple : je veux une carte Visa à mon nom pour les paiements en ligne",
    visa_svc_send: "Envoyer la demande à l'admin",
    visa_svc_sent: "Votre demande a été envoyée au bot — l'admin vous contactera dans la conversation.",
    visa_svc_error_name: "Écrivez d'abord votre nom complet.",
    visa_svc_error_phone: "Écrivez d'abord un numéro de téléphone valide."
  }
};

var PROFILE_STRINGS = {
  ar: {
    nav_profile: "حسابي",
    profile_title: "حسابي",
    profile_lang: "اللغة",
    profile_verify_btn: "وثّق حسابي في البوت",
    profile_verify_open: "افتح البوت من تيليغرام وأرسل /verify للتوثيق.",
    profile_referral_title: "كود الإحالة",
    profile_referral_hint: "كل صديق ينضم عبر رابطك = ¥1 في رصيد يوان محفظتك (بقيمة 40.50 دج) — بلا حد.",
    profile_copy: "نسخ رابط الإحالة",
    profile_share: "شارك رابط الدعوة",
    profile_stats_title: "حسابي بالأرقام",
    profile_stat_credits: "طلبات ¥1 مجانية",
    profile_stat_invited: "مدعوون",
    profile_stat_orders: "طلبات مكتملة",
    profile_stat_free_orders: "طلبات مجانية مستعملة",
    profile_stat_p2p: "صفقات P2P مكتملة",
    profile_local_note: "الأرقام من هذا الجهاز — حسابك الكامل (بما فيه التوثيق) في البوت: /profile",
    profile_name_unknown: "مستخدم YuanSwap",
    profile_open_tg_hint: "افتح التطبيق من داخل تيليغرام لعرض اسمك وكودك.",
    profile_register_title: "أنشئ حساب YuanSwap",
    profile_register_text: "حساب واحد يحفظ طلباتك ورصيدك وإحالاتك — بالبريد أو الهاتف، ثم توثيق اختياري لثقة أكبر وحدود أعلى.",
    profile_register_btn: "سجّل الآن — بالبريد أو الهاتف"
  },
  en: {
    nav_profile: "Profile",
    profile_title: "My profile",
    profile_lang: "Language",
    profile_verify_btn: "Verify my account in the bot",
    profile_verify_open: "Open the bot from Telegram and send /verify to verify.",
    profile_referral_title: "Referral code",
    profile_referral_hint: "Every friend who joins through your link = ¥1 in your CNY wallet balance (worth 40.50 DZD) — no limit.",
    profile_copy: "Copy referral link",
    profile_share: "Share invite link",
    profile_stats_title: "My account in numbers",
    profile_stat_credits: "Free ¥1 orders",
    profile_stat_invited: "Invited",
    profile_stat_orders: "Completed orders",
    profile_stat_free_orders: "Free orders used",
    profile_stat_p2p: "Completed P2P trades",
    profile_local_note: "Numbers from this device — your full account (verification included) is in the bot: /profile",
    profile_name_unknown: "YuanSwap user",
    profile_open_tg_hint: "Open the app from inside Telegram to see your name and code.",
    profile_register_title: "Create your YuanSwap account",
    profile_register_text: "One account keeps your orders, balance and referrals — by email or phone, then optional verification for more trust and higher limits.",
    profile_register_btn: "Register now — by email or phone"
  },
  fr: {
    nav_profile: "Profil",
    profile_title: "Mon profil",
    profile_lang: "Langue",
    profile_verify_btn: "Vérifier mon compte dans le bot",
    profile_verify_open: "Ouvre le bot depuis Telegram et envoie /verify pour vérifier.",
    profile_referral_title: "Code de parrainage",
    profile_referral_hint: "Chaque ami qui rejoint via votre lien = ¥1 dans votre solde CNY (valeur 40.50 DZD) — sans limite.",
    profile_copy: "Copier le lien de parrainage",
    profile_share: "Partager le lien d'invitation",
    profile_stats_title: "Mon compte en chiffres",
    profile_stat_credits: "Commandes ¥1 gratuites",
    profile_stat_invited: "Invités",
    profile_stat_orders: "Commandes terminées",
    profile_stat_free_orders: "Commandes gratuites utilisées",
    profile_stat_p2p: "Échanges P2P terminés",
    profile_local_note: "Chiffres de cet appareil — ton compte complet (vérification incluse) est dans le bot : /profile",
    profile_name_unknown: "Utilisateur YuanSwap",
    profile_open_tg_hint: "Ouvre l'application depuis Telegram pour voir ton nom et ton code.",
    profile_register_title: "Crée ton compte YuanSwap",
    profile_register_text: "Un seul compte pour tes commandes, ton solde et tes parrainages — par e-mail ou téléphone, puis vérification facultative pour plus de confiance et des limites plus élevées.",
    profile_register_btn: "S'inscrire — par e-mail ou téléphone"
  }
};

var REG_STRINGS = {
  ar: {
    reg_title: "إنشاء حساب",
    reg_sub: "حساب واحد في دقيقة — بريد أو هاتف، رمز تحقق، كلمة سر.",
    reg_method_email: "بالبريد الإلكتروني",
    reg_method_phone: "برقم الهاتف",
    reg_contact_label: "البريد الإلكتروني أو رقم الهاتف",
    reg_referral_label: "كود الإحالة (اختياري)",
    reg_name_notice: "نعرض اسم تيليغرام الخاص بك في ملفك — ويمكنك حذفه في أي وقت من /profile.",
    reg_handoff_note: "الرمز وكلمة السر والشروط تتم في محادثة البوت — التطبيق لا يملك خادماً يتحقق من كلمة السر.",
    reg_send_btn: "أرسل لي الرمز في تيليغرام",
    reg_error_email: "❌ البريد غير صحيح — اكتب بريداً مثل name@example.com.",
    reg_error_phone: "❌ الرقم غير صحيح — اكتبه بصيغة دولية: + ثم رمز البلد ثم الرقم (مثال: +213555123456).",
    reg_error_referral: "❌ كود الإحالة غير صحيح — يبدأ بـ YS ويليه أحرف وأرقام.",
    reg_open_tg: "افتح التطبيق من داخل تيليغرام لإنشاء حسابك.",
    reg_sent_title: "أكمل في المحادثة — تحقّق من رسائل البوت",
    reg_sent_text: "إن قُبلت بياناتك، فوصل رمز التحقق إلى محادثة تيليغرام — اكتبه هناك، ثم اختر كلمة سر، ثم وافق على الشروط، وبعدها حسابك جاهز.",
    reg_open_bot: "افتح محادثة البوت",
    reg_sent_note: "الرمز يثبت حساب تيليغرام فقط — بريدك/هاتفك يبقى «مُدَّعى، غير موثَّق» حتى يصلك رمز بالبريد/الرسائل.",
    reg_done_title: "حسابك جاهز — أهلاً بك!",
    reg_done_text: "يمكنك الآن الشحن والبيع والشراء في السوق. التوثيق (/verify) اختياري — شارة «موثّق» وثقة أكبر.",
    reg_done_verify: "وثّق حسابي في البوت",
    reg_done_home: "عودة إلى الرئيسية",
    reg_welcome_text: "أهلاً بك — شحن يوان إلى الصين من الجزائر، وسوق P2P بضمان. أنشئ حسابك في دقيقة (بريد أو هاتف + رمز تحقق + كلمة سر)، أو تصفح أولاً.",
    reg_welcome_create: "إنشاء حساب",
    reg_welcome_browse: "تصفح أولاً",
    reg_cta_title: "أنشئ حسابك",
    reg_cta_text: "الشحن والطلبات والسوق تحتاج حساباً مسجلاً — دقيقة واحدة.",
    reg_cta_btn: "إنشاء حساب",
    reg_gate_text: "الشحن يحتاج حساب YuanSwap — أنشئ حسابك في دقيقة. إن سجّلت من قبل في محادثة البوت مباشرة، فحسابك موجود — تحقّق منه في البوت: /profile.",
    reg_gate_text_create: "نشر الإعلانات يحتاج حساب YuanSwap — أنشئ حسابك في دقيقة. إن سجّلت من قبل في محادثة البوت مباشرة، فحسابك موجود — تحقّق منه في البوت: /profile."
  },
  en: {
    reg_title: "Create account",
    reg_sub: "One account in a minute — email or phone, verification code, password.",
    reg_method_email: "With email",
    reg_method_phone: "With phone number",
    reg_contact_label: "Email address or phone number",
    reg_referral_label: "Referral code (optional)",
    reg_name_notice: "We show your Telegram display name on your profile — you can delete it any time from /profile.",
    reg_handoff_note: "The code, password and Terms happen in the bot chat — the app has no server to check a password against.",
    reg_send_btn: "Send me the code in Telegram",
    reg_error_email: "❌ That email does not look right — type an email like name@example.com.",
    reg_error_phone: "❌ That number does not look right — type it in international format: + then country code then number (e.g. +213555123456).",
    reg_error_referral: "❌ That referral code does not look right — it starts with YS followed by letters and digits.",
    reg_open_tg: "Open the app from inside Telegram to create your account.",
    reg_sent_title: "Finish in the chat — check the bot's messages",
    reg_sent_text: "If your details were accepted, the verification code reached your Telegram chat. Type it there, then choose a password, then agree to the Terms — and your account opens.",
    reg_open_bot: "Open the bot chat",
    reg_sent_note: "The code proves the Telegram account only — your email/phone stays «claimed, unverified» until a code reaches it by email/SMS.",
    reg_done_title: "Your account is ready — welcome!",
    reg_done_text: "You can now top up, buy and sell in the market. Verification (/verify) is optional — a «verified» badge and more trust.",
    reg_done_verify: "Verify my account in the bot",
    reg_done_home: "Back to Home",
    reg_welcome_text: "Welcome — CNY top-ups to China from Algeria, and a P2P market with escrow. Create your account in a minute (email or phone + verification code + password), or browse first.",
    reg_welcome_create: "Create account",
    reg_welcome_browse: "Browse first",
    reg_cta_title: "Create your account",
    reg_cta_text: "Top-ups, orders and the market need a registered account — one minute.",
    reg_cta_btn: "Create account",
    reg_gate_text: "Top-ups need a YuanSwap account — create yours in a minute. If you already registered in the bot chat directly, your account exists — check it in the bot: /profile.",
    reg_gate_text_create: "Posting ads needs a YuanSwap account — create yours in a minute. If you already registered in the bot chat directly, your account exists — check it in the bot: /profile."
  },
  fr: {
    reg_title: "Créer un compte",
    reg_sub: "Un compte en une minute — e-mail ou téléphone, code de vérification, mot de passe.",
    reg_method_email: "Par e-mail",
    reg_method_phone: "Par numéro de téléphone",
    reg_contact_label: "Adresse e-mail ou numéro de téléphone",
    reg_referral_label: "Code de parrainage (facultatif)",
    reg_name_notice: "Nous affichons ton nom Telegram sur ton profil — tu peux le supprimer à tout moment depuis /profile.",
    reg_handoff_note: "Le code, le mot de passe et les conditions se font dans la conversation du bot — l'application n'a pas de serveur pour vérifier un mot de passe.",
    reg_send_btn: "Envoie-moi le code sur Telegram",
    reg_error_email: "❌ Cet e-mail ne semble pas valide — écris un e-mail comme name@example.com.",
    reg_error_phone: "❌ Ce numéro ne semble pas valide — écris-le au format international : + puis l'indicatif du pays puis le numéro (ex. : +213555123456).",
    reg_error_referral: "❌ Ce code de parrainage ne semble pas valide — il commence par YS suivi de lettres et de chiffres.",
    reg_open_tg: "Ouvre l'application depuis Telegram pour créer ton compte.",
    reg_sent_title: "Termine dans la conversation — vérifie les messages du bot",
    reg_sent_text: "Si tes informations ont été acceptées, le code de vérification est arrivé dans ta conversation Telegram. Écris-le là-bas, puis choisis un mot de passe, puis accepte les conditions — et ton compte s'ouvrira.",
    reg_open_bot: "Ouvrir la conversation du bot",
    reg_sent_note: "Le code prouve uniquement le compte Telegram — ton e-mail/téléphone reste « déclaré, non vérifié » jusqu'à ce qu'un code lui parvienne par e-mail/SMS.",
    reg_done_title: "Ton compte est prêt — bienvenue !",
    reg_done_text: "Tu peux maintenant recharger, acheter et vendre sur le marché. La vérification (/verify) est facultative — un badge « vérifié » et plus de confiance.",
    reg_done_verify: "Vérifier mon compte dans le bot",
    reg_done_home: "Retour à l'accueil",
    reg_welcome_text: "Bienvenue — des recharges en CNY vers la Chine depuis l'Algérie, et un marché P2P avec garantie. Crée ton compte en une minute (e-mail ou téléphone + code de vérification + mot de passe), ou navigue d'abord.",
    reg_welcome_create: "Créer un compte",
    reg_welcome_browse: "Naviguer d'abord",
    reg_cta_title: "Crée ton compte",
    reg_cta_text: "Les recharges, les commandes et le marché nécessitent un compte enregistré — une minute.",
    reg_cta_btn: "Créer un compte",
    reg_gate_text: "Les recharges nécessitent un compte YuanSwap — crée le tien en une minute. Si tu t'es déjà inscrit dans la conversation du bot, ton compte existe — vérifie-le dans le bot : /profile.",
    reg_gate_text_create: "Publier des annonces nécessite un compte YuanSwap — crée le tien en une minute. Si tu t'es déjà inscrit dans la conversation du bot, ton compte existe — vérifie-le dans le bot : /profile."
  }
};

  /* v9 login strings (new in this rebuild — Telegram direct linking,
     launch-path hint, sendData watchdog notice, waiting-room wording,
     Google disabled row, already-have-an-account). */
  var V9_STRINGS = {
    ar: {
      reg_link_title: "ربط حساب تيليغرام — نقرة واحدة",
      reg_link_sub: "لا كلمة سر ولا رمز — حساب تيليغرام هذا هو دخولك.",
      reg_link_btn: "اربط حساب تيليغرام — أوافق على الشروط",
      reg_link_linking: "جارٍ الربط… — ستعود إلى المحادثة، وسيصلك التأكيد هناك.",
      reg_link_open_tg: "افتح التطبيق من داخل تيليغرام لربط حسابك.",
      reg_terms_summary: "الشروط باختصار: +18 فقط، حساب واحد لكل شخص، التوثيق اختياري دائماً، ممنوع الاحتيال وأي استعمال غير قانوني، الأسعار مثبّتة 30 دقيقة، ولا تدفع إلا بعد قبول admin للطلب. الشروط الكاملة في المحادثة.",
      reg_launch_hint: "تلميح: افتح التطبيق من زر «فتح YuanSwap» في محادثة البوت لأفضل اتصال.",
      reg_email_title: "بالبريد أو الهاتف",
      reg_stage1: "1 · البريد/الهاتف (هنا)",
      reg_stage2: "2 · الرمز + كلمة السر (في المحادثة)",
      reg_stage3: "3 · جاهز",
      reg_wait_check: "إن قُبلت بياناتك، فالرمز في المحادثة — تحقّق من رسائل البوت.",
      reg_resend_btn: "أرسل رمزاً جديداً",
      reg_google_title: "المتابعة عبر Google",
      reg_google_soon: "تسجيل الدخول عبر Google — قريباً. يحتاج خادم تسجيل دخول آمن، والتطبيق الحالي بلا خادم. استعمل تيليغرام أو البريد الآن.",
      reg_already_have_title: "لديك حساب بالفعل؟",
      reg_already_have_btn: "تحقّق من حسابي في البوت",
      reg_already_have_note: "التحقق اختياري — /verify يمنحك شارة «موثّق» وثقة أكبر.",
      reg_done_status_note: "حالة التوثيق تظهر في البوت فقط: /profile",
      senddata_stalled: "إن لم يصلك رد في المحادثة، فالرسالة لم تصل إلى البوت — افتح التطبيق من زر «فتح YuanSwap» في محادثة البوت وحاول مجدداً.",
      ad_error_price: "❌ السعر خارج النطاق — بين 30 و50 دج لكل ¥1.",
      ad_error_amount: "❌ الكمية غير صحيحة — اكتب كمية أكبر من صفر.",
      ad_error_min: "❌ الحد الأدنى غير صحيح — يجب أن يكون أكبر من صفر وأقل من الكمية أو مساوياً لها.",
      ad_error_max: "❌ الحد الأقصى غير صحيح — يجب أن يكون بين الحد الأدنى و¥5,000.",
      ad_error_price_usdt: "❌ السعر خارج النطاق — بين 100 و1,000 دج لكل USDT.",
      ad_error_max_usdt: "❌ الحد الأقصى غير صحيح — يجب أن يكون بين الحد الأدنى والكمية.",
      bad_amount: "❌ اكتب مبلغاً أكبر من صفر.",
      company_ad_label: "إعلان الشركة",
      copy_ok: "تم النسخ — شاركه أين شئت.",
      copy_fail: "تعذّر النسخ — انسخ الرابط يدوياً.",
      share_ok: "تمت المشاركة.",
      price_rate: "السعر",
      price_amount: "المبلغ",
      price_pay: "تدفع",
      price_fee: "الرسوم",
      price_margin: "الهامش",
      price_rail: "قناة الاستلام",
      receipt_title: "إيصال الطلب",
      topup_error_amount: "❌ اكتب مبلغاً أكبر من صفر.",
      topup_error_max: "❌ الحد الأقصى ¥5,000 للطلب الواحد.",
      topup_error_daily: "❌ الحد اليومي 205,000 دج.",
      topup_error_rail: "❌ أكمل بيانات قناة الاستلام (الحساب + الاسم).",
    },
    en: {
      reg_link_title: "Link your Telegram account — one tap",
      reg_link_sub: "No password, no code — this Telegram account is your login.",
      reg_link_btn: "Link my Telegram account — I agree to the Terms",
      reg_link_linking: "Linking… — you will return to the chat, and the confirmation will reach you there.",
      reg_link_open_tg: "Open the app from inside Telegram to link your account.",
      reg_terms_summary: "Terms in short: 18+ only, one account per person, verification always optional, no fraud or illegal use, prices locked 30 minutes, and never pay before admin accepts your order. Full Terms in the chat.",
      reg_launch_hint: "Tip: open the app from the «Open YuanSwap» button in the bot chat for the most reliable connection.",
      reg_email_title: "By email or phone",
      reg_stage1: "1 · Contact (here)",
      reg_stage2: "2 · Code + password (in the chat)",
      reg_stage3: "3 · Done",
      reg_wait_check: "If your details were accepted, your code is in the chat — check the bot's messages.",
      reg_resend_btn: "Send a new code",
      reg_google_title: "Continue with Google",
      reg_google_soon: "Continue with Google — coming soon. It needs a secure sign-in server, and this app has no server yet. Use Telegram or email for now.",
      reg_already_have_title: "Already have an account?",
      reg_already_have_btn: "Check my account in the bot",
      reg_already_have_note: "Verification is optional — /verify gives you a «verified» badge and more trust.",
      reg_done_status_note: "Your verification status shows in the bot only: /profile",
      senddata_stalled: "If no reply arrives in the chat, the message didn't reach the bot — open the app from the «Open YuanSwap» button in the bot chat and try again.",
      ad_error_price: "Price out of range — between 30 and 50 DZD per ¥1.",
      ad_error_amount: "Invalid amount — enter an amount greater than zero.",
      ad_error_min: "Invalid minimum — it must be greater than zero and no more than the amount.",
      ad_error_max: "Invalid maximum — it must be between the minimum and ¥5,000.",
      ad_error_price_usdt: "Price out of range — between 100 and 1,000 DZD per USDT.",
      ad_error_max_usdt: "Invalid maximum — it must be between the minimum and the amount.",
      bad_amount: "Enter an amount greater than zero.",
      company_ad_label: "Company ad",
      copy_ok: "Copied — share it anywhere.",
      copy_fail: "Copy failed — copy the link manually.",
      share_ok: "Shared.",
      price_rate: "Rate",
      price_amount: "Amount",
      price_pay: "You pay",
      price_fee: "Fee",
      price_margin: "Margin",
      price_rail: "Payout rail",
      receipt_title: "Order receipt",
      topup_error_amount: "Enter an amount greater than zero.",
      topup_error_max: "Maximum ¥5,000 per order.",
      topup_error_daily: "Daily limit 205,000 DZD.",
      topup_error_rail: "Complete the payout rail details (account + name).",
    },
    fr: {
      reg_link_title: "Lie ton compte Telegram — en un tap",
      reg_link_sub: "Pas de mot de passe, pas de code : ce compte Telegram est ta connexion.",
      reg_link_btn: "Lier mon compte Telegram — j'accepte les conditions",
      reg_link_linking: "Liaison… — tu reviendras dans la conversation, et la confirmation y arrivera.",
      reg_link_open_tg: "Ouvre l'appli depuis Telegram pour lier ton compte.",
      reg_terms_summary: "Conditions en bref : 18 ans et plus, un compte par personne, vérification toujours facultative, ni fraude ni usage illégal, prix bloqués 30 minutes, et ne paie jamais avant que l'admin accepte ta commande. Conditions complètes dans la conversation.",
      reg_launch_hint: "Astuce : ouvre l'appli depuis le bouton « Ouvrir YuanSwap » dans la conversation du bot pour la connexion la plus fiable.",
      reg_email_title: "Par e-mail ou téléphone",
      reg_stage1: "1 · Contact (ici)",
      reg_stage2: "2 · Code + mot de passe (dans la conversation)",
      reg_stage3: "3 · Prêt",
      reg_wait_check: "Si tes informations ont été acceptées, ton code est dans la conversation — vérifie les messages du bot.",
      reg_resend_btn: "Envoyer un nouveau code",
      reg_google_title: "Continuer avec Google",
      reg_google_soon: "Continuer avec Google — bientôt. Cela nécessite un serveur de connexion sécurisé, et cette application n'en a pas encore. Utilisez Telegram ou l'e-mail pour l'instant.",
      reg_already_have_title: "Tu as déjà un compte ?",
      reg_already_have_btn: "Vérifier mon compte dans le bot",
      reg_already_have_note: "La vérification est facultative — /verify te donne un badge « vérifié » et plus de confiance.",
      reg_done_status_note: "Ton statut de vérification s'affiche uniquement dans le bot : /profile",
      senddata_stalled: "Si aucune réponse n'arrive dans la conversation, le message n'a pas atteint le bot — ouvre l'appli depuis le bouton « Ouvrir YuanSwap » dans la conversation du bot et recommence.",
      ad_error_price: "Prix hors limites — entre 30 et 50 DZD par ¥1.",
      ad_error_amount: "Quantité invalide — entre une quantité supérieure à zéro.",
      ad_error_min: "Minimum invalide — il doit être supérieur à zéro et ne pas dépasser la quantité.",
      ad_error_max: "Maximum invalide — il doit être entre le minimum et ¥5,000.",
      ad_error_price_usdt: "Prix hors limites — entre 100 et 1 000 DZD par USDT.",
      ad_error_max_usdt: "Maximum invalide — il doit être entre le minimum et le montant.",
      bad_amount: "Entre un montant supérieur à zéro.",
      company_ad_label: "Annonce de l'entreprise",
      copy_ok: "Copié — partage-le où tu veux.",
      copy_fail: "Copie impossible — copie le lien manuellement.",
      share_ok: "Partagé.",
      price_rate: "Taux",
      price_amount: "Montant",
      price_pay: "Tu paies",
      price_fee: "Frais",
      price_margin: "Marge",
      price_rail: "Canal de réception",
      receipt_title: "Reçu de commande",
      topup_error_amount: "Entre un montant supérieur à zéro.",
      topup_error_max: "Maximum ¥5,000 par commande.",
      topup_error_daily: "Limite quotidienne : 205 000 DZD.",
      topup_error_rail: "Complète les détails du canal de réception (compte + nom).",
    }
  };

  /* One merged lookup: extracted dicts + the new v9 keys. */
  var I18N = {};
  [STRINGS, V8_STRINGS, PROFILE_STRINGS, REG_STRINGS, V9_STRINGS].forEach(function (dict) {
    ["ar", "en", "fr"].forEach(function (lg) {
      if (!dict[lg]) return;
      Object.keys(dict[lg]).forEach(function (k) { I18N[k] = I18N[k] || {}; I18N[k][lg] = dict[lg][k]; });
    });
  });
  function t(key) {
    var e = I18N[key];
    if (!e) return key;
    return e[lang] || e.ar || e.en || key;
  }
  function applyLang() {
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var k = el.getAttribute("data-i18n");
      if (I18N[k]) el.textContent = t(k);
    });
    /* v8.1: localised input placeholders follow the language too. */
    document.querySelectorAll("[data-i18n-ph]").forEach(function (el) {
      var k = el.getAttribute("data-i18n-ph");
      if (I18N[k]) el.setAttribute("placeholder", t(k));
    });
    document.documentElement.lang = lang === "ar" ? "ar" : lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    var ll = $("langLabel"); if (ll) ll.textContent = lang === "ar" ? "EN" : (lang === "en" ? "FR" : "AR");
    var pl = $("pfLang"); if (pl) pl.textContent = lang === "ar" ? "العربية" : (lang === "en" ? "English" : "Français");
    /* v8.1.1: re-render every currency label that is not a data-i18n
       node (converter chips, quick amounts, tab title) — these were
       stuck in Arabic after a language switch because applyLang never
       re-ran placeInput(). */
    document.title = t("app_title");
    placeInput();
    renderQuickChips();
    renderPromo(); renderReferrals(); renderMarket(); renderCreateLabels(); renderOrders(); renderProfile(); refreshApp();
    /* v8.1: the price card is rendered once by previewTopup — re-render
       it here from lastTopup so its labels follow the new language
       without resetting the 30-minute lock. */
    renderPriceCardFromLast();
    /* v8.1: one-shot feedback lines (errors / handoff results) are
       written once, in the language of the moment — they are NOT
       re-rendered by applyLang. Clear them on a language switch so no
       stale-language text stays visible; the user re-runs the action
       and gets the message in the new language. */
    ["regError", "topupError", "adResult", "walletHandoffResult",
     "ordersViewResult", "pfVerifyResult", "alipaySvcResult", "visaSvcResult",
     "shareDailyResult"].forEach(function (id) {
      var el = $(id);
      if (el) el.textContent = "";
    });
  }
  function setLang(l) {
    lang = l;
    try { if (window.localStorage) window.localStorage.setItem("yuanswap_lang", l); } catch (e) {}
    applyLang();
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
  function completedCount() {
    return getOrders().filter(function (o) { return o.status === "completed"; }).length;
  }
  /* Local records are "local-..." — they can never be mistaken for a
     real bot order (YS-....). The real id arrives in the bot chat. */
  function nextOrderId() { return "local-" + Date.now(); }
  /* Promo model: each referral earns ¥1 in the referrer's CNY WALLET
     balance. The Mini App NEVER computes credits or balances locally
     (localStorage is forgeable). The bot's wallet ledger is the single
     source of truth; the Mini App only shows static promo text and hands
     wallet actions to the bot. */
  function localReferralCount() { return loadStore().referrals || 0; }

  /* ---------- navigation ---------- */
  var NAV_ORDER = ["home", "wallet", "topup", "market", "order", "profile"];
  var currentTab = "home";
  function updateNavPill() {
    var pill = $("navPill");
    var nav = $("bottomNav");
    if (!pill || !nav) return;
    var btn = nav.querySelector('[data-tab="' + currentTab + '"]');
    if (!btn) { pill.style.opacity = "0"; return; }
    pill.style.opacity = "1";
    pill.style.left = (btn.offsetLeft + btn.offsetWidth / 2 - 30) + "px";
    pill.style.width = "60px";
    pill.classList.remove("navPop"); void pill.offsetWidth; pill.classList.add("navPop");
  }
  function showTab(name) {
    var fromIdx = NAV_ORDER.indexOf(currentTab);
    var toIdx = NAV_ORDER.indexOf(name);
    var dir = (fromIdx >= 0 && toIdx >= 0 && toIdx > fromIdx) ? "enter-fwd" : "enter-back";
    document.querySelectorAll(".tab").forEach(function (s) { s.classList.remove("active", "enter-fwd", "enter-back"); });
    var el = $("tab-" + name);
    if (el) { el.classList.add("active", dir); }
    document.querySelectorAll("#bottomNav [data-tab]").forEach(function (b) {
      b.classList.toggle("active", b.getAttribute("data-tab") === name);
    });
    currentTab = name;
    closeMore();
    if (name === "market") renderMarket();
    if (name === "create") renderCreateLabels();
    if (name === "order") renderOrders();
    if (name === "profile") renderProfile();
    if (name === "wallet") renderWallet();
    if (name === "register") renderRegisterTab();
    updateNavPill();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function closeMore() {
    var sh = $("moreSheet"), sc = $("moreScrim");
    if (sh) sh.classList.remove("open");
    if (sc) sc.classList.remove("open");
  }
  function openMore() {
    var sh = $("moreSheet"), sc = $("moreScrim");
    if (sh) sh.classList.add("open");
    if (sc) sc.classList.add("open");
  }
  document.querySelectorAll("[data-goto]").forEach(function (el) {
    el.addEventListener("click", function () { showTab(el.getAttribute("data-goto")); });
  });
  document.querySelectorAll("#bottomNav [data-tab]").forEach(function (b) {
    b.addEventListener("click", function () { showTab(b.getAttribute("data-tab")); });
  });
  var moreBtn = $("moreBtn");
  if (moreBtn) moreBtn.addEventListener("click", openMore);
  var moreClose = $("moreClose");
  if (moreClose) moreClose.addEventListener("click", closeMore);
  var moreScrim = $("moreScrim");
  if (moreScrim) moreScrim.addEventListener("click", closeMore);
  document.querySelectorAll("#moreSheet [data-tab]").forEach(function (b) {
    b.addEventListener("click", function () { showTab(b.getAttribute("data-tab")); });
  });
  document.querySelectorAll("#moreSheet [data-scroll]").forEach(function (b) {
    b.addEventListener("click", function () {
      var target = $(b.getAttribute("data-scroll"));
      showTab("home");
      if (target) setTimeout(function () { target.scrollIntoView({ behavior: "smooth", block: "start" }); }, 80);
    });
  });
  var moreLangBtn = $("moreLangBtn");
  if (moreLangBtn) moreLangBtn.addEventListener("click", function () {
    setLang(lang === "ar" ? "en" : (lang === "en" ? "fr" : "ar"));
    closeMore();
  });
  var langToggle = $("langToggle");
  if (langToggle) langToggle.addEventListener("click", function () {
    setLang(lang === "ar" ? "en" : (lang === "en" ? "fr" : "ar"));
  });

  /* ---------- referral code (bot parity: "YS" + base36(user id)) ---------- */
  function base36(n) { var chars = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ", s = ""; do { s = chars[n % 36] + s; n = Math.floor(n / 36); } while (n > 0); return s; }
  function refCode() {
    var u = tgUser();
    if (u && u.id) return "YS" + base36(u.id);
    return null;
  }
  function renderReferrals() {
    var code = refCode();
    ["myRefCode", "pfRefCode"].forEach(function (id) {
      var el = $(id); if (el) el.textContent = code || "—";
    });
    ["myRefLink", "pfRefLink"].forEach(function (id) {
      var el = $(id); if (el) el.textContent = code || "—";
    });
    ["refInvited", "refActive", "refEarned", "pfCredits", "pfInvited", "pfOrders", "pfFreeOrders", "pfP2p"].forEach(function (id) {
      var el = $(id); if (el) el.textContent = "—";
    });
    var pf = $("pfName");
    if (pf) {
      var u = tgUser();
      pf.textContent = u ? ((u.first_name || "") + " " + (u.last_name || "")).trim() || ("@" + (u.username || "")) || "—" : "—";
    }
    var av = $("pfAvatar");
    if (av) {
      var u2 = tgUser();
      av.textContent = u2 && u2.first_name ? u2.first_name.charAt(0).toUpperCase() : "Y";
    }
  }
  function renderPromo() {
    var statusText = t("promo_static");
    ["promoStatus", "marketPromoStatus"].forEach(function (id) { var el = $(id); if (el) el.textContent = statusText; });
    var refs = t("promo_refs_static");
    ["promoRefCount", "marketRefCount"].forEach(function (id) { var el = $(id); if (el) el.textContent = refs; });
    renderReferrals();
  }

  /* ---------- share (clipboard first in a browser; Telegram inline share inside) ---------- */
  function shareText(text, outEl) {
    var done = false;
    if (isInTelegram() && typeof tg.switchInlineQuery === "function") {
      try { tg.switchInlineQuery(text, ["users", "groups", "channels"]); done = true; } catch (e) {}
    }
    if (!done && navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        if (outEl) outEl.textContent = t("copy_ok");
      }, function () {
        if (outEl) outEl.textContent = t("copy_fail");
      });
      return;
    }
    if (outEl) outEl.textContent = done ? t("share_ok") : t("copy_fail");
  }
  function referralLink() {
    var code = refCode();
    return code ? ("https://t.me/YuanSwapbot?start=" + code) : SITE_URL;
  }

  /* ---------- wallet ---------- */
  function renderWallet() {
    var wdc = $("walletDzdCur");
    if (wdc) wdc.textContent = dzdLabel();
    var wc = $("walletReceived"), wo = $("walletOrders");
    if (wc) wc.textContent = "—";
    if (wo) wo.textContent = "—";
    var wl = $("walletReferralLine");
    if (wl) wl.textContent = t("promo_refs_static");
  }
  function sendWallet(action) {
    var out = $("walletHandoffResult");
    sendToBot({ action: action }, out);
  }
  function bindWallet() {
    var show = $("walletShowBtn");
    if (show) show.addEventListener("click", function () { sendWallet("wallet"); });
    var addDzd = $("walletAddDzdBtn");
    if (addDzd) addDzd.addEventListener("click", function () {
      sendToBot({ action: "wallet_add", method: "dzd" }, $("walletHandoffResult"));
    });
    var addUsdt = $("walletAddUsdtBtn");
    if (addUsdt) addUsdt.addEventListener("click", function () {
      sendToBot({ action: "wallet_add", method: "usdt" }, $("walletHandoffResult"));
    });
    var wd = $("walletWithdrawBtn");
    if (wd) wd.addEventListener("click", function () {
      sendToBot({ action: "wallet_withdraw" }, $("walletHandoffResult"));
    });
    var vb = $("walletVerifyBtn");
    if (vb) vb.addEventListener("click", function () {
      sendToBot({ action: "verify" }, $("walletHandoffResult"));
    });
  }

  /* ---------- converter ---------- */
  var payoutRail = "alipay";
  var payCurrency = "DZD";
  var dir = "CNY"; // CNY = type in CNY, PAY = type in DZD
  var lastTopup = null;
  var lockExpiry = 0;
  var lockTimer = null;
  var lastQr = { alipay: null, wechat: null };
  function tierForCny(cny) {
    if (cny >= 5000) return TIER_BIG;
    if (cny >= 1000) return TIER_MID;
    return TIER_SMALL;
  }
  function takerFee(dzd) {
    var f = dzd * TAKER_FEE_RATE;
    return Math.max(TAKER_FEE_MIN, Math.min(TAKER_FEE_MAX, Math.round(f)));
  }
  function inputAmount() {
    var el = $("topupCny");
    var v = el ? parseFloat(el.value) : NaN;
    return isNaN(v) ? 0 : v;
  }
  function computeTopup() {
    var input = inputAmount();
    var cny, dzd, rate;
    if (dir === "CNY") {
      cny = input;
      rate = tierForCny(cny);
      dzd = cny * rate;
    } else {
      dzd = input;
      var est = dzd / TIER_MID;
      rate = tierForCny(est);
      cny = dzd / rate;
    }
    var usd = cny / USD_CNY_RATE;
    return { cny: cny, dzd: dzd, usd: usd, rate: rate };
  }
  function placeInput() {
    var inp = $("topupCny");
    var fromLbl = $("convFromLabel"), toLbl = $("convToLabel");
    var payChip = $("payCurChip");
    var recvWrapChip = $("receiveCurChipWrap");
    var recvCur = $("receiveAmountCur");
    var recvWrap = $("receiveInputWrap"), amtWrap = $("amountInputWrap");
    if (!inp) return;
    if (dir === "CNY") {
      if (amtWrap && inp.parentNode !== amtWrap) amtWrap.appendChild(inp);
      if (fromLbl) fromLbl.textContent = t("conv_to");
      if (toLbl) toLbl.textContent = t("conv_from");
      /* POLISH: ONE label per chip. CNY side = symbol ¥ + code CNY.
         DZD side = the dzd label alone in the dot (دج / DZD) — the old
         code rendered dot + a second code span ("دج DZD" / "DZD DZD").
         The receive chip had the same class of bug: a ¥ dot next to a
         DZD code. Both chips are rebuilt from their wrapper id. */
      if (payChip) payChip.innerHTML = '<span class="cur-dot cny">¥</span><span id="payCurName">CNY</span>';
      if (recvWrapChip) recvWrapChip.innerHTML = '<span class="cur-dot dzd">' + dzdLabel() + '</span>';
      if (recvCur) recvCur.textContent = dzdLabel();
      if (recvWrap) recvWrap.classList.add("hidden");
      $("receiveAmountRow").classList.remove("hidden");
    } else {
      if (recvWrap && inp.parentNode !== recvWrap) { recvWrap.classList.remove("hidden"); recvWrap.appendChild(inp); }
      if (fromLbl) fromLbl.textContent = t("conv_from");
      if (toLbl) toLbl.textContent = t("conv_to");
      if (payChip) payChip.innerHTML = '<span class="cur-dot dzd">' + dzdLabel() + '</span>';
      if (recvWrapChip) recvWrapChip.innerHTML = '<span class="cur-dot cny">¥</span><span id="receiveCurChip">CNY</span>';
      if (recvCur) recvCur.textContent = "¥";
      $("receiveAmountRow").classList.remove("hidden");
    }
    updateConverter();
  }
  function updateConverter() {
    var c = computeTopup();
    var recv = $("receiveAmount");
    var rateTxt = $("convRateText");
    if (rateTxt) rateTxt.textContent = "1 CNY = " + fmt(c.rate) + " " + dzdLabel(); /* POLISH: rate unit follows the UI language (was hardcoded "DZD" in AR too) */
    if (recv) {
      if (dir === "CNY") recv.textContent = fmt(c.dzd, 0) + " " + dzdLabel();
      else recv.textContent = "¥" + fmt(c.cny, 2);
    }
    var prev = $("payPreviewLine");
    if (prev) {
      prev.textContent = dir === "CNY"
        ? L("تدفع ", "You pay ", "Tu paies ") + fmt(c.dzd, 0) + " " + dzdLabel()
        : L("تستلم ", "You receive ", "Tu reçois ") + "¥" + fmt(c.cny, 2);
    }
    var railName = $("receiveRailName");
    if (railName) railName.textContent = payoutRail === "bank" ? t("rail_bank") : RAILS[payoutRail].name;
    var freeTag = $("receiveFreeTag");
    if (freeTag) freeTag.classList.toggle("hidden", !(c.cny > 0 && c.cny <= FREE_ORDER_MAX_CNY));
    document.querySelectorAll(".tier").forEach(function (el) {
      el.classList.toggle("active", parseFloat(el.getAttribute("data-tier")) === c.rate);
    });
  }
  function setDir(d) {
    dir = d;
    var b1 = $("dirCnyBtn"), b2 = $("dirPayBtn");
    if (b1) b1.classList.toggle("active", d === "CNY");
    if (b2) b2.classList.toggle("active", d === "PAY");
    placeInput();
  }
  function setPayCurrency(cur) {
    payCurrency = cur;
    document.querySelectorAll("#payCurrencySeg .pay-cur").forEach(function (b) {
      b.classList.toggle("active", b.getAttribute("data-pay") === cur);
    });
    var note = $("usdRailNote");
    if (note) note.classList.toggle("hidden", cur !== "USD");
    updateConverter();
  }
  /* v8.1.1: quick-amount chip labels are static HTML — re-render them
     from the data-* amounts so the DZD label follows the UI language. */
  function renderQuickChips() {
    document.querySelectorAll("#dzdChips .chip").forEach(function (b) {
      var a = parseFloat(b.getAttribute("data-dzd") || "0");
      b.textContent = fmt(a, 0) + " " + dzdLabel();
    });
    document.querySelectorAll("#cnyChips .chip").forEach(function (b) {
      var a = parseFloat(b.getAttribute("data-cny") || "0");
      b.textContent = "¥" + fmt(a, 0);
    });
  }
  function bindConverter() {
    var inp = $("topupCny");
    if (inp) inp.addEventListener("input", updateConverter);
    var b1 = $("dirCnyBtn"), b2 = $("dirPayBtn");
    if (b1) b1.addEventListener("click", function () { setDir("CNY"); });
    if (b2) b2.addEventListener("click", function () { setDir("PAY"); });
    document.querySelectorAll("#payCurrencySeg .pay-cur").forEach(function (b) {
      b.addEventListener("click", function () { setPayCurrency(b.getAttribute("data-pay")); });
    });
    document.querySelectorAll("#dzdChips .chip").forEach(function (b) {
      b.addEventListener("click", function () {
        if (dir !== "PAY") setDir("PAY");
        var el = $("topupCny");
        if (el) { el.value = b.getAttribute("data-dzd"); updateConverter(); }
      });
    });
    document.querySelectorAll("#cnyChips .chip").forEach(function (b) {
      b.addEventListener("click", function () {
        if (dir !== "CNY") setDir("CNY");
        var el = $("topupCny");
        if (el) { el.value = b.getAttribute("data-cny"); updateConverter(); }
      });
    });
    document.querySelectorAll(".tier").forEach(function (el) {
      el.addEventListener("click", function () {
        var amt = parseFloat(el.getAttribute("data-amount") || "1000");
        if (dir !== "CNY") setDir("CNY");
        var inp2 = $("topupCny");
        if (inp2) { inp2.value = amt; updateConverter(); }
      });
    });
  }

  /* ---------- payout rails ---------- */
  function railRecipient() {
    if (payoutRail === "alipay") return { id: $("alipayId") ? $("alipayId").value.trim() : "", name: $("alipayName") ? $("alipayName").value.trim() : "" };
    if (payoutRail === "wechat") return { id: $("wechatId") ? $("wechatId").value.trim() : "", name: $("wechatName") ? $("wechatName").value.trim() : "" };
    return {
      name: $("bankName") ? $("bankName").value.trim() : "",
      account: $("bankAccount") ? $("bankAccount").value.trim() : "",
      bank: $("bankBankName") ? $("bankBankName").value.trim() : "",
      swift: $("bankSwift") ? $("bankSwift").value.trim() : "",
      cnaps: $("bankCnaps") ? $("bankCnaps").value.trim() : ""
    };
  }
  function railRecipientComplete() {
    var r = railRecipient();
    if (payoutRail === "alipay" || payoutRail === "wechat") return !!(r.id && r.name);
    return !!(r.name && r.account && r.bank && (r.swift || r.cnaps));
  }
  function railRecipientText(r) {
    if (payoutRail === "alipay") return "Alipay: " + (r.id || "—") + " (" + (r.name || "—") + ")";
    if (payoutRail === "wechat") return "WeChat Pay: " + (r.id || "—") + " (" + (r.name || "—") + ")";
    return L("بنك صيني: ", "Chinese bank: ", "Banque chinoise : ") + (r.name || "—") + " · " + (r.account || "—") + " · " + (r.bank || "—");
  }
  function setRail(rail) {
    payoutRail = rail;
    document.querySelectorAll("#railSeg .rail-card").forEach(function (b) {
      b.classList.toggle("active", b.getAttribute("data-rail") === rail);
    });
    ["alipay", "wechat", "bank"].forEach(function (r) {
      var f = $("railFields" + r.charAt(0).toUpperCase() + r.slice(1));
      if (f) f.classList.toggle("hidden", r !== rail);
    });
    updateConverter();
  }
  function bindRails() {
    document.querySelectorAll("#railSeg .rail-card").forEach(function (b) {
      b.addEventListener("click", function () { setRail(b.getAttribute("data-rail")); });
    });
    ["alipayId", "alipayName", "wechatId", "wechatName", "bankName", "bankAccount", "bankBankName", "bankSwift", "bankCnaps"].forEach(function (id) {
      var el = $(id);
      if (el) el.addEventListener("input", updateConverter);
    });
  }

  /* ---------- QR destination (scan / upload) ---------- */
  function bindQr(scanBtnId, uploadBtnId, inputScanId, inputUploadId, previewId, imgId, noteId, slot) {
    var scanBtn = $(scanBtnId), upBtn = $(uploadBtnId);
    var scanIn = $(inputScanId), upIn = $(inputUploadId);
    function onFile(file) {
      if (!file) return;
      if (file.size > 15 * 1024 * 1024) {
        var n = $(noteId); if (n) n.textContent = t("qr_too_big");
        return;
      }
      var reader = new FileReader();
      reader.onload = function () {
        lastQr[slot] = reader.result;
        var pv = $(previewId), im = $(imgId);
        if (pv) pv.classList.remove("hidden");
        if (im) im.src = reader.result;
        var n2 = $(noteId); if (n2) n2.textContent = t("qr_chosen");
      };
      reader.readAsDataURL(file);
    }
    if (scanBtn && scanIn) scanBtn.addEventListener("click", function () { scanIn.click(); });
    if (upBtn && upIn) upBtn.addEventListener("click", function () { upIn.click(); });
    if (scanIn) scanIn.addEventListener("change", function () { onFile(scanIn.files && scanIn.files[0]); });
    if (upIn) upIn.addEventListener("change", function () { onFile(upIn.files && upIn.files[0]); });
  }

  /* ---------- price lock (30 min, really expires) ---------- */
  function startLock() {
    lockExpiry = Date.now() + 30 * 60 * 1000;
    if (lockTimer) clearInterval(lockTimer);
    lockTimer = setInterval(tickLock, 1000);
    tickLock();
  }
  function lockLeftMs() { return lockExpiry - Date.now(); }
  function tickLock() {
    var el = $("topupCard");
    if (!el || el.classList.contains("hidden")) { if (lockTimer) { clearInterval(lockTimer); lockTimer = null; } return; }
    var left = lockLeftMs();
    var cd = el.querySelector(".lock-countdown");
    var btn = $("startTopupBtn");
    if (left <= 0) {
      if (lockTimer) { clearInterval(lockTimer); lockTimer = null; }
      if (cd) cd.textContent = t("lock_expired");
      if (btn) btn.disabled = true;
      return;
    }
    var m = Math.floor(left / 60000), s = Math.floor((left % 60000) / 1000);
    if (cd) cd.textContent = L("السعر مثبّت — ينتهي خلال ", "Price locked — expires in ", "Prix bloqué — expire dans ") + m + ":" + String(s).padStart(2, "0");
    if (btn) btn.disabled = false;
  }

  /* ---------- price card + submit ---------- */
  /* v8.1: the price card renders from lastTopup only — never recomputes
     from the input — so a language switch re-renders the SAME locked
     price without resetting the 30-minute lock. The lock countdown is
     refilled by tickLock (every second, in the current language). */
  function renderPriceCardFromLast() {
    var card = $("topupCard");
    if (!card || !lastTopup) return;
    var payAmount = lastTopup.payCurrency === "DZD" ? (fmt(lastTopup.dzd, 0) + " " + dzdLabel()) : ("$" + fmt(lastTopup.usd, 2));
    card.classList.remove("hidden");
    card.innerHTML =
      '<div class="price-row"><span>' + esc(t("price_rate")) + '</span><b>1 CNY = ' + fmt(lastTopup.rate) + ' DZD</b></div>' +
      '<div class="price-row"><span>' + esc(t("price_amount")) + '</span><b>¥' + fmt(lastTopup.cny, 2) + '</b></div>' +
      '<div class="price-row"><span>' + esc(t("price_pay")) + '</span><b>' + esc(payAmount) + '</b></div>' +
      '<div class="price-row"><span>' + esc(t("price_fee")) + '</span><b>0 ' + dzdLabel() + '</b></div>' +
      '<div class="price-row"><span>' + esc(t("price_margin")) + '</span><b>' + esc(L("هامش الشركة مدمج في السعر", "Company margin is built into the rate", "La marge de l'entreprise est incluse dans le taux")) + '</b></div>' +
      '<div class="price-row"><span>' + esc(t("price_rail")) + '</span><b>' + esc(railRecipientText(lastTopup.recipient)) + '</b></div>' +
      (lastTopup.payCurrency === "USD" ? '<p class="hint">' + esc(t("usd_rail_note")) + '</p>' : '') +
      '<p class="hint lock-countdown"></p>';
  }
  function previewTopup() {
    var err = $("topupError");
    if (err) err.textContent = "";
    var c = computeTopup();
    if (!(c.cny > 0)) { if (err) err.textContent = t("topup_error_amount"); return; }
    if (c.cny > MAX_ORDER_CNY) { if (err) err.textContent = t("topup_error_max"); return; }
    if (c.dzd > DAILY_LIMIT_DZD) { if (err) err.textContent = t("topup_error_daily"); return; }
    if (!railRecipientComplete()) { if (err) err.textContent = t("topup_error_rail"); return; }
    lastTopup = {
      cny: Math.round(c.cny * 100) / 100, dzd: Math.round(c.dzd), usd: Math.round(c.usd * 100) / 100,
      rate: c.rate, rail: payoutRail, recipient: railRecipient(), payCurrency: payCurrency,
      usdRate: USD_CNY_RATE, usdRateConfirmed: USD_RATE_CONFIRMED
    };
    renderPriceCardFromLast();
    var btn = $("startTopupBtn");
    if (btn) { btn.classList.remove("hidden"); btn.disabled = false; }
    startLock();
  }
  function submitTopup() {
    var err = $("topupError");
    if (!lastTopup) { if (err) err.textContent = t("topup_error_amount"); return; }
    if (lockLeftMs() <= 0) { if (err) err.textContent = t("lock_expired"); return; }
    var r = lastTopup.recipient;
    var rail = lastTopup.rail;
    var payload = {
      action: "topup_create",
      amount_cny: lastTopup.cny,
      rail: rail,
      pay_currency: lastTopup.payCurrency,
      usd_rate: lastTopup.usdRate,
      usd_rate_confirmed: lastTopup.usdRateConfirmed,
      qr: !!(lastQr[rail])
    };
    if (lastTopup.rail === "alipay") { payload.alipay_id = r.id; payload.alipay_name = r.name; }
    if (lastTopup.rail === "wechat") { payload.wechat_id = r.id; payload.wechat_name = r.name; }
    if (lastTopup.rail === "bank") {
      payload.bank_name = r.name; payload.bank_account = r.account;
      payload.bank_bank_name = r.bank; payload.bank_swift = r.swift; payload.bank_cnaps = r.cnaps;
    }
    var sent = sendToBot(payload, err);
    if (!sent) return;
    haptic("medium");
    var order = {
      id: nextOrderId(), status: "pending-accept", type: "topup",
      cny: lastTopup.cny, dzd: lastTopup.dzd,
      rail: rail, recipient: lastTopup.recipient,
      payCurrency: lastTopup.payCurrency,
      usdRate: lastTopup.payCurrency === "USD" ? lastTopup.usdRate : null,
      usdRateConfirmed: lastTopup.usdRateConfirmed,
      orderPayAmount: lastTopup.payCurrency === "DZD" ? (fmt(lastTopup.dzd, 0) + " " + dzdLabel()) : ("$" + fmt(lastTopup.usd, 2)),
      createdAt: Date.now(), bot_id: null
    };
    addOrder(order);
    var track = $("topupTrack");
    if (track) track.classList.remove("hidden");
    var oid = $("topupOrderId");
    if (oid) oid.textContent = t("orders_sent") + " — " + order.id + " · " + t("topup_sent_note");
    renderTopupStages(order);
    renderReceipt(order);
    renderOrders();
    if (err) err.textContent = t("topup_sent_note");
  }
  function renderTopupStages(order) {
    var list = $("topupStages");
    if (!list) return;
    /* v8.1: stages are localised at render time (L) — the old
       TOPUP_STAGES / PAY_STEP / RAIL_PAYOUT_STAGE arrays were
       Arabic-only, so the tracking list stayed Arabic in EN/FR. */
    var stages = [
      L("بانتظار قبول admin — تأكيد مخزون اليوان", "Waiting for admin to accept — CNY stock confirmation", "En attente de l'admin — confirmation du stock de yuans"),
      order.payCurrency === "USD"
        ? L("ادفع بالدولار (USDT TRC20)", "Pay in USD (USDT TRC20)", "Payez en USD (USDT TRC20)")
        : L("ادفع الدينار (BaridiMob/CCP)", "Pay the DZD (BaridiMob/CCP)", "Payez les DZD (BaridiMob/CCP)"),
      L("ارفع إثبات الدفع (لقطة / رقم العملية)", "Upload payment proof (screenshot / transaction no.)", "Envoyez la preuve de paiement (capture / n° de transaction)"),
      L("admin يؤكد وصول الدينار", "Admin confirms the DZD arrived", "L'admin confirme la réception des DZD"),
      order.rail === "wechat"
        ? L("دفع اليوان إلى WeChat Pay", "CNY sent to WeChat Pay", "Yuans envoyés sur WeChat Pay")
        : (order.rail === "bank"
          ? L("دفع اليوان إلى الحساب البنكي الصيني", "CNY sent to the Chinese bank account", "Yuans envoyés sur le compte bancaire chinois")
          : L("دفع اليوان إلى Alipay", "CNY sent to Alipay", "Yuans envoyés sur Alipay")),
      L("مكتمل — الإيصال", "Completed — receipt", "Terminé — reçu")
    ];
    var cur = order.status === "completed" ? stages.length : (order.status === "pending-accept" ? 0 : 1);
    list.innerHTML = stages.map(function (s, i) {
      var cls = i < cur ? "done" : (i === cur ? "active" : "");
      return '<li class="' + cls + '"><span class="stage-dot">' + (i + 1) + '</span><span>' + esc(s) + '</span></li>';
    }).join("");
  }
  function receiptText(order) {
    return "YuanSwap — " + L("إيصال طلب", "Order receipt", "Reçu de commande") + "\n" +
      L("المبلغ: ", "Amount: ", "Montant : ") + "¥" + fmt(order.cny, 2) + " · " +
      L("الدفع: ", "Paid: ", "Payé : ") + (order.orderPayAmount || "") + "\n" +
      L("قناة الاستلام: ", "Payout rail: ", "Canal de réception : ") + railRecipientText(order.recipient || {}) + "\n" +
      L("الحالة: ", "Status: ", "Statut : ") + statusText(order.status) + "\n" + SITE_URL;
  }
  function renderReceipt(order) {
    var el = $("topupReceipt");
    if (!el) return;
    el.classList.remove("hidden");
    el.innerHTML = '<h4>' + esc(t("receipt_title")) + '</h4>' +
      '<p>' + esc(receiptText(order)).replace(/\n/g, "<br>") + '</p>' +
      '<p class="hint">' + esc(t("orders_sent_note")) + '</p>';
    var sh = $("shareReceiptBtn");
    if (sh) sh.classList.remove("hidden");
  }
  function bindTopup() {
    var calc = $("calcTopupBtn");
    if (calc) calc.addEventListener("click", previewTopup);
    var start = $("startTopupBtn");
    if (start) start.addEventListener("click", submitTopup);
    var share = $("shareReceiptBtn");
    if (share) share.addEventListener("click", function () {
      var orders = getOrders();
      if (orders.length) shareText(receiptText(orders[orders.length - 1]), $("shareResult"));
    });
    document.querySelectorAll("#payMethods .pay-method").forEach(function (b) {
      b.addEventListener("click", function () {
        document.querySelectorAll("#payMethods .pay-method").forEach(function (x) { x.classList.remove("active"); });
        b.classList.add("active");
        var m = b.getAttribute("data-method");
        ["baridimob", "ccp", "qr"].forEach(function (k) {
          var p = $("payPanel-" + k);
          if (p) p.classList.toggle("hidden", k !== m);
        });
      });
    });
  }

  /* ---------- refresh / monitoring ---------- */
  function refreshApp() {
    var stamp = $("refreshStamp");
    if (stamp) {
      var now = new Date();
      stamp.textContent = t("refresh_updated") + now.toLocaleTimeString(lang === "ar" ? "ar-EG" : (lang === "fr" ? "fr-FR" : "en-GB"), { hour: "2-digit", minute: "2-digit" });
    }
    var dc = $("dailyCard");
    if (dc) {
      var d = new Date();
      dc.textContent = "¥1 = 40.50 " + dzdLabel() + " (" + t("ticker_company") + ") | " + d.toLocaleDateString(lang === "ar" ? "ar-EG" : (lang === "fr" ? "fr-FR" : "en-GB"), { weekday: "long", day: "numeric", month: "long", year: "numeric" }) + " | " + t("ticker_live");
    }
    renderWallet();
    updateConverter();
  }

  /* ---------- market ---------- */
  var marketSide = "buy";
  var marketFilter = "cheapest";
  var marketPair = "CNY"; // CNY | USDT — P2P pair toggle (fees phase 2).
  function statusText(s) {
    return {
      "pending-accept": L("بانتظار قبول admin", "Waiting for admin to accept", "En attente de l'admin"),
      "accepted": L("مقبول — بانتظار الدفع", "Accepted — waiting for payment", "Accepté — en attente du paiement"),
      "paid": L("مدفوع — بانتظار اليوان", "Paid — waiting for CNY", "Payé — en attente des yuans"),
      "completed": L("مكتمل", "Completed", "Terminé"),
      "cancelled": L("ملغي", "Cancelled", "Annulé"),
      "declined": L("مرفوض", "Declined", "Refusé"),
      "disputed": L("نزاع", "Disputed", "Litige")
    }[s] || s;
  }
  function companyAdHtml() {
    return '<div class="card company-ad">' +
      '<div class="company-ad-head"><span class="company-badge">' + esc(t("company_ad_label")) + '</span>' +
      '<span class="company-price">40.50 <small>' + dzdLabel() + '/¥</small></span></div>' +
      '<p class="hint">' + esc(L("المخزون يؤكده admin عند قبول الطلب", "Stock is confirmed by admin when the order is accepted", "Le stock est confirmé par l'admin à l'acceptation de la commande")) + '</p>' +
      '<button class="primary" data-company-topup>' + esc(t("company_topup_btn")) + '</button>' +
      '</div>';
  }
  /* Company USDT offer (fees phase 2): the company sells USDT at the
     market reference price — NO markup. This app has no live DZD/USDT
     reference, so it NEVER prints a price: the live price is in the
     bot (/market). The button hands off to the bot. */
  function companyUsdtAdHtml() {
    return '<div class="card company-ad">' +
      '<div class="company-ad-head"><span class="company-badge">' + esc(t("company_ad_label")) + '</span>' +
      '<span class="company-price">USDT</span></div>' +
      '<p class="hint">' + esc(t("company_usdt_note")) + '</p>' +
      '<button class="primary" data-company-usdt>' + esc(t("company_usdt_btn")) + '</button>' +
      '</div>';
  }
  function adCard(ad) {
    var pair = ad.pair || "CNY";
    var unit = pair === "USDT" ? "USDT" : "¥";
    var priceUnit = pair === "USDT" ? "DZD/USDT" : dzdLabel() + "/¥";
    var sideKey = ad.side === "sell"
      ? (pair === "USDT" ? "create_sell_usdt" : "create_sell")
      : (pair === "USDT" ? "create_buy_usdt" : "create_buy");
    var minKey = pair === "USDT" ? "create_min_usdt" : "create_min";
    var maxKey = pair === "USDT" ? "create_max_usdt" : "create_max";
    var fee = ad.side === "sell" ? takerFee(ad.price * ad.amount) : 0;
    var html = '<div class="card ad-card">' +
      '<div class="ad-head"><b>' + fmt(ad.price) + ' ' + priceUnit + '</b><span class="hint">' + esc(t(sideKey)) + ' · ' + unit + fmt(ad.amount, 0) + '</span></div>' +
      '<p class="hint">' + esc(t(minKey)) + ': ' + unit + fmt(ad.min, 0) + ' · ' + esc(t(maxKey)) + ': ' + unit + fmt(ad.max, 0) + '</p>' +
      '<p class="hint">' + esc(L("رسم المنفّذ: ", "Taker fee: ", "Frais du preneur : ")) + fmt(fee, 0) + ' ' + dzdLabel() + ' · ' + esc(L("الصانع 0%", "Maker 0%", "Créateur 0 %")) + '</p>';
    if (ad.bot_id) {
      html += '<div class="accept-row"><input type="number" min="0" step="any" class="num-input accept-amount" placeholder="' + esc(t("accept_amount_label")) + '">' +
        '<button class="primary accept-btn" data-ad="' + esc(ad.bot_id) + '">' + esc(t("accept_confirm_btn")) + '</button></div>' +
        '<p class="hint accept-result"></p>';
    } else {
      /* F-2: a local sent-ref has no bot ad id, so the bot would reject
         any accept. No accept button at all — only the honest note. */
      html += '<p class="hint">' + esc(t("ad_sent_note")) + '</p>';
    }
    return html + '</div>';
  }
  function renderMarket() {
    var ca = $("companyAd");
    if (ca) {
      ca.innerHTML = marketPair === "USDT" ? companyUsdtAdHtml() : companyAdHtml();
      var btn = ca.querySelector("[data-company-topup]");
      if (btn) btn.addEventListener("click", function () { showTab("topup"); });
      var ubtn = ca.querySelector("[data-company-usdt]");
      if (ubtn) ubtn.addEventListener("click", function () {
        sendToBot({ action: "market" }, $("marketAlertResult"));
      });
    }
    /* Pair-aware labels: side buttons, empty state and escrow hint are
       data-i18n nodes, so applyLang resets them to the CNY text first —
       renderMarket runs after applyLang and re-applies the pair text. */
    var buySpan = document.querySelector('#tab-market [data-side="buy"] span');
    var sellSpan = document.querySelector('#tab-market [data-side="sell"] span');
    if (buySpan) buySpan.textContent = t(marketPair === "USDT" ? "market_buy_usdt" : "market_buy");
    if (sellSpan) sellSpan.textContent = t(marketPair === "USDT" ? "market_sell_usdt" : "market_sell");
    var emptyP = document.querySelector('#marketEmpty [data-i18n="market_empty"]');
    if (emptyP) emptyP.textContent = t(marketPair === "USDT" ? "market_empty_usdt" : "market_empty");
    var escP = document.querySelector('#tab-market [data-i18n="market_escrow"]');
    if (escP) escP.textContent = t(marketPair === "USDT" ? "market_escrow_usdt" : "market_escrow");
    document.querySelectorAll("#tab-market [data-pair]").forEach(function (x) {
      x.classList.toggle("active", x.getAttribute("data-pair") === marketPair);
    });
    var book = $("orderBook");
    var empty = $("marketEmpty");
    var ads = getMyAds().filter(function (a) { return (a.pair || "CNY") === marketPair && a.side === (marketSide === "buy" ? "sell" : "buy"); });
    if (marketFilter === "cheapest") ads = ads.slice().sort(function (a, b) { return a.price - b.price; });
    if (book) book.innerHTML = ads.map(adCard).join("");
    if (empty) empty.classList.toggle("hidden", ads.length > 0);
    if (book) {
      book.querySelectorAll(".accept-btn").forEach(function (b) {
        b.addEventListener("click", function () {
          var card = b.closest(".ad-card");
          var amtEl = card ? card.querySelector(".accept-amount") : null;
          var res = card ? card.querySelector(".accept-result") : null;
          var cny = amtEl ? parseFloat(amtEl.value) : NaN;
          if (!(cny > 0)) { if (res) res.textContent = t("bad_amount"); return; }
          var sent = sendToBot({ action: "ad_accept", ad_id: b.getAttribute("data-ad"), cny: cny }, res);
          if (sent) haptic("medium");
        });
      });
    }
  }
  function bindMarket() {
    document.querySelectorAll("#tab-market [data-side]").forEach(function (b) {
      b.addEventListener("click", function () {
        marketSide = b.getAttribute("data-side");
        document.querySelectorAll("#tab-market [data-side]").forEach(function (x) { x.classList.toggle("active", x === b); });
        renderMarket();
      });
    });
    document.querySelectorAll("#tab-market [data-filter]").forEach(function (b) {
      b.addEventListener("click", function () {
        marketFilter = b.getAttribute("data-filter");
        document.querySelectorAll("#tab-market [data-filter]").forEach(function (x) { x.classList.toggle("active", x === b); });
        renderMarket();
      });
    });
    document.querySelectorAll("#tab-market [data-pair]").forEach(function (b) {
      b.addEventListener("click", function () {
        marketPair = b.getAttribute("data-pair");
        document.querySelectorAll("#tab-market [data-pair]").forEach(function (x) { x.classList.toggle("active", x === b); });
        renderMarket();
        renderCreateLabels();
      });
    });
    var ab = $("marketAlertBtn");
    if (ab) ab.addEventListener("click", function () {
      var sent = sendToBot({ action: "alert" }, $("marketAlertResult"));
      if (sent) haptic("medium");
    });
    var ma = $("myAlertsBtn");
    if (ma) ma.addEventListener("click", function () {
      sendToBot({ action: "alerts" }, $("marketAlertResult"));
    });
    var mv = $("marketViewBtn");
    if (mv) mv.addEventListener("click", function () {
      sendToBot({ action: "market" }, $("marketAlertResult"));
    });
    var mvv = $("marketVerifyBtn");
    if (mvv) mvv.addEventListener("click", function () {
      sendToBot({ action: "verify" }, $("marketAlertResult"));
    });
  }

  /* ---------- create ad ---------- */
  var adType = "sell";
  /* Create-ad labels follow the P2P pair (CNY vs USDT). Called from
     showTab("create"), applyLang and the pair toggle — the labels are
     data-i18n nodes, so applyLang resets them to the CNY text first. */
  function renderCreateLabels() {
    var usdt = marketPair === "USDT";
    var set = function (key, usdtKey) {
      var el = document.querySelector('#tab-create [data-i18n="' + key + '"]');
      if (el) el.textContent = t(usdt ? usdtKey : key);
    };
    set("create_sell", "create_sell_usdt");
    set("create_buy", "create_buy_usdt");
    set("create_price", "create_price_usdt");
    set("create_amount", "create_amount_usdt");
    set("create_min", "create_min_usdt");
    set("create_max", "create_max_usdt");
    set("create_ref", "create_ref_usdt");
  }
  function publishAd() {
    var res = $("adResult");
    if (res) { res.classList.add("hidden"); res.textContent = ""; }
    var price = parseFloat($("adPrice").value);
    var amount = parseFloat($("adAmount").value);
    var min = parseFloat($("adMin").value);
    var max = parseFloat($("adMax").value);
    var err = null;
    if (marketPair === "USDT") {
      /* USDT band mirrors calculator.validate_ad (pair-aware):
         100–1,000 DZD per USDT (USDT_AD_PRICE_MIN/MAX); amounts in USDT. */
      if (!(price >= USDT_AD_PRICE_MIN && price <= USDT_AD_PRICE_MAX)) err = t("ad_error_price_usdt");
      else if (!(amount > 0)) err = t("ad_error_amount");
      else if (!(min > 0) || min > amount) err = t("ad_error_min");
      else if (!(max > 0) || max > amount || max < min) err = t("ad_error_max_usdt");
    } else {
      if (!(price >= 30 && price <= 50)) err = t("ad_error_price");
      else if (!(amount > 0)) err = t("ad_error_amount");
      else if (!(min > 0) || min > amount) err = t("ad_error_min");
      else if (!(max > 0) || max > MAX_ORDER_CNY || max < min) err = t("ad_error_max");
    }
    if (err) { if (res) { res.classList.remove("hidden"); res.textContent = err; } return; }
    var payload = { action: "ad_create", price: price, amount: amount, min: min, max: max, side: adType, pair: marketPair };
    var sent = sendToBot(payload, res);
    if (!sent) return;
    haptic("medium");
    addMyAd({ id: nextOrderId(), side: adType, pair: marketPair, price: price, amount: amount, min: min, max: max, bot_id: null, createdAt: Date.now() });
    if (res) { res.classList.remove("hidden"); res.textContent = t("ad_sent_note"); }
    renderMarket();
  }
  function bindCreate() {
    document.querySelectorAll("#tab-create [data-adtype]").forEach(function (b) {
      b.addEventListener("click", function () {
        adType = b.getAttribute("data-adtype");
        document.querySelectorAll("#tab-create [data-adtype]").forEach(function (x) { x.classList.toggle("active", x === b); });
      });
    });
    var pb = $("publishAdBtn");
    if (pb) pb.addEventListener("click", publishAd);
  }

  /* ---------- orders ---------- */
  var orderFilter = "all";
  function orderActionButtons(order) {
    if (!order.bot_id) return "";
    var kinds = order.type === "escrow"
      ? [["paid", "order_action_paid"], ["sent", "order_action_sent"], ["confirm", "order_action_confirm"]]
      : [["proof", "order_action_proof"], ["confirm", "order_action_confirm"], ["dispute", "order_action_dispute"], ["cancel", "order_action_cancel"]];
    return '<div class="order-actions">' + kinds.map(function (k) {
      return '<button type="button" data-kind="' + k[0] + '" data-order="' + esc(order.bot_id) + '">' + esc(t(k[1])) + '</button>';
    }).join("") + '</div>';
  }
  function renderOrders() {
    var list = $("ordersList");
    var empty = $("ordersEmpty");
    var orders = getOrders().slice().reverse();
    if (orderFilter === "active") orders = orders.filter(function (o) { return o.status !== "completed" && o.status !== "cancelled" && o.status !== "declined"; });
    if (orderFilter === "completed") orders = orders.filter(function (o) { return o.status === "completed"; });
    if (empty) empty.classList.toggle("hidden", orders.length > 0);
    if (!list) return;
    list.innerHTML = orders.map(function (o) {
      return '<li class="card order-card">' +
        '<div class="order-head"><b>' + esc(o.id) + '</b><span>' + esc(statusText(o.status)) + '</span></div>' +
        '<p>¥' + fmt(o.cny, 2) + ' · ' + esc(o.orderPayAmount || "") + '</p>' +
        '<p class="hint">' + esc(t("price_rail")) + ': ' + esc(railRecipientText(o.recipient || {})) + '</p>' +
        '<p class="hint">' + esc(t("orders_sent_note")) + '</p>' +
        orderActionButtons(o) + '</li>';
    }).join("");
    list.querySelectorAll("[data-kind]").forEach(function (b) {
      b.addEventListener("click", function () {
        var res = $("ordersViewResult");
        var sent = sendToBot({ action: "order_action", order_id: b.getAttribute("data-order"), kind: b.getAttribute("data-kind") }, res);
        if (sent) haptic("medium");
      });
    });
  }
  function bindOrders() {
    document.querySelectorAll("#tab-order [data-ostatus]").forEach(function (b) {
      b.addEventListener("click", function () {
        orderFilter = b.getAttribute("data-ostatus");
        document.querySelectorAll("#tab-order [data-ostatus]").forEach(function (x) { x.classList.toggle("active", x === b); });
        renderOrders();
      });
    });
    var vb = $("ordersViewBtn");
    if (vb) vb.addEventListener("click", function () {
      sendToBot({ action: "orders" }, $("ordersViewResult"));
    });
  }

  /* ---------- agents / referral ---------- */
  function bindAgents() {
    var cp = $("copyRefBtn");
    if (cp) cp.addEventListener("click", function () {
      shareText(referralLink(), $("copyResult"));
    });
    var pfCp = $("pfCopyBtn");
    if (pfCp) pfCp.addEventListener("click", function () {
      shareText(referralLink(), $("pfCopyResult"));
    });
    var pfSh = $("pfShareBtn");
    if (pfSh) pfSh.addEventListener("click", function () {
      shareText(referralLink(), $("pfCopyResult"));
    });
    [["promoShareRefBtn", "promoShareResult", true], ["promoShareSiteBtn", "promoShareResult", false],
     ["marketShareRefBtn", "marketShareResult", true], ["marketShareSiteBtn", "marketShareResult", false],
     ["inviteShareRefBtn", "inviteShareResult", true], ["inviteShareSiteBtn", "inviteShareResult", false]].forEach(function (cfg) {
      var b = $(cfg[0]);
      if (b) b.addEventListener("click", function () {
        shareText(cfg[2] ? referralLink() : SITE_URL, $(cfg[1]));
      });
    });
    var ap = $("applyAgentBtn");
    if (ap) ap.addEventListener("click", function () {
      var sent = sendToBot({ action: "agent_apply" }, $("applyResult"));
      if (sent) { haptic("medium"); var r = $("applyResult"); if (r) r.textContent = t("agent_apply_sent"); }
    });
    var agp = $("agentsProfileBtn");
    if (agp) agp.addEventListener("click", function () {
      sendToBot({ action: "profile" }, $("agentsProfileResult"));
    });
  }

  /* ---------- NEW SERVICE (v8.1): open an Alipay account ----------
     Card on Home. Tapping it opens the request form (name + phone +
     optional WeChat + note); sending goes to the bot/admin via sendData
     with action "alipay_account_request" and the admin-panel contract
     {name, phone, wechat?, note?} (v8.2 alignment — the bot validates
     name 2–100 chars, phone 5–30 chars with >= 5 digits, registered
     users only, max 2 pending). The admin-panel agent builds the
     bot-side queue for that action — this app only sends it. */
  function bindAlipayService() {
    var toggle = $("alipaySvcBtn");
    var form = $("alipaySvcForm");
    if (toggle && form) toggle.addEventListener("click", function () {
      form.classList.toggle("hidden");
    });
    var send = $("alipaySvcSendBtn");
    if (send) send.addEventListener("click", function () {
      var res = $("alipaySvcResult");
      var name = $("alipaySvcName") ? $("alipaySvcName").value.trim() : "";
      var phone = $("alipaySvcPhone") ? $("alipaySvcPhone").value.trim() : "";
      var wechat = $("alipaySvcWechat") ? $("alipaySvcWechat").value.trim() : "";
      var note = $("alipaySvcNote") ? $("alipaySvcNote").value.trim() : "";
      if (!name) { if (res) res.textContent = t("alipay_svc_error_name"); return; }
      var digits = phone.replace(/\D/g, "");
      if (!phone || digits.length < 5) { if (res) res.textContent = t("alipay_svc_error_phone"); return; }
      var sent = sendToBot({ action: "alipay_account_request", name: name, phone: phone, wechat: wechat, note: note }, res);
      if (!sent) return;
      haptic("medium");
      if (res) res.textContent = t("alipay_svc_sent");
    });
  }

  /* ---------- NEW SERVICE (fees phase 2): open a Visa card ----------
     Same pattern as the Alipay service: card on Home, form (name +
     phone + optional WeChat + note), sendData action "visa_card_request"
     with the same contract {name, phone, wechat?, note?} (the bot
     validates name 2–100 chars, phone 5–30 chars with >= 5 digits,
     registered users only, max 2 pending). Fixed price 500 DZD. */
  function bindVisaService() {
    var toggle = $("visaSvcBtn");
    var form = $("visaSvcForm");
    if (toggle && form) toggle.addEventListener("click", function () {
      form.classList.toggle("hidden");
    });
    var send = $("visaSvcSendBtn");
    if (send) send.addEventListener("click", function () {
      var res = $("visaSvcResult");
      var name = $("visaSvcName") ? $("visaSvcName").value.trim() : "";
      var phone = $("visaSvcPhone") ? $("visaSvcPhone").value.trim() : "";
      var wechat = $("visaSvcWechat") ? $("visaSvcWechat").value.trim() : "";
      var note = $("visaSvcNote") ? $("visaSvcNote").value.trim() : "";
      if (!name) { if (res) res.textContent = t("visa_svc_error_name"); return; }
      var digits = phone.replace(/\D/g, "");
      if (!phone || digits.length < 5) { if (res) res.textContent = t("visa_svc_error_phone"); return; }
      var sent = sendToBot({ action: "visa_card_request", name: name, phone: phone, wechat: wechat, note: note }, res);
      if (!sent) return;
      haptic("medium");
      if (res) res.textContent = t("visa_svc_sent");
    });
  }

  /* ---------- profile ---------- */
  function renderProfile() {
    renderReferrals();
  }
  /* v9 (B-7): there is NO local isRegistered flag in this app — the
     v5 hardcoded "false" is gone. Registered state lives in the bot
     only; the register card is an invitation, never a gate. */
  function openRegistration() { showTab("register"); }
  function bindProfile() {
    var rb = $("pfRegisterBtn");
    if (rb) rb.addEventListener("click", openRegistration);
    var vb = $("pfVerifyBtn");
    if (vb) vb.addEventListener("click", function () {
      var sent = sendToBot({ action: "verify" }, $("pfVerifyResult"));
      if (sent) { var r = $("pfVerifyResult"); if (r) r.textContent = t("profile_verify_open"); }
    });
    var sb = $("pfVerifyStatusBtn");
    if (sb) sb.addEventListener("click", function () {
      sendToBot({ action: "profile" }, $("pfVerifyResult"));
    });
    var db = $("pfVerifyDeleteBtn");
    if (db) db.addEventListener("click", function () {
      sendToBot({ action: "deleteverify" }, $("pfVerifyResult"));
    });
    var pb = $("pfProfileBtn");
    if (pb) pb.addEventListener("click", function () {
      sendToBot({ action: "profile" }, $("pfVerifyResult"));
    });
  }

  /* ---------- feed ---------- */
  function bindFeed() {
    var sb = $("shareDailyBtn");
    if (sb) sb.addEventListener("click", function () {
      var dc = $("dailyCard");
      shareText(dc ? dc.textContent : SITE_URL, $("shareDailyResult"));
    });
  }

  /* ---------- registration (v9 login design §6) ----------
     Telegram direct is PRIMARY (one tap). Email/phone is STEP 1 ONLY
     (contact + referral); the code + password + Terms happen in the bot
     chat — this app has no code field and no password field, ever.
     Google is a disabled honest row in the HTML — no code touches it.
     No local "isRegistered" flag exists anywhere: registered state lives
     in the bot only; these cards are invitations, never gates. */
  var regMethod = "email";
  function validReferral(code) {
    return !code || /^YS[0-9A-Z]+$/i.test(code);
  }
  function renderRegisterTab() {
    var u = tgUser();
    var inTg = isInTelegram();
    var card = $("regLinkCard"), outside = $("regLinkOutside");
    if (card) card.classList.toggle("hidden", !inTg);
    if (outside) outside.classList.toggle("hidden", inTg);
    if (u) {
      var av = $("regLinkAvatar");
      if (av) av.textContent = u.first_name ? u.first_name.charAt(0).toUpperCase() : "Y";
      var nm = $("regLinkName");
      if (nm) nm.textContent = ((u.first_name || "") + " " + (u.last_name || "")).trim() || ("@" + (u.username || "")) || "—";
      var un = $("regLinkUser");
      if (un) un.textContent = u.username ? ("@" + u.username) : "";
    }
  }
  function bindRegistration() {
    var linkBtn = $("regLinkBtn");
    if (linkBtn) linkBtn.addEventListener("click", function () {
      var res = $("regLinkResult");
      var ref = $("regLinkReferral") ? $("regLinkReferral").value.trim().toUpperCase() : "";
      if (!validReferral(ref)) { if (res) res.textContent = t("reg_error_referral"); return; }
      var payload = { action: "reg_link_telegram", terms: REG_TERMS_VERSION };
      if (ref) payload.referral = ref;
      var sent = sendToBot(payload, res);
      if (!sent) return;
      haptic("medium");
      linkBtn.disabled = true;
      if (res) res.textContent = t("reg_link_linking");
    });
    document.querySelectorAll("#regMethodSeg [data-regmethod]").forEach(function (b) {
      b.addEventListener("click", function () {
        regMethod = b.getAttribute("data-regmethod");
        document.querySelectorAll("#regMethodSeg [data-regmethod]").forEach(function (x) { x.classList.toggle("active", x === b); });
        var c = $("regContact");
        if (c) { c.setAttribute("inputmode", regMethod === "phone" ? "tel" : "email"); c.placeholder = regMethod === "phone" ? "+213..." : "name@example.com"; }
      });
    });
    var sendBtn = $("regSendBtn");
    if (sendBtn) sendBtn.addEventListener("click", function () {
      var err = $("regError");
      if (err) err.textContent = "";
      var contact = $("regContact") ? $("regContact").value.trim() : "";
      var ref = $("regReferral") ? $("regReferral").value.trim().toUpperCase() : "";
      var ok = regMethod === "email"
        ? /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(contact)
        : /^\+[1-9]\d{6,14}$/.test(contact);
      if (!ok) { if (err) err.textContent = t(regMethod === "email" ? "reg_error_email" : "reg_error_phone"); return; }
      if (!validReferral(ref)) { if (err) err.textContent = t("reg_error_referral"); return; }
      var payload = { action: "reg_start", method: regMethod, contact: contact };
      if (ref) payload.referral = ref;
      var sent = sendToBot(payload, err);
      if (!sent) return;
      haptic("medium");
      var s1 = $("regStep1"), s2 = $("regStepSent");
      if (s1) s1.classList.add("hidden");
      if (s2) s2.classList.remove("hidden");
      document.querySelectorAll("#regSteps .reg-step").forEach(function (st) {
        st.classList.toggle("active", st.getAttribute("data-rstep") === "2");
      });
    });
    var openBot = $("regOpenBotBtn");
    if (openBot) openBot.addEventListener("click", function () {
      openBotChat($("regResendResult"));
    });
    var resend = $("regResendBtn");
    if (resend) resend.addEventListener("click", function () {
      var sent = sendToBot({ action: "reg_resend" }, $("regResendResult"));
      if (sent) haptic("medium");
    });
    var already = $("regAlreadyBtn");
    if (already) already.addEventListener("click", function () {
      sendToBot({ action: "profile" }, $("regAlreadyResult"));
    });
    var verify = $("regVerifyBtn");
    if (verify) verify.addEventListener("click", function () {
      var sent = sendToBot({ action: "verify" }, $("regDoneResult"));
      if (sent) { var r = $("regDoneResult"); if (r) r.textContent = t("profile_verify_open"); }
    });
    var home = $("regDoneHomeBtn");
    if (home) home.addEventListener("click", function () { showTab("home"); });
    var gc1 = $("topupGateCheck"), gc2 = $("createGateCheck");
    if (gc1) gc1.addEventListener("click", function () { sendToBot({ action: "profile" }, $("topupGateResult")); });
    if (gc2) gc2.addEventListener("click", function () { sendToBot({ action: "profile" }, $("createGateResult")); });
    var wc = $("regWelcomeCreate");
    if (wc) wc.addEventListener("click", function () { hideWelcome(); showTab("register"); });
    var wb = $("regWelcomeBrowse");
    if (wb) wb.addEventListener("click", hideWelcome);
    var wx = $("regWelcomeClose");
    if (wx) wx.addEventListener("click", hideWelcome);
  }
  function hideWelcome() {
    var w = $("regWelcome");
    if (w) w.classList.add("hidden");
    try { if (window.localStorage) window.localStorage.setItem("yuanswap_welcomed", "1"); } catch (e) {}
  }
  function maybeShowWelcome() {
    var seen = false;
    try { seen = !!(window.localStorage && window.localStorage.getItem("yuanswap_welcomed")); } catch (e) {}
    var w = $("regWelcome");
    if (w && !seen) w.classList.remove("hidden");
  }

  /* ---------- refresh / rates ---------- */
  function bindRefresh() {
    var rb = $("refreshBtn");
    if (rb) rb.addEventListener("click", function () {
      refreshApp();
      var r = $("refreshResult");
      if (r) r.textContent = t("refresh_done");
    });
    var rates = $("ratesInBotBtn");
    if (rates) rates.addEventListener("click", function () {
      openBotChat($("refreshResult"));
    });
  }

  /* ---------- home-screen (Mini Apps 2.0) ---------- */
  var homeScreenAdded = false;
  function checkHomeScreenStatus() {
    var btn = $("moreHomeBtn");
    if (!btn) return;
    if (tg.checkHomeScreenStatus && typeof tg.checkHomeScreenStatus === "function") {
      try {
        tg.checkHomeScreenStatus(function (status) {
          if (status === "added") {
            homeScreenAdded = true;
            btn.classList.add("hidden");
            var r = $("homeScreenResult"); if (r) r.textContent = t("homescreen_added");
          }
        });
      } catch (e) {}
    }
  }
  function bindHomeScreen() {
    var btn = $("moreHomeBtn");
    if (!btn) return;
    btn.addEventListener("click", function () {
      var r = $("homeScreenResult");
      if (tg.addToHomeScreen && typeof tg.addToHomeScreen === "function") {
        try { tg.addToHomeScreen(); return; } catch (e) {}
      }
      if (r) r.textContent = t("homescreen_unsupported");
    });
  }

  /* ---------- motion (guarded: reduced motion / low-end) ---------- */
  function initMarquee() {
    if (prefersReducedMotion) return;
    var tr = $("marqueeTrack");
    if (!tr) return;
    var g = tr.querySelector(".marquee-group");
    if (g) tr.appendChild(g.cloneNode(true));
  }
  function initHeroTilt() {
    if (prefersReducedMotion || isLowEnd) return;
    var hero = document.querySelector(".hero");
    if (!hero) return;
    hero.addEventListener("pointermove", function (e) {
      var r = hero.getBoundingClientRect();
      var dx = (e.clientX - r.left) / r.width - 0.5;
      var dy = (e.clientY - r.top) / r.height - 0.5;
      hero.querySelectorAll(".coin").forEach(function (c) {
        var depth = parseFloat(c.getAttribute("data-depth") || "20");
        c.style.transform = "translate(" + (dx * depth) + "px," + (dy * depth) + "px)";
      });
    });
    hero.addEventListener("pointerleave", function () {
      hero.querySelectorAll(".coin").forEach(function (c) { c.style.transform = ""; });
    });
  }
  function initReveal() {
    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      document.querySelectorAll(".card").forEach(function (c) { c.classList.add("visible"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("visible"); io.unobserve(en.target); } });
    }, { threshold: 0.08 });
    document.querySelectorAll(".card").forEach(function (c) { io.observe(c); });
  }
  function bindMoreSheetSwipe() {
    var sh = $("moreSheet");
    if (!sh) return;
    var startY = 0;
    sh.addEventListener("touchstart", function (e) { startY = e.touches[0].clientY; }, { passive: true });
    sh.addEventListener("touchmove", function (e) {
      if (e.touches[0].clientY - startY > 70) closeMore();
    }, { passive: true });
  }

  /* ---------- init ---------- */
  function init() {
    bindWallet(); bindConverter(); bindRails(); bindTopup();
    bindAlipayService();
    bindVisaService();
    bindQr("alipayScanBtn", "alipayUploadBtn", "alipayQrScan", "alipayQrUpload", "alipayQrPreview", "alipayQrImg", "alipayQrNote", "alipay");
    bindQr("wechatScanBtn", "wechatUploadBtn", "wechatQrScan", "wechatQrUpload", "wechatQrPreview", "wechatQrImg", "wechatQrNote", "wechat");
    bindMarket(); bindCreate(); bindOrders(); bindAgents(); bindProfile(); bindFeed();
    bindRegistration(); bindRefresh(); bindHomeScreen(); bindMoreSheetSwipe();
    placeInput(); setRail("alipay"); setPayCurrency("DZD");
    applyLang();
    var params = new URLSearchParams(location.search);
    var startParam = (tg.initDataUnsafe && tg.initDataUnsafe.start_param) || "";
    if (params.get("reg") === "done" || startParam === "reg_done") {
      showTab("register");
      var done = $("regStepDone");
      if (done) done.classList.remove("hidden");
    }
    maybeShowWelcome();
    initMarquee(); initHeroTilt(); initReveal(); checkHomeScreenStatus();
    requestAnimationFrame(updateNavPill);
    window.addEventListener("resize", updateNavPill);
  }
  init();
})();
