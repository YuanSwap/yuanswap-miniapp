/* YuanSwap admin control panel — v9.
   Static page, bot-as-backend: all data arrives as a snapshot in the
   URL fragment (#s= base64url JSON, sent by the bot); every action
   goes to the bot via tg.sendData and the bot confirms + sends a fresh
   snapshot link in chat. sendData closes the WebApp, so after any
   action the admin continues in the bot chat.
   Owner-gated: the Telegram user id must match the snapshot owner
   (snap.owner, set by the bot — never hardcoded here). The
   client-side gate is UI only — the bot re-checks the owner id on
   every action.
   No secrets, no payment details, no verification photos ever render
   here. No demo/trial wording. No green text. */
(function () {
  "use strict";

  var BOT_URL = "https://t.me/YuanSwapbot";
  var REJECT_REASONS = ["blurry", "cropped", "expired", "mismatch", "incomplete"];

  var STRINGS = {
    ar: {
      admin_badge: "لوحة تحكم admin",
      gate_title: "لوحة تحكم admin",
      gate_need_tg: "هذه اللوحة لصاحب الموقع فقط. افتحها من زر «فتح YuanSwap» داخل بوت @YuanSwapbot، أو من رابط اللوحة الذي يرسله البوت في المحادثة.",
      gate_denied: "هذا الحساب ليس حساب admin. هذه اللوحة لصاحب الموقع فقط.",
      gate_no_data: "لا توجد بيانات بعد. اضغط «طلب البيانات» وسيرسل لك البوت رابطاً جديداً بالبيانات المحدّثة في المحادثة.",
      gate_note: "لا توجد هنا أي بيانات حساسة، ولا كلمات سر، ولا تفاصيل دفع — كل الإجراءات تتم في البوت.",
      request_data: "طلب البيانات",
      refresh: "تحديث البيانات",
      tab_overview: "نظرة عامة", tab_orders: "الطلبيات", tab_wallet: "المحفظة",
      tab_verify: "التوثيق", tab_members: "الأعضاء", tab_audit: "السجل",
      tab_alipay: "حسابات Alipay",
      snap_from: "البيانات من ",
      snap_stale: " (قديمة — حدّثها من زر التحديث)",
      stat_users: "الأعضاء", stat_orders: "الطلبيات", stat_completed: "مكتملة",
      stat_pending: "معلّقة", stat_trials: "أول طلب مجاني", stat_cny: "يوان مكتمل",
      stat_dzd: "دج مكتمل", stat_ads: "إعلانات P2P", stat_escrow_open: "ضمان مفتوح",
      stat_escrow_held: "دج في الضمان", stat_float: "أموال العملاء (دج)",
      stat_verify_p: "توثيق معلّق", stat_verify_a: "توثيق مقبول", stat_verify_r: "توثيق مرفوض",
      stat_wallet_p: "طلبات محفظة معلّقة", stat_refq: "إحالات معلّقة",
      stat_banned: "محظورون", stat_alipay_p: "طلبات Alipay معلّقة",
      rates_title: "الأسعار (سعر الشركة)",
      rates_body: "أقل من ¥1,000: 40.80 دج/¥ · من ¥1,000 إلى ¥4,999: 40.50 دج/¥ · ¥5,000 فأكثر: 40.30 دج/¥. الحد الأقصى ¥5,000 للطلب، 200,000 دج/يوم. أول طلب مجاني = ¥1 لكل إحالة.",
      how_title: "كيف تعمل اللوحة؟",
      how_body: "البيانات في هذه الصفحة لقطة من البوت وقت إرسال الرابط. كل زر يرسل الأمر إلى البوت، والبوت ينفّذه ويرسل لك تأكيداً ورابطاً جديداً بالبيانات المحدّثة في المحادثة. لا شيء يُحفظ في هذه الصفحة.",
      orders_pending: "طلبيات معلّقة", orders_recent: "آخر الطلبيات المنتهية",
      wallet_pending: "طلبات إيداع وسحب معلّقة",
      refq_title: "رصيد إحالات معلّق (¥1 لكل إحالة)",
      verify_pending: "طلبات توثيق معلّقة",
      verify_note: "صور الهوية تُعرض في محادثة البوت فقط (أمر /admin) — لا تظهر هنا أبداً.",
      members_title: "الأعضاء", members_search: "ابحث بالاسم أو رقم المستخدم…",
      members_total: "المجموع",
      addbal_title: "إضافة رصيد إلى حساب",
      addbal_user: "رقم المستخدم (Telegram id)",
      addbal_currency: "العملة", addbal_amount: "المبلغ (سالب للتصحيح/الخصم)",
      addbal_reason: "السبب (مطلوب، 3–200 حرف)",
      addbal_reason_ph: "مثال: إيداع مؤكد من كشف الحساب",
      addbal_submit: "إضافة الرصيد",
      audit_title: "سجل إجراءات admin (آخر 15)",
      empty: "لا شيء هنا.",
      accept: "قبول", decline: "رفض", confirm_pay: "تأكيد الدفع", complete: "إكمال",
      confirm: "تأكيد", reject: "رفض", approve: "موافقة",
      details: "التفاصيل", add_balance: "إضافة رصيد",
      ban: "حظر", unban: "إزالة الحظر", mark_verified: "توثيق المستخدم",
      contact: "مراسلة المستخدم",
      user: "المستخدم", status: "الحالة", created: "أُنشئ",
      order: "طلب", amount: "المبلغ", currency: "العملة", method: "الطريقة",
      rail: "القناة", rate: "السعر",
      st_pending: "معلّق", st_accepted: "مقبول", st_proof_sent: "إثبات مُرسل",
      st_paid: "مدفوع", st_completed: "مكتمل", st_declined: "مرفوض",
      st_cancelled: "ملغي", st_approved: "مقبول", st_rejected: "مرفوض",
      badge_banned: "محظور", badge_verified: "موثّق",
      badge_free: "أول طلب مجاني", badge_wallet: "من المحفظة",
      kind_deposit: "إيداع", kind_withdraw: "سحب", kind_usdt: "إيداع USDT",
      reg_yes: "مسجّل", reg_no: "غير مسجّل",
      ref_code: "كود الإحالة", invited: "دعا",
      alipay_title: "طلبات فتح حساب Alipay",
      alipay_note: "العميل يطلب فتح حساب Alipay عن طريق admin. راجع بياناته، ثم وافق أو ارفض، وأكمل الطلب بعد فتح الحساب وإرسال بياناته للعميل.",
      alipay_name: "الاسم", alipay_phone: "الهاتف", alipay_wechat: "WeChat",
      alipay_cnote: "ملاحظة العميل", alipay_admin_notes: "ملاحظات admin",
      alipay_add_note: "أضف ملاحظة", alipay_note_ph: "ملاحظة تُحفظ مع الطلب…",
      alipay_approve: "موافقة", alipay_complete: "إكمال (تم فتح الحساب)",
      alipay_reject: "رفض",
      confirm_ban: "حظر هذا المستخدم؟ لن يستطيع استعمال الموقع بعدها.",
      confirm_unban: "إزالة الحظر عن هذا المستخدم؟",
      confirm_verify: "توثيق هذا المستخدم مباشرة (بدون صور هوية)؟",
      confirm_reject: "تأكيد الرفض؟",
      confirm_addbal: "إضافة الرصيد؟ تأكد من المبلغ والعملة والسبب.",
      confirm_order: "تأكيد هذا الإجراء على الطلب؟",
      confirm_wallet: "تأكيد هذا الإجراء على طلب المحفظة؟",
      confirm_alipay: "تأكيد هذا الإجراء على طلب Alipay؟",
      sent: "تم الإرسال إلى البوت — تحقّق من المحادثة للتأكيد ورابط جديد.",
      senddata_stalled: "لم يصل الأمر إلى البوت بعد — افتح المحادثة وتحقق.",
      open_in_tg: "افتح هذه اللوحة من داخل بوت @YuanSwapbot.",
      err_amount: "المبلغ غير صحيح.",
      err_reason: "السبب مطلوب (3–200 حرف).",
      err_user: "رقم المستخدم غير صحيح.",
      footer_1: "يديره admin — الجزائر"
    },
    en: {
      admin_badge: "admin control panel",
      gate_title: "admin control panel",
      gate_need_tg: "This panel is for the site owner only. Open it from the «فتح YuanSwap» button inside the @YuanSwapbot chat, or from the panel link the bot sends in chat.",
      gate_denied: "This account is not the admin account. This panel is for the site owner only.",
      gate_no_data: "No data yet. Tap «Request data» and the bot will send you a fresh link with updated data in chat.",
      gate_note: "No sensitive data, no passwords and no payment details live here — every action runs in the bot.",
      request_data: "Request data",
      refresh: "Refresh data",
      tab_overview: "Overview", tab_orders: "Orders", tab_wallet: "Wallet",
      tab_verify: "Verification", tab_members: "Members", tab_audit: "Log",
      tab_alipay: "Alipay accounts",
      snap_from: "Data from ",
      snap_stale: " (stale — refresh it)",
      stat_users: "Members", stat_orders: "Orders", stat_completed: "Completed",
      stat_pending: "Pending", stat_trials: "Free first orders", stat_cny: "CNY completed",
      stat_dzd: "DZD completed", stat_ads: "P2P ads", stat_escrow_open: "Open escrow",
      stat_escrow_held: "DZD in escrow", stat_float: "Client funds (DZD)",
      stat_verify_p: "Verification pending", stat_verify_a: "Verification approved", stat_verify_r: "Verification rejected",
      stat_wallet_p: "Wallet requests pending", stat_refq: "Referrals pending",
      stat_banned: "Banned", stat_alipay_p: "Alipay requests pending",
      rates_title: "Prices (company rate)",
      rates_body: "Under ¥1,000: 40.80 DZD/¥ · ¥1,000–¥4,999: 40.50 DZD/¥ · ¥5,000+: 40.30 DZD/¥. Max ¥5,000 per order, 200,000 DZD/day. First free order = ¥1 per referral.",
      how_title: "How does the panel work?",
      how_body: "The data on this page is a snapshot from the bot taken when the link was sent. Every button sends the command to the bot, the bot executes it and sends you a confirmation plus a fresh link with updated data in chat. Nothing is stored on this page.",
      orders_pending: "Pending orders", orders_recent: "Recent finished orders",
      wallet_pending: "Pending deposit and withdrawal requests",
      refq_title: "Pending referral credits (¥1 per referral)",
      verify_pending: "Pending verification requests",
      verify_note: "ID photos are only shown in the bot chat (/admin) — never here.",
      members_title: "Members", members_search: "Search by name or user id…",
      members_total: "Total",
      addbal_title: "Add balance to an account",
      addbal_user: "User id (Telegram id)",
      addbal_currency: "Currency", addbal_amount: "Amount (negative to correct / deduct)",
      addbal_reason: "Reason (required, 3–200 characters)",
      addbal_reason_ph: "Example: deposit confirmed from the statement",
      addbal_submit: "Add balance",
      audit_title: "admin action log (last 15)",
      empty: "Nothing here.",
      accept: "Accept", decline: "Decline", confirm_pay: "Confirm payment", complete: "Complete",
      confirm: "Confirm", reject: "Reject", approve: "Approve",
      details: "Details", add_balance: "Add balance",
      ban: "Ban", unban: "Unban", mark_verified: "Verify user",
      contact: "Message user",
      user: "User", status: "Status", created: "Created",
      order: "Order", amount: "Amount", currency: "Currency", method: "Method",
      rail: "Rail", rate: "Rate",
      st_pending: "Pending", st_accepted: "Accepted", st_proof_sent: "Proof sent",
      st_paid: "Paid", st_completed: "Completed", st_declined: "Declined",
      st_cancelled: "Cancelled", st_approved: "Approved", st_rejected: "Rejected",
      badge_banned: "Banned", badge_verified: "Verified",
      badge_free: "Free first order", badge_wallet: "From wallet",
      kind_deposit: "Deposit", kind_withdraw: "Withdrawal", kind_usdt: "USDT deposit",
      reg_yes: "Registered", reg_no: "Not registered",
      ref_code: "Referral code", invited: "Invited",
      alipay_title: "Alipay account requests",
      alipay_note: "The client asks the admin to open an Alipay account for them. Review their details, approve or reject, and complete the request after opening the account and sending its details to the client.",
      alipay_name: "Name", alipay_phone: "Phone", alipay_wechat: "WeChat",
      alipay_cnote: "Client note", alipay_admin_notes: "admin notes",
      alipay_add_note: "Add note", alipay_note_ph: "A note saved with the request…",
      alipay_approve: "Approve", alipay_complete: "Complete (account opened)",
      alipay_reject: "Reject",
      confirm_ban: "Ban this user? They will no longer be able to use the site.",
      confirm_unban: "Unban this user?",
      confirm_verify: "Verify this user directly (without ID photos)?",
      confirm_reject: "Confirm the rejection?",
      confirm_addbal: "Add the balance? Double-check the amount, currency and reason.",
      confirm_order: "Confirm this action on the order?",
      confirm_wallet: "Confirm this action on the wallet request?",
      confirm_alipay: "Confirm this action on the Alipay request?",
      sent: "Sent to the bot — check the chat for the confirmation and a fresh link.",
      senddata_stalled: "The command has not reached the bot yet — open the chat and check.",
      open_in_tg: "Open this panel from inside the @YuanSwapbot.",
      err_amount: "The amount is not valid.",
      err_reason: "A reason is required (3–200 characters).",
      err_user: "The user id is not valid.",
      footer_1: "Run by admin — Algeria"
    },
    fr: {
      admin_badge: "panneau de contrôle admin",
      gate_title: "panneau de contrôle admin",
      gate_need_tg: "Ce panneau est réservé au propriétaire du site. Ouvre-le depuis le bouton «فتح YuanSwap» dans le bot @YuanSwapbot, ou depuis le lien que le bot envoie dans la conversation.",
      gate_denied: "Ce compte n'est pas le compte admin. Ce panneau est réservé au propriétaire du site.",
      gate_no_data: "Aucune donnée pour l'instant. Touche « Demander les données » et le bot t'enverra un nouveau lien avec les données à jour dans la conversation.",
      gate_note: "Aucune donnée sensible, aucun mot de passe et aucun détail de paiement ici — chaque action passe par le bot.",
      request_data: "Demander les données",
      refresh: "Actualiser les données",
      tab_overview: "Aperçu", tab_orders: "Commandes", tab_wallet: "Portefeuille",
      tab_verify: "Vérification", tab_members: "Membres", tab_audit: "Journal",
      tab_alipay: "Comptes Alipay",
      snap_from: "Données de ",
      snap_stale: " (anciennes — actualise-les)",
      stat_users: "Membres", stat_orders: "Commandes", stat_completed: "Terminées",
      stat_pending: "En attente", stat_trials: "Premières commandes gratuites", stat_cny: "CNY terminés",
      stat_dzd: "DZD terminés", stat_ads: "Annonces P2P", stat_escrow_open: "Séquestre ouvert",
      stat_escrow_held: "DZD en séquestre", stat_float: "Fonds des clients (DZD)",
      stat_verify_p: "Vérification en attente", stat_verify_a: "Vérification approuvée", stat_verify_r: "Vérification refusée",
      stat_wallet_p: "Demandes de portefeuille en attente", stat_refq: "Parrainages en attente",
      stat_banned: "Bannis", stat_alipay_p: "Demandes Alipay en attente",
      rates_title: "Tarifs (tarif de l'entreprise)",
      rates_body: "Moins de ¥1 000 : 40,80 DZD/¥ · ¥1 000–¥4 999 : 40,50 DZD/¥ · ¥5 000+ : 40,30 DZD/¥. Max ¥5 000 par commande, 200 000 DZD/jour. Première commande gratuite = ¥1 par parrainage.",
      how_title: "Comment fonctionne le panneau ?",
      how_body: "Les données de cette page sont un instantané du bot pris au moment de l'envoi du lien. Chaque bouton envoie la commande au bot, le bot l'exécute et t'envoie une confirmation plus un nouveau lien avec les données à jour dans la conversation. Rien n'est stocké sur cette page.",
      orders_pending: "Commandes en attente", orders_recent: "Dernières commandes terminées",
      wallet_pending: "Demandes de dépôt et de retrait en attente",
      refq_title: "Crédits de parrainage en attente (¥1 par parrainage)",
      verify_pending: "Demandes de vérification en attente",
      verify_note: "Les photos d'identité ne s'affichent que dans la conversation du bot (/admin) — jamais ici.",
      members_title: "Membres", members_search: "Rechercher par nom ou id…",
      members_total: "Total",
      addbal_title: "Ajouter un solde à un compte",
      addbal_user: "Id de l'utilisateur (Telegram id)",
      addbal_currency: "Devise", addbal_amount: "Montant (négatif pour corriger / déduire)",
      addbal_reason: "Motif (obligatoire, 3–200 caractères)",
      addbal_reason_ph: "Exemple : dépôt confirmé sur le relevé",
      addbal_submit: "Ajouter le solde",
      audit_title: "Journal des actions admin (15 dernières)",
      empty: "Rien ici.",
      accept: "Accepter", decline: "Refuser", confirm_pay: "Confirmer le paiement", complete: "Terminer",
      confirm: "Confirmer", reject: "Refuser", approve: "Approuver",
      details: "Détails", add_balance: "Ajouter un solde",
      ban: "Bannir", unban: "Lever le ban", mark_verified: "Vérifier l'utilisateur",
      contact: "Contacter l'utilisateur",
      user: "Utilisateur", status: "Statut", created: "Créée",
      order: "Commande", amount: "Montant", currency: "Devise", method: "Méthode",
      rail: "Canal", rate: "Taux",
      st_pending: "En attente", st_accepted: "Acceptée", st_proof_sent: "Preuve envoyée",
      st_paid: "Payée", st_completed: "Terminée", st_declined: "Refusée",
      st_cancelled: "Annulée", st_approved: "Approuvée", st_rejected: "Refusée",
      badge_banned: "Banni", badge_verified: "Vérifié",
      badge_free: "Première commande gratuite", badge_wallet: "Depuis le portefeuille",
      kind_deposit: "Dépôt", kind_withdraw: "Retrait", kind_usdt: "Dépôt USDT",
      reg_yes: "Inscrit", reg_no: "Non inscrit",
      ref_code: "Code de parrainage", invited: "Invités",
      alipay_title: "Demandes d'ouverture de compte Alipay",
      alipay_note: "Le client demande à l'admin d'ouvrir un compte Alipay pour lui. Vérifie ses informations, approuve ou refuse, puis termine la demande après avoir ouvert le compte et envoyé ses détails au client.",
      alipay_name: "Nom", alipay_phone: "Téléphone", alipay_wechat: "WeChat",
      alipay_cnote: "Note du client", alipay_admin_notes: "Notes de l'admin",
      alipay_add_note: "Ajouter une note", alipay_note_ph: "Une note enregistrée avec la demande…",
      alipay_approve: "Approuver", alipay_complete: "Terminer (compte ouvert)",
      alipay_reject: "Refuser",
      confirm_ban: "Bannir cet utilisateur ? Il ne pourra plus utiliser le site.",
      confirm_unban: "Lever le ban de cet utilisateur ?",
      confirm_verify: "Vérifier cet utilisateur directement (sans photos d'identité) ?",
      confirm_reject: "Confirmer le refus ?",
      confirm_addbal: "Ajouter le solde ? Vérifie le montant, la devise et le motif.",
      confirm_order: "Confirmer cette action sur la commande ?",
      confirm_wallet: "Confirmer cette action sur la demande de portefeuille ?",
      confirm_alipay: "Confirmer cette action sur la demande Alipay ?",
      sent: "Envoyé au bot — vérifie la conversation pour la confirmation et un nouveau lien.",
      senddata_stalled: "La commande n'a pas encore atteint le bot — ouvre la conversation et vérifie.",
      open_in_tg: "Ouvre ce panneau depuis le bot @YuanSwapbot.",
      err_amount: "Le montant n'est pas valide.",
      err_reason: "Un motif est requis (3–200 caractères).",
      err_user: "L'id de l'utilisateur n'est pas valide.",
      footer_1: "Géré par admin — Algérie"
    }
  };

  var REASON_LABELS = {
    ar: { blurry: "ضبابية", cropped: "مقصوصة", expired: "منتهية", mismatch: "غير مطابقة", incomplete: "ناقصة" },
    en: { blurry: "Blurry", cropped: "Cropped", expired: "Expired", mismatch: "Mismatch", incomplete: "Incomplete" },
    fr: { blurry: "Floue", cropped: "Rognée", expired: "Expirée", mismatch: "Incohérente", incomplete: "Incomplète" }
  };

  var LANG = "ar";
  var SNAP = null;

  var tg = (window.Telegram && window.Telegram.WebApp) || null;

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function fmt(n, d) {
    if (n == null || isNaN(n)) return "—";
    return Number(n).toLocaleString("en-US", { minimumFractionDigits: (d == null ? 2 : d), maximumFractionDigits: (d == null ? 2 : d) });
  }
  function t(key) { return (STRINGS[LANG] && STRINGS[LANG][key]) || STRINGS.ar[key] || key; }
  function st(key) { return t("st_" + key) || key; }

  function isInTelegram() {
    return !!(tg && tg.initDataUnsafe && tg.initDataUnsafe.user && tg.initDataUnsafe.user.id);
  }
  function tgUser() {
    return (tg && tg.initDataUnsafe && tg.initDataUnsafe.user) || null;
  }

  /* ---------- ONE loud-fail handoff (same pattern as the user app) ---------- */
  function openBotNotice(outEl) {
    var opened = null;
    try { opened = window.open(BOT_URL, "_blank"); } catch (e) {}
    if (outEl) {
      if (opened) {
        outEl.innerHTML = esc(t("open_in_tg")) + ' <a href="' + BOT_URL + '" target="_blank" rel="noopener">@YuanSwapbot</a>';
      } else {
        outEl.innerHTML = esc(t("senddata_stalled")) + ' <a href="' + BOT_URL + '" target="_blank" rel="noopener">@YuanSwapbot</a>';
      }
    }
    return !!opened;
  }
  function armSendWatchdog(outEl) {
    /* A successful sendData closes the WebApp, so this timer never
       fires. If the app is still open after 3 s, the launch path did
       not deliver the message — say so loudly instead of a dead screen. */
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
        if (outEl) outEl.textContent = t("sent");
        return true;
      } catch (e) { /* fall through to the loud degrade below */ }
    }
    openBotNotice(outEl);
    return false;
  }

  /* ---------- snapshot (bot -> panel, URL fragment) ---------- */
  function parseSnapshot() {
    var m = (location.hash || "").match(/#s=([A-Za-z0-9\-_]+)/);
    if (!m) return null;
    try {
      var b64 = m[1].replace(/-/g, "+").replace(/_/g, "/");
      while (b64.length % 4) b64 += "=";
      var json = decodeURIComponent(escape(window.atob(b64)));
      var data = JSON.parse(json);
      if (!data || data.v !== 9) return null;
      /* v9.1 P-4a: snapshots older than 60 minutes must NOT render —
         the owner requests a fresh link from the bot instead (the
         "request a fresh link" state). A missing or unparsable
         timestamp is refused too: never trust the fragment blindly. */
      var at = Date.parse((data.at || "").replace(" UTC", "Z"));
      if (isNaN(at) || Date.now() - at > 60 * 60 * 1000) return null;
      return data;
    } catch (e) { return null; }
  }

  /* ---------- i18n ---------- */
  function applyI18n() {
    document.documentElement.lang = LANG;
    document.documentElement.dir = (LANG === "ar") ? "rtl" : "ltr";
    var els = document.querySelectorAll("[data-i18n]");
    for (var i = 0; i < els.length; i++) {
      els[i].textContent = t(els[i].getAttribute("data-i18n"));
    }
    var phs = document.querySelectorAll("[data-i18n-ph]");
    for (var j = 0; j < phs.length; j++) {
      phs[j].setAttribute("placeholder", t(phs[j].getAttribute("data-i18n-ph")));
    }
    var btns = document.querySelectorAll(".lang-btn");
    for (var k = 0; k < btns.length; k++) {
      btns[k].classList.toggle("active", btns[k].getAttribute("data-lang") === LANG);
    }
  }
  function setLang(lg) {
    if (!STRINGS[lg]) return;
    LANG = lg;
    applyI18n();
    if (SNAP) renderAll();
  }

  /* ---------- rendering ---------- */
  function badge(text, cls) {
    return '<span class="badge' + (cls ? " " + cls : "") + '">' + esc(text) + "</span>";
  }
  function emptyHtml() { return '<p class="empty">' + esc(t("empty")) + "</p>"; }

  function statCard(label, value) {
    return '<div class="stat"><div class="label">' + esc(label) + '</div><div class="value">' + esc(value) + "</div></div>";
  }

  function renderStats() {
    var s = SNAP.stats || {};
    var v = s.verify || {};
    var html = "";
    html += statCard(t("stat_users"), fmt(s.users, 0));
    html += statCard(t("stat_orders"), fmt(s.orders, 0));
    html += statCard(t("stat_completed"), fmt(s.completed, 0));
    html += statCard(t("stat_pending"), fmt(s.pending, 0));
    html += statCard(t("stat_trials"), fmt(s.trials, 0));
    html += statCard(t("stat_cny"), "¥" + fmt(s.total_cny));
    html += statCard(t("stat_dzd"), fmt(s.total_dzd) + " DZD");
    html += statCard(t("stat_ads"), fmt(s.ads, 0));
    html += statCard(t("stat_escrow_open"), fmt(s.escrow_open, 0));
    html += statCard(t("stat_escrow_held"), fmt(s.escrow_held_dzd) + " DZD");
    html += statCard(t("stat_float"), fmt(s.float_dzd) + " DZD");
    html += statCard(t("stat_verify_p"), fmt(v.pending, 0));
    html += statCard(t("stat_verify_a"), fmt(v.approved, 0));
    html += statCard(t("stat_verify_r"), fmt(v.rejected, 0));
    html += statCard(t("stat_wallet_p"), fmt(s.wallet_pending, 0));
    html += statCard(t("stat_refq"), fmt(s.referral_queue, 0));
    html += statCard(t("stat_banned"), fmt(s.banned, 0));
    html += statCard(t("stat_alipay_p"), fmt(s.alipay_pending, 0));
    $("stats").innerHTML = html;
    var at = SNAP.at || "";
    var stale = "";
    if (at) {
      var mins = Math.round((Date.now() - Date.parse(at.replace(" UTC", "Z"))) / 60000);
      if (!isNaN(mins) && mins >= 10) stale = t("snap_stale");
    }
    $("snap-info").textContent = t("snap_from") + at + stale;
  }

  function orderButtons(o) {
    var id = o[0], status = o[7], trial = o[9], wallet = o[10];
    var b = "";
    if (status === "pending") {
      b += '<button type="button" class="btn btn-gold" data-act="admin_order_accept" data-id="' + esc(id) + '">' + esc(t("accept")) + "</button>";
      b += '<button type="button" class="btn btn-danger" data-act="admin_order_decline" data-id="' + esc(id) + '">' + esc(t("decline")) + "</button>";
    } else if (status === "accepted") {
      b += '<button type="button" class="btn btn-gold" data-act="admin_order_confirm_pay" data-id="' + esc(id) + '">' + esc(t("confirm_pay")) + "</button>";
      if (trial || wallet) {
        b += '<button type="button" class="btn" data-act="admin_order_complete" data-id="' + esc(id) + '">' + esc(t("complete")) + "</button>";
      }
    } else if (status === "proof_sent") {
      b += '<button type="button" class="btn btn-gold" data-act="admin_order_confirm_pay" data-id="' + esc(id) + '">' + esc(t("confirm_pay")) + "</button>";
    } else if (status === "paid") {
      b += '<button type="button" class="btn btn-gold" data-act="admin_order_complete" data-id="' + esc(id) + '">' + esc(t("complete")) + "</button>";
    }
    return b;
  }

  function renderOrders() {
    var list = SNAP.orders || [];
    var html = "";
    if (!list.length) html = emptyHtml();
    list.forEach(function (o) {
      html += '<div class="row"><div class="title">' + esc(o[0]) + " " + badge(st(o[7]), o[7] === "pending" ? "gold" : "") + "</div>"
        + '<div class="meta">' + esc(t("user")) + ": " + esc(o[2]) + " (" + esc(o[1]) + ") · "
        + "¥" + fmt(o[3]) + " · " + fmt(o[4]) + " DZD · " + esc(t("rate")) + " " + fmt(o[5]) + " · "
        + esc(t("rail")) + ": " + esc(o[6]) + " · " + esc(o[8])
        + (o[9] ? " " + badge(t("badge_free"), "gold") : "") + (o[10] ? " " + badge(t("badge_wallet"), "") : "")
        + "<br>" + esc(t("created")) + ": " + esc(o[11]) + "</div>"
        + '<div class="actions">' + orderButtons(o) + "</div></div>";
    });
    $("orders-list").innerHTML = html;
    var rec = SNAP.recent || [];
    var rh = "";
    if (!rec.length) rh = emptyHtml();
    rec.forEach(function (o) {
      rh += '<div class="row"><div class="title">' + esc(o[0]) + " " + badge(st(o[6]), o[6] === "completed" ? "gold" : (o[6] === "declined" ? "red" : "")) + "</div>"
        + '<div class="meta">' + esc(o[2]) + " (" + esc(o[1]) + ") · ¥" + fmt(o[3]) + " · " + fmt(o[4]) + " DZD · " + esc(o[5]) + "<br>" + esc(o[7]) + "</div></div>";
    });
    $("orders-recent").innerHTML = rh;
  }

  function renderWallet() {
    var list = SNAP.wallet || [];
    var html = "";
    if (!list.length) html = emptyHtml();
    list.forEach(function (e) {
      var kindLabel = e[3] === "withdrawal_request" ? t("kind_withdraw")
        : (e[3] === "usdt_deposit" ? t("kind_usdt") : t("kind_deposit"));
      html += '<div class="row"><div class="title">' + esc(kindLabel) + " " + esc(e[0]) + "</div>"
        + '<div class="meta">' + esc(t("user")) + ": " + esc(e[2]) + " (" + esc(e[1]) + ") · "
        + esc(t("amount")) + ": " + fmt(e[4]) + " " + esc(e[5]) + " · "
        + esc(t("method")) + ": " + esc(e[6]) + "<br>" + esc(e[7]) + "</div>"
        + '<div class="actions">'
        + '<button type="button" class="btn btn-gold" data-act="admin_wallet_confirm" data-id="' + esc(e[0]) + '">' + esc(t("confirm")) + "</button>"
        + '<button type="button" class="btn btn-danger" data-act="admin_wallet_reject" data-id="' + esc(e[0]) + '">' + esc(t("reject")) + "</button>"
        + "</div></div>";
    });
    $("wallet-list").innerHTML = html;
    var q = SNAP.refq || [];
    var qh = "";
    if (!q.length) qh = emptyHtml();
    q.forEach(function (e) {
      qh += '<div class="row"><div class="title">' + esc(e[0]) + "</div>"
        + '<div class="meta">' + esc(t("user")) + ": " + esc(e[2]) + " (" + esc(e[1]) + ") · ref user " + esc(e[3]) + "<br>" + esc(e[4]) + "</div>"
        + '<div class="actions">'
        + '<button type="button" class="btn btn-gold" data-act="admin_referral_approve" data-id="' + esc(e[0]) + '">' + esc(t("approve")) + "</button>"
        + '<button type="button" class="btn btn-danger" data-act="admin_referral_reject" data-id="' + esc(e[0]) + '">' + esc(t("reject")) + "</button>"
        + "</div></div>";
    });
    $("refq-list").innerHTML = qh;
  }

  function renderVerify() {
    var list = SNAP.verify || [];
    var html = "";
    if (!list.length) html = emptyHtml();
    list.forEach(function (v) {
      var opts = REJECT_REASONS.map(function (r) {
        return '<option value="' + r + '">' + esc((REASON_LABELS[LANG] || REASON_LABELS.ar)[r]) + "</option>";
      }).join("");
      html += '<div class="row"><div class="title">' + esc(v[1]) + " (" + esc(v[0]) + ") " + badge(t("st_pending"), "gold") + "</div>"
        + '<div class="meta">' + esc(t("created")) + ": " + esc(v[2]) + "</div>"
        + '<div class="actions">'
        + '<button type="button" class="btn btn-gold" data-act="admin_verify_approve" data-id="' + esc(v[0]) + '">' + esc(t("approve")) + "</button>"
        + '<select class="input reason-sel" data-uid="' + esc(v[0]) + '" style="max-width:170px">' + opts + "</select>"
        + '<button type="button" class="btn btn-danger" data-act="admin_verify_reject" data-id="' + esc(v[0]) + '">' + esc(t("reject")) + "</button>"
        + "</div></div>";
    });
    $("verify-list").innerHTML = html;
  }

  function renderMembers() {
    var q = ($("member-filter").value || "").toLowerCase();
    var list = SNAP.members || [];
    var shown = 0;
    var html = "";
    list.forEach(function (m) {
      var hay = String(m[0]) + " " + String(m[1]).toLowerCase();
      if (q && hay.indexOf(q) === -1) return;
      shown++;
      var badges = "";
      if (m[11]) badges += " " + badge(t("badge_banned"), "red");
      if (m[4] === "approved") badges += " " + badge(t("badge_verified"), "gold");
      html += '<div class="row"><div class="title">' + esc(m[1]) + " (" + esc(m[0]) + ")" + badges + "</div>"
        + '<div class="meta">' + esc(m[3] ? t("reg_yes") : t("reg_no")) + " · "
        + esc(t("status")) + ": " + esc(st(m[4] === "approved" ? "approved" : (m[4] === "rejected" ? "rejected" : "pending"))) + " · "
        + "DZD " + fmt(m[5]) + " · CNY " + fmt(m[6]) + " · USDT " + fmt(m[7]) + "<br>"
        + esc(t("ref_code")) + ": " + esc(m[8]) + " · " + esc(t("invited")) + ": " + esc(m[9]) + " · " + esc(m[10]) + "</div>"
        + '<div class="actions">'
        + '<button type="button" class="btn" data-act="admin_member_detail" data-id="' + esc(m[0]) + '">' + esc(t("details")) + "</button>"
        + '<button type="button" class="btn" data-act="fill-balance" data-id="' + esc(m[0]) + '">' + esc(t("add_balance")) + "</button>"
        + (m[4] === "approved" ? "" : '<button type="button" class="btn btn-gold" data-act="admin_mark_verified" data-id="' + esc(m[0]) + '">' + esc(t("mark_verified")) + "</button>")
        + (m[11]
          ? '<button type="button" class="btn" data-act="admin_unban" data-id="' + esc(m[0]) + '">' + esc(t("unban")) + "</button>"
          : '<button type="button" class="btn btn-danger" data-act="admin_ban" data-id="' + esc(m[0]) + '">' + esc(t("ban")) + "</button>")
        + "</div></div>";
    });
    if (!shown) html = emptyHtml();
    $("members-list").innerHTML = html
      + '<p class="muted">' + esc(t("members_total")) + ": " + esc(SNAP.members_total || list.length) + "</p>";
  }

  function renderAlipay() {
    var list = SNAP.alipay || [];
    var html = "";
    if (!list.length) html = emptyHtml();
    list.forEach(function (r) {
      var notes = (r[8] || []).map(function (n) {
        return "<div>• " + esc(n[0]) + " — " + esc(n[1]) + "</div>";
      }).join("");
      var b = "";
      if (r[6] === "pending") {
        b += '<button type="button" class="btn btn-gold" data-act="admin_alipay_approve" data-id="' + esc(r[0]) + '">' + esc(t("alipay_approve")) + "</button>";
        b += '<button type="button" class="btn btn-danger" data-act="admin_alipay_reject" data-id="' + esc(r[0]) + '">' + esc(t("alipay_reject")) + "</button>";
      } else if (r[6] === "approved") {
        b += '<button type="button" class="btn btn-gold" data-act="admin_alipay_complete" data-id="' + esc(r[0]) + '">' + esc(t("alipay_complete")) + "</button>";
        b += '<button type="button" class="btn btn-danger" data-act="admin_alipay_reject" data-id="' + esc(r[0]) + '">' + esc(t("alipay_reject")) + "</button>";
      }
      html += '<div class="row"><div class="title">' + esc(r[0]) + " " + badge(st(r[6]), r[6] === "pending" ? "gold" : (r[6] === "rejected" ? "red" : "")) + "</div>"
        + '<div class="meta">' + esc(t("user")) + ": " + esc(r[2]) + " (" + esc(r[1]) + ") · "
        + '<a href="tg://user?id=' + esc(r[1]) + '">' + esc(t("contact")) + "</a><br>"
        + esc(t("alipay_name")) + ": " + esc(r[2]) + " · " + esc(t("alipay_phone")) + ": " + esc(r[3])
        + (r[4] ? " · " + esc(t("alipay_wechat")) + ": " + esc(r[4]) : "")
        + (r[5] ? "<br>" + esc(t("alipay_cnote")) + ": " + esc(r[5]) : "")
        + "<br>" + esc(t("created")) + ": " + esc(r[7]) + "</div>"
        + (notes ? '<div class="meta"><b>' + esc(t("alipay_admin_notes")) + ":</b>" + notes + "</div>" : "")
        + '<div class="actions">' + b
        + '<input type="text" class="input note-input" data-rid="' + esc(r[0]) + '" placeholder="' + esc(t("alipay_note_ph")) + '" style="max-width:220px">'
        + '<button type="button" class="btn" data-act="admin_alipay_note" data-id="' + esc(r[0]) + '">' + esc(t("alipay_add_note")) + "</button>"
        + "</div></div>";
    });
    $("alipay-list").innerHTML = html;
  }

  function renderAudit() {
    var list = SNAP.audit || [];
    var html = "";
    if (!list.length) html = emptyHtml();
    list.forEach(function (a) {
      html += '<div class="row"><div class="meta"><b>' + esc(a[1]) + "</b> · " + esc(a[2])
        + "<br>" + esc(a[0]) + (a[3] ? " — " + esc(a[3]) : "") + "</div></div>";
    });
    $("audit-list").innerHTML = html;
  }

  function renderTabCounts() {
    var counts = {
      orders: (SNAP.orders || []).length,
      wallet: (SNAP.wallet || []).length + (SNAP.refq || []).length,
      verify: (SNAP.verify || []).length,
      alipay: (SNAP.alipay || []).filter(function (r) { return r[6] === "pending"; }).length,
      members: 0, audit: 0, overview: 0
    };
    var tabs = document.querySelectorAll(".tab");
    tabs.forEach(function (tab) {
      var key = tab.getAttribute("data-tab");
      var base = t("tab_" + key);
      var n = counts[key] || 0;
      tab.innerHTML = esc(base) + (n ? '<span class="count">' + n + "</span>" : "");
    });
  }

  function renderAll() {
    renderStats();
    renderOrders();
    renderWallet();
    renderVerify();
    renderMembers();
    renderAlipay();
    renderAudit();
    renderTabCounts();
  }

  /* ---------- actions ---------- */
  function doAction(payload, confirmKey) {
    if (confirmKey && !window.confirm(t(confirmKey))) return;
    sendToBot(payload, $("out"));
  }

  function onActionButton(btn) {
    var act = btn.getAttribute("data-act");
    var id = btn.getAttribute("data-id");
    if (act === "fill-balance") {
      $("ab-user").value = id;
      switchTab("members");
      $("ab-user").focus();
      return;
    }
    var payload = { action: act };
    if (act === "admin_order_accept" || act === "admin_order_decline" ||
        act === "admin_order_confirm_pay" || act === "admin_order_complete") {
      payload.order_id = id;
      doAction(payload, "confirm_order");
    } else if (act === "admin_wallet_confirm" || act === "admin_wallet_reject" ||
               act === "admin_referral_approve" || act === "admin_referral_reject") {
      payload.entry_id = id;
      doAction(payload, act.indexOf("reject") !== -1 ? "confirm_reject" : "confirm_wallet");
    } else if (act === "admin_verify_approve") {
      payload.user_id = parseInt(id, 10);
      doAction(payload, "confirm_order");
    } else if (act === "admin_verify_reject") {
      var row = btn.closest(".row");
      var sel = row ? row.querySelector(".reason-sel") : null;
      payload.user_id = parseInt(id, 10);
      payload.reason = sel ? sel.value : "incomplete";
      doAction(payload, "confirm_reject");
    } else if (act === "admin_member_detail") {
      payload.user_id = parseInt(id, 10);
      doAction(payload, null);
    } else if (act === "admin_ban") {
      payload.user_id = parseInt(id, 10);
      doAction(payload, "confirm_ban");
    } else if (act === "admin_unban") {
      payload.user_id = parseInt(id, 10);
      doAction(payload, "confirm_unban");
    } else if (act === "admin_mark_verified") {
      payload.user_id = parseInt(id, 10);
      doAction(payload, "confirm_verify");
    } else if (act === "admin_alipay_approve" || act === "admin_alipay_complete" ||
               act === "admin_alipay_reject") {
      payload.request_id = id;
      doAction(payload, "confirm_alipay");
    } else if (act === "admin_alipay_note") {
      var rowN = btn.closest(".row");
      var inp = rowN ? rowN.querySelector(".note-input") : null;
      payload.request_id = id;
      payload.note = inp ? inp.value : "";
      if (!payload.note || payload.note.trim().length < 3) {
        $("out").textContent = t("err_reason");
        return;
      }
      doAction(payload, null);
    }
  }

  function switchTab(key) {
    var tabs = document.querySelectorAll(".tab");
    tabs.forEach(function (tab) {
      tab.classList.toggle("active", tab.getAttribute("data-tab") === key);
    });
    ["overview", "orders", "wallet", "verify", "members", "audit", "alipay"].forEach(function (k) {
      var el = $("tab-" + k);
      if (el) el.hidden = (k !== key);
    });
  }

  /* ---------- boot ---------- */
  function showGate(mode) {
    $("gate").hidden = false;
    $("panel").hidden = true;
    $("gate-text").textContent = t(mode === "denied" ? "gate_denied" : (mode === "nodata" ? "gate_no_data" : "gate_need_tg"));
    $("btn-request-data").hidden = (mode !== "nodata");
  }

  function boot() {
    if (tg && tg.ready) { try { tg.ready(); } catch (e) {} }
    try { if (tg && tg.expand) tg.expand(); } catch (e2) {}
    try { if (tg && tg.setBackgroundColor) tg.setBackgroundColor("#FBFAF7"); } catch (e3) {}

    document.querySelectorAll(".lang-btn").forEach(function (b) {
      b.addEventListener("click", function () { setLang(b.getAttribute("data-lang")); });
    });
    document.querySelectorAll(".tab").forEach(function (tab) {
      tab.addEventListener("click", function () { switchTab(tab.getAttribute("data-tab")); });
    });
    document.addEventListener("click", function (ev) {
      var btn = ev.target.closest ? ev.target.closest("[data-act]") : null;
      if (btn) onActionButton(btn);
    });
    $("member-filter").addEventListener("input", renderMembers);
    $("btn-refresh").addEventListener("click", function () {
      sendToBot({ action: "admin_get_state" }, $("out"));
    });
    $("btn-request-data").addEventListener("click", function () {
      sendToBot({ action: "admin_get_state" }, $("out"));
    });
    $("btn-add-balance").addEventListener("click", function () {
      var out = $("ab-out");
      var uid = parseInt(($("ab-user").value || "").trim(), 10);
      var amount = parseFloat(($("ab-amount").value || "").trim());
      var reason = ($("ab-reason").value || "").trim();
      if (!uid || uid <= 0) { out.textContent = t("err_user"); return; }
      if (isNaN(amount) || amount === 0 || !isFinite(amount) || Math.abs(amount) > 10000000) {
        out.textContent = t("err_amount"); return;
      }
      if (reason.length < 3 || reason.length > 200) { out.textContent = t("err_reason"); return; }
      if (!window.confirm(t("confirm_addbal"))) return;
      sendToBot({ action: "admin_add_balance", user_id: uid,
                  currency: $("ab-currency").value, amount: amount,
                  reason: reason }, out);
    });

    applyI18n();
    if (!isInTelegram()) { showGate("need_tg"); return; }
    SNAP = parseSnapshot();
    if (!SNAP) { showGate("nodata"); return; }
    /* v9.1 P-4b: the owner id comes from the snapshot (snap.owner),
       never from a hardcoded constant in this public file. */
    var user = tgUser();
    if (!user || user.id !== SNAP.owner) { showGate("denied"); return; }
    $("gate").hidden = true;
    $("panel").hidden = false;
    renderAll();
  }

  document.addEventListener("DOMContentLoaded", boot);
})();
