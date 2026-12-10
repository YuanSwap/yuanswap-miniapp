/* YuanSwap admin control panel — v22.
   Static page, bot-as-backend: all data arrives as a snapshot in the
   URL fragment (#s= base64url JSON, sent by the bot); every action
   goes to the bot via tg.sendData and the bot confirms + sends a fresh
   snapshot link in chat. sendData closes the WebApp, so after any
   action the admin continues in the bot chat.
   Owner-gated: the Telegram user id must match the snapshot owner
   (snap.owner, set by the bot — never hardcoded here). The
   client-side gate is UI only — the bot re-checks the owner id on
   every action. Snapshots older than 60 minutes are refused (v9.1
   P-4a) — v12: an expired link shows its own "link expired, get a
   fresh one from /admin" gate instead of the generic "no data" gate,
   and the bot's panel button now carries a fresh snapshot, so the
   panel opens in one tap. Per-user page (v10): SNAP.user_detail carries one member's
   full account; actions from that page carry from_user so the bot's
   fresh link re-opens the same page.
   v11: the per-user page also shows the account profile (display ID,
   email, wilaya, daira, commune, residence) and the security state
   (password set / email verified / TOTP) from user_detail.profile
   and user_detail.security; the members list shows the display ID
   (members row index 12) alongside the name.
   v12 (spec §10): per-user page gains rev + frozen state (+ freeze /
   unfreeze actions), verification level / reviewed-by / submissions
   count, security score + all five flags + recovery codes left,
   the masked whitelist, the last 20 activity events and the
   Telegram session; the overview tab gains security-level / frozen /
   whitelist stats. Admin snapshot stays v:10. Support TOTP disable
   (admin_totp_disable) needs a typed reason. Visa tab fixed (D6):
   switchTab now lists all 8 tabs.
   v13: visual alignment only (admin.css tokens now match style.css:
   --r-* radii, --shadow-* depth, --gold-grad, --border, footer
   metrics) + footer v13. No power changed; snapshot stays v:10.
   v14: Wallet-tab visibility for the new Wallet bottom-nav face —
   a wallet summary strip (client funds / pending requests /
   pending referrals / DZD in escrow, all from SNAP.stats, the
   same numbers the Overview tab already shows), a per-row Details
   button that opens the member's full page (admin_get_user — the
   only place completed/rejected deposits, withdrawals and wallet
   moves live), an honest scope note that the snapshot carries
   pending requests only, and a referral-filter hint instead of a
   misleading "nothing here". No new snapshot keys are read, no
   action is added, the owner gate and all 8 tabs are untouched;
   snapshot stays v:10, footer v22 (display only).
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
      gate_no_data: "لا توجد بيانات بعد — هذا الرابط بلا بيانات. اضغط «طلب البيانات» أو أرسل /admin في البوت ليصلك رابط جديد بالبيانات المحدّثة.",
      gate_expired: "انتهت صلاحية هذا الرابط — الروابط صالحة 60 دقيقة فقط. اضغط «طلب البيانات» أو أرسل /admin في البوت ليصلك رابط جديد.",
      gate_note: "لا توجد هنا أي بيانات حساسة، ولا كلمات سر، ولا تفاصيل دفع — كل الإجراءات تتم في البوت.",
      request_data: "طلب البيانات",
      refresh: "تحديث البيانات",
      tab_overview: "نظرة عامة", tab_orders: "الطلبيات", tab_wallet: "المحفظة",
      tab_verify: "التوثيق", tab_members: "الأعضاء", tab_audit: "السجل",
      tab_alipay: "حسابات Alipay",
      tab_visa: "بطاقات Visa",
      snap_from: "البيانات من ",
      snap_stale: " (قديمة — حدّثها من زر التحديث)",
      stat_users: "الأعضاء", stat_orders: "الطلبيات", stat_completed: "مكتملة",
      stat_pending: "معلّقة", stat_trials: "أول طلب مجاني", stat_cny: "يوان مكتمل",
      stat_dzd: "دج مكتمل", stat_ads: "إعلانات P2P", stat_escrow_open: "ضمان مفتوح",
      stat_escrow_held: "دج في الضمان", stat_float: "أموال العملاء (دج)",
      stat_verify_p: "توثيق معلّق", stat_verify_a: "توثيق مقبول", stat_verify_r: "توثيق مرفوض",
      stat_wallet_p: "طلبات محفظة معلّقة", stat_refq: "إحالات معلّقة",
      stat_banned: "محظورون", stat_alipay_p: "طلبات Alipay معلّقة", stat_visa_p: "طلبات Visa معلّقة",
      stat_sec_low: "أمان منخفض", stat_sec_medium: "أمان متوسط", stat_sec_high: "أمان مرتفع",
      stat_frozen: "مجمّدون", stat_wl_on: "قائمة بيضاء مفعّلة",
      rates_title: "الأسعار (سعر الشركة)",
      rates_body: "أقل من ¥1,000: 40.80 دج/¥ · من ¥1,000 إلى ¥4,999: 40.50 دج/¥ · ¥5,000: 40.30 دج/¥. الحد الأقصى ¥5,000 للطلب، 205,000 دج/يوم. أول طلب مجاني = ¥1 لكل إحالة.",
      how_title: "كيف تعمل اللوحة؟",
      how_body: "البيانات في هذه الصفحة لقطة من البوت وقت إرسال الرابط. كل زر يرسل الأمر إلى البوت، والبوت ينفّذه ويرسل لك تأكيداً ورابطاً جديداً بالبيانات المحدّثة في المحادثة. لا شيء يُحفظ في هذه الصفحة.",
      orders_pending: "طلبيات معلّقة", orders_recent: "آخر الطلبيات المنتهية",
      wallet_pending: "طلبات إيداع وسحب معلّقة",
      wallet_history_note: "الطلبات المكتملة والمرفوضة لا تظهر في هذه القائمة — افتح صفحة العضو (زر «التفاصيل») لترى كل إيداعاته وسحوباته وحركات محفظته.",
      wallet_refq_hint: "الإحالات المعلّقة تظهر أدناه — هذه القائمة للإيداعات والسحوبات فقط.",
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
      audit_title: "سجل إجراءات admin (آخر 30)",
      empty: "لا شيء هنا.",
      accept: "قبول", decline: "رفض", confirm_pay: "تأكيد الدفع", complete: "إكمال",
      confirm: "تأكيد", reject: "رفض", approve: "موافقة",
      details: "التفاصيل", add_balance: "إضافة رصيد",
      ban: "حظر", unban: "إزالة الحظر", mark_verified: "توثيق المستخدم",
      freeze: "تجميد", unfreeze: "إلغاء التجميد",
      confirm_freeze: "تجميد حساب هذا المستخدم؟ لن يستطيع السحب أو إنشاء طلبات جديدة.",
      confirm_unfreeze: "إلغاء تجميد حساب هذا المستخدم؟",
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
      visa_title: "طلبات فتح بطاقة فيزا",
      visa_note: "العميل يطلب فتح بطاقة فيزا عن طريق admin. راجع بياناته، ثم وافق أو ارفض، وأكمل الطلب بعد فتح البطاقة وإرسال بياناتها للعميل.",
      visa_name: "الاسم", visa_phone: "الهاتف", visa_wechat: "WeChat",
      visa_cnote: "ملاحظة العميل", visa_admin_notes: "ملاحظات admin",
      visa_add_note: "أضف ملاحظة", visa_note_ph: "ملاحظة تُحفظ مع الطلب…",
      visa_approve: "موافقة", visa_complete: "إكمال (تم فتح البطاقة)",
      visa_reject: "رفض",
      svc_fee: "الرسوم",
      confirm_ban: "حظر هذا المستخدم؟ لن يستطيع استعمال الموقع بعدها.",
      confirm_unban: "إزالة الحظر عن هذا المستخدم؟",
      confirm_verify: "توثيق هذا المستخدم مباشرة (بدون صور هوية)؟",
      confirm_reject: "تأكيد الرفض؟",
      confirm_addbal: "إضافة الرصيد؟ تأكد من المبلغ والعملة والسبب.",
      confirm_order: "تأكيد هذا الإجراء على الطلب؟",
      confirm_wallet: "تأكيد هذا الإجراء على طلب المحفظة؟",
      confirm_alipay: "تأكيد هذا الإجراء على طلب Alipay؟",
      confirm_visa: "تأكيد هذا الإجراء على طلب Visa؟",
      sent: "تم الإرسال إلى البوت — تحقّق من المحادثة للتأكيد ورابط جديد.",
      senddata_stalled: "لم يصل الأمر إلى البوت بعد — افتح المحادثة وتحقق.",
      open_in_tg: "افتح هذه اللوحة من داخل بوت @YuanSwapbot.",
      err_amount: "المبلغ غير صحيح.",
      err_reason: "السبب مطلوب (3–200 حرف).",
      err_user: "رقم المستخدم غير صحيح.",
      footer_1: "يديره admin — الجزائر",
      back_members: "← الأعضاء",
      user_open_hint: "اضغط «التفاصيل» على أي عضو لفتح صفحته الكاملة — سيصلك رابط جديد في المحادثة يفتح الصفحة مباشرة.",
      user_title: "صفحة المستخدم",
      sec_profile: "الملف الشخصي", sec_balances: "الأرصدة",
      sec_verify: "التوثيق", sec_orders: "الطلبات",
      sec_deposits: "الإيداعات", sec_withdrawals: "السحوبات",
      sec_moves: "آخر حركات المحفظة", sec_ads: "إعلانات P2P",
      sec_escrow: "الضمان (P2P)", sec_alipay: "طلبات Alipay", sec_visa: "طلبات Visa",
      sec_notes: "ملاحظات admin", sec_audit: "سجل هذا المستخدم",
      sec_actions: "إجراءات",
      sec_security: "الأمان",
      sec_whitelist: "القائمة البيضاء للسحب", sec_activity: "النشاط الأخير",
      sec_sessions: "الجلسات",
      f_display_id: "المعرّف", f_email: "البريد الإلكتروني",
      f_wilaya: "الولاية", f_daira: "الدائرة",
      f_commune: "البلدية", f_residence: "مكان الإقامة",
      f_password_set: "كلمة السر مضبوطة",
      f_email_verified: "البريد الإلكتروني موثّق",
      f_totp: "التحقق بخطوتين (TOTP)",
      f_antiphish: "رمز مكافحة الاحتيال",
      f_whitelist: "القائمة البيضاء",
      f_recovery_codes: "رموز الاسترداد المتبقية",
      f_sec_score: "نقاط الأمان", f_sec_level: "مستوى الأمان",
      sec_level_low: "منخفض", sec_level_medium: "متوسط", sec_level_high: "مرتفع",
      f_rev: "رقم المراجعة", f_username: "@username", f_frozen: "مجمّد",
      badge_frozen: "مجمّد",
      totp_disable: "تعطيل التحقق بخطوتين (دعم)",
      totp_disable_reason_prompt: "سبب تعطيل التحقق بخطوتين؟ (مطلوب — طلب المستخدم عبر الدعم)",
      confirm_totp_disable: "تعطيل التحقق بخطوتين لهذا المستخدم؟ سيُعلم المستخدم بذلك.",
      not_provided: "غير مقدَّم",
      copy: "نسخ", copied: "تم النسخ",
      f_lang: "اللغة", f_contact: "البريد / الهاتف",
      f_contact_status: "حالة التواصل", f_referred_by: "دعاه",
      f_first_seen: "أول ظهور", f_ban_reason: "سبب الحظر",
      f_banned_at: "حُظر في", f_orders_total: "مجموع الطلبات",
      f_completed: "طلبات مكتملة", f_dzd_today: "دج مستخدم اليوم",
      bal_trial: "يوان مجاني", bal_trial_vested: "مجاني متاح",
      bal_trial_pending: "مجاني معلّق", bal_reserved: "محجوز (CNY)",
      bal_withdrawable: "قابل للسحب", bal_deposited_today: "أُودع اليوم",
      bal_withdrawn_today: "سُحب اليوم",
      v_submitted: "أُرسل في", v_reviewed: "رُوجع في",
      v_reason: "السبب", v_photos: "الصور موجودة",
      v_none: "غير موثّق", v_submissions: "محاولات الإرسال",
      v_level: "المستوى",
      v_level0: "المستوى 0 — هوية تيليجرام",
      v_level1: "المستوى 1 — موثّق",
      v_reviewed_by: "رُوجع من",
      wl_enabled: "مفعّلة", wl_disabled: "متوقفة",
      wl_empty: "لا عناوين محفوظة بعد.",
      wl_cooling: "بانتظار التفعيل", wl_ready: "جاهز",
      wl_ready_in: "جاهز في",
      act_empty: "لا نشاط بعد.",
      sess_telegram: "تيليجرام — هذا الحساب", sess_since: "نشط منذ",
      unverify: "إزالة التوثيق",
      confirm_unverify: "إزالة التوثيق عن هذا المستخدم؟ سيحتاج لإعادة إرسال وثائقه.",
      o_proof: "إثبات الدفع مُرسل", o_proof_text: "الإثبات",
      o_recipient: "بيانات الاستلام", o_pay: "المستحق",
      wd_destination: "الوجهة",
      ad_side_sell: "بيع", ad_side_buy: "شراء", ad_trades: "صفقات",
      esc_role_buyer: "مشترٍ", esc_role_seller: "بائع",
      esc_fee: "الرسوم", esc_dispute: "نزاع",
      note_add: "أضف ملاحظة", note_ph: "ملاحظة عن هذا المستخدم…",
      note_empty: "لا ملاحظات بعد.",
      filter_all: "الكل", filter_deposits: "إيداعات",
      filter_withdrawals: "سحوبات", filter_referral: "إحالات",
      ban_reason_prompt: "سبب الحظر؟ (اتركه فارغاً إن لم يكن هناك سبب)",
      confirm_note: "إضافة هذه الملاحظة؟",
      err_note: "الملاحظة مطلوبة (3–500 حرف).",
      contact_verified: "موثّق", contact_claimed: "غير مؤكّد بعد",
      yes: "نعم", no: "لا"
    },
    en: {
      admin_badge: "admin control panel",
      gate_title: "admin control panel",
      gate_need_tg: "This panel is for the site owner only. Open it from the «Open YuanSwap» button inside the @YuanSwapbot chat, or from the panel link the bot sends in chat.",
      gate_denied: "This account is not the admin account. This panel is for the site owner only.",
      gate_no_data: "No data yet — this link carries no data. Tap «Request data» or send /admin in the bot for a fresh link with updated data.",
      gate_expired: "This link expired — links last 60 minutes only. Tap «Request data» or send /admin in the bot for a fresh link.",
      gate_note: "No sensitive data, no passwords and no payment details live here — every action runs in the bot.",
      request_data: "Request data",
      refresh: "Refresh data",
      tab_overview: "Overview", tab_orders: "Orders", tab_wallet: "Wallet",
      tab_verify: "Verification", tab_members: "Members", tab_audit: "Log",
      tab_alipay: "Alipay accounts",
      tab_visa: "Visa cards",
      snap_from: "Data from ",
      snap_stale: " (stale — refresh it)",
      stat_users: "Members", stat_orders: "Orders", stat_completed: "Completed",
      stat_pending: "Pending", stat_trials: "Free first orders", stat_cny: "CNY completed",
      stat_dzd: "DZD completed", stat_ads: "P2P ads", stat_escrow_open: "Open escrow",
      stat_escrow_held: "DZD in escrow", stat_float: "Client funds (DZD)",
      stat_verify_p: "Verification pending", stat_verify_a: "Verification approved", stat_verify_r: "Verification rejected",
      stat_wallet_p: "Wallet requests pending", stat_refq: "Referrals pending",
      stat_banned: "Banned", stat_alipay_p: "Alipay requests pending", stat_visa_p: "Visa requests pending",
      stat_sec_low: "Low security", stat_sec_medium: "Medium security", stat_sec_high: "High security",
      stat_frozen: "Frozen", stat_wl_on: "Whitelist on",
      rates_title: "Prices (company rate)",
      rates_body: "Under ¥1,000: 40.80 DZD/¥ · ¥1,000–¥4,999: 40.50 DZD/¥ · ¥5,000: 40.30 DZD/¥. Max ¥5,000 per order, 205,000 DZD/day. First free order = ¥1 per referral.",
      how_title: "How does the panel work?",
      how_body: "The data on this page is a snapshot from the bot taken when the link was sent. Every button sends the command to the bot, the bot executes it and sends you a confirmation plus a fresh link with updated data in chat. Nothing is stored on this page.",
      orders_pending: "Pending orders", orders_recent: "Recent finished orders",
      wallet_pending: "Pending deposit and withdrawal requests",
      wallet_history_note: "Completed and rejected requests do not show in this list — open the member's page («Details») to see all of their deposits, withdrawals and wallet moves.",
      wallet_refq_hint: "Pending referrals show below — this list is for deposits and withdrawals only.",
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
      audit_title: "admin action log (last 30)",
      empty: "Nothing here.",
      accept: "Accept", decline: "Decline", confirm_pay: "Confirm payment", complete: "Complete",
      confirm: "Confirm", reject: "Reject", approve: "Approve",
      details: "Details", add_balance: "Add balance",
      ban: "Ban", unban: "Unban", mark_verified: "Verify user",
      freeze: "Freeze", unfreeze: "Unfreeze",
      confirm_freeze: "Freeze this user's account? They will no longer be able to withdraw or create new orders.",
      confirm_unfreeze: "Unfreeze this user's account?",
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
      visa_title: "Visa card requests",
      visa_note: "The client asks the admin to open a Visa card for them. Review their details, approve or reject, and complete the request after opening the card and sending its details to the client.",
      visa_name: "Name", visa_phone: "Phone", visa_wechat: "WeChat",
      visa_cnote: "Client note", visa_admin_notes: "admin notes",
      visa_add_note: "Add note", visa_note_ph: "A note saved with the request…",
      visa_approve: "Approve", visa_complete: "Complete (card opened)",
      visa_reject: "Reject",
      svc_fee: "Fee",
      confirm_ban: "Ban this user? They will no longer be able to use the site.",
      confirm_unban: "Unban this user?",
      confirm_verify: "Verify this user directly (without ID photos)?",
      confirm_reject: "Confirm the rejection?",
      confirm_addbal: "Add the balance? Double-check the amount, currency and reason.",
      confirm_order: "Confirm this action on the order?",
      confirm_wallet: "Confirm this action on the wallet request?",
      confirm_alipay: "Confirm this action on the Alipay request?",
      confirm_visa: "Confirm this action on the Visa request?",
      sent: "Sent to the bot — check the chat for the confirmation and a fresh link.",
      senddata_stalled: "The command has not reached the bot yet — open the chat and check.",
      open_in_tg: "Open this panel from inside the @YuanSwapbot.",
      err_amount: "The amount is not valid.",
      err_reason: "A reason is required (3–200 characters).",
      err_user: "The user id is not valid.",
      footer_1: "Run by admin — Algeria",
      back_members: "← Members",
      user_open_hint: "Tap «Details» on any member to open their full page — a fresh link will arrive in chat and open the page directly.",
      user_title: "User page",
      sec_profile: "Profile", sec_balances: "Balances",
      sec_verify: "Verification", sec_orders: "Orders",
      sec_deposits: "Deposits", sec_withdrawals: "Withdrawals",
      sec_moves: "Recent wallet moves", sec_ads: "P2P ads",
      sec_escrow: "Escrow (P2P)", sec_alipay: "Alipay requests", sec_visa: "Visa requests",
      sec_notes: "admin notes", sec_audit: "This user's log",
      sec_actions: "Actions",
      sec_security: "Security",
      sec_whitelist: "Withdrawal whitelist", sec_activity: "Recent activity",
      sec_sessions: "Sessions",
      f_display_id: "Display ID", f_email: "Email",
      f_wilaya: "Wilaya", f_daira: "Daira",
      f_commune: "Commune", f_residence: "Residence",
      f_password_set: "Password set",
      f_email_verified: "Email verified",
      f_totp: "Two-step verification (TOTP)",
      f_antiphish: "Anti-phishing code",
      f_whitelist: "Whitelist",
      f_recovery_codes: "Recovery codes left",
      f_sec_score: "Security score", f_sec_level: "Security level",
      sec_level_low: "Low", sec_level_medium: "Medium", sec_level_high: "High",
      f_rev: "Revision", f_username: "@username", f_frozen: "Frozen",
      badge_frozen: "Frozen",
      totp_disable: "Disable two-step verification (support)",
      totp_disable_reason_prompt: "Reason for disabling two-step verification? (required — user request via support)",
      confirm_totp_disable: "Disable two-step verification for this user? The user will be notified.",
      not_provided: "Not provided",
      copy: "Copy", copied: "Copied",
      f_lang: "Language", f_contact: "Email / phone",
      f_contact_status: "Contact status", f_referred_by: "Referred by",
      f_first_seen: "First seen", f_ban_reason: "Ban reason",
      f_banned_at: "Banned at", f_orders_total: "Total orders",
      f_completed: "Completed orders", f_dzd_today: "DZD used today",
      bal_trial: "Free CNY", bal_trial_vested: "Free available",
      bal_trial_pending: "Free pending", bal_reserved: "Reserved (CNY)",
      bal_withdrawable: "Withdrawable", bal_deposited_today: "Deposited today",
      bal_withdrawn_today: "Withdrawn today",
      v_submitted: "Submitted", v_reviewed: "Reviewed",
      v_reason: "Reason", v_photos: "Photos present",
      v_none: "Not verified", v_submissions: "Submissions",
      v_level: "Level",
      v_level0: "Level 0 — Telegram identity",
      v_level1: "Level 1 — Verified",
      v_reviewed_by: "Reviewed by",
      wl_enabled: "Enabled", wl_disabled: "Disabled",
      wl_empty: "No saved addresses yet.",
      wl_cooling: "Cooling", wl_ready: "Ready",
      wl_ready_in: "Ready on",
      act_empty: "No activity yet.",
      sess_telegram: "Telegram — this account", sess_since: "Active since",
      unverify: "Remove verification",
      confirm_unverify: "Remove verification for this user? They will need to resubmit documents.",
      o_proof: "Payment proof sent", o_proof_text: "Proof",
      o_recipient: "Payout details", o_pay: "Amount due",
      wd_destination: "Destination",
      ad_side_sell: "Sell", ad_side_buy: "Buy", ad_trades: "Trades",
      esc_role_buyer: "Buyer", esc_role_seller: "Seller",
      esc_fee: "Fee", esc_dispute: "Dispute",
      note_add: "Add note", note_ph: "A note about this user…",
      note_empty: "No notes yet.",
      filter_all: "All", filter_deposits: "Deposits",
      filter_withdrawals: "Withdrawals", filter_referral: "Referrals",
      ban_reason_prompt: "Ban reason? (leave empty for none)",
      confirm_note: "Add this note?",
      err_note: "A note is required (3–500 characters).",
      contact_verified: "Verified", contact_claimed: "Not confirmed yet",
      yes: "Yes", no: "No"
    },
    fr: {
      admin_badge: "panneau de contrôle admin",
      gate_title: "panneau de contrôle admin",
      gate_need_tg: "Ce panneau est réservé au propriétaire du site. Ouvre-le depuis le bouton «Ouvrir YuanSwap» dans le bot @YuanSwapbot, ou depuis le lien que le bot envoie dans la conversation.",
      gate_denied: "Ce compte n'est pas le compte admin. Ce panneau est réservé au propriétaire du site.",
      gate_no_data: "Aucune donnée pour l'instant — ce lien ne contient aucune donnée. Touche « Demander les données » ou envoie /admin dans le bot pour recevoir un nouveau lien avec les données à jour.",
      gate_expired: "Ce lien a expiré — les liens durent 60 minutes seulement. Touche « Demander les données » ou envoie /admin dans le bot pour recevoir un nouveau lien.",
      gate_note: "Aucune donnée sensible, aucun mot de passe et aucun détail de paiement ici — chaque action passe par le bot.",
      request_data: "Demander les données",
      refresh: "Actualiser les données",
      tab_overview: "Aperçu", tab_orders: "Commandes", tab_wallet: "Portefeuille",
      tab_verify: "Vérification", tab_members: "Membres", tab_audit: "Journal",
      tab_alipay: "Comptes Alipay",
      tab_visa: "Cartes Visa",
      snap_from: "Données de ",
      snap_stale: " (anciennes — actualise-les)",
      stat_users: "Membres", stat_orders: "Commandes", stat_completed: "Terminées",
      stat_pending: "En attente", stat_trials: "Premières commandes gratuites", stat_cny: "CNY terminés",
      stat_dzd: "DZD terminés", stat_ads: "Annonces P2P", stat_escrow_open: "Séquestre ouvert",
      stat_escrow_held: "DZD en séquestre", stat_float: "Fonds des clients (DZD)",
      stat_verify_p: "Vérification en attente", stat_verify_a: "Vérification approuvée", stat_verify_r: "Vérification refusée",
      stat_wallet_p: "Demandes de portefeuille en attente", stat_refq: "Parrainages en attente",
      stat_banned: "Bannis", stat_alipay_p: "Demandes Alipay en attente", stat_visa_p: "Demandes Visa en attente",
      stat_sec_low: "Sécurité faible", stat_sec_medium: "Sécurité moyenne", stat_sec_high: "Sécurité élevée",
      stat_frozen: "Gelés", stat_wl_on: "Liste blanche active",
      rates_title: "Tarifs (tarif de l'entreprise)",
      rates_body: "Moins de ¥1 000 : 40,80 DZD/¥ · ¥1 000–¥4 999 : 40,50 DZD/¥ · ¥5 000 : 40,30 DZD/¥. Max ¥5 000 par commande, 205 000 DZD/jour. Première commande gratuite = ¥1 par parrainage.",
      how_title: "Comment fonctionne le panneau ?",
      how_body: "Les données de cette page sont un instantané du bot pris au moment de l'envoi du lien. Chaque bouton envoie la commande au bot, le bot l'exécute et t'envoie une confirmation plus un nouveau lien avec les données à jour dans la conversation. Rien n'est stocké sur cette page.",
      orders_pending: "Commandes en attente", orders_recent: "Dernières commandes terminées",
      wallet_pending: "Demandes de dépôt et de retrait en attente",
      wallet_history_note: "Les demandes terminées et refusées n'apparaissent pas dans cette liste — ouvre la page du membre (« Détails ») pour voir tous ses dépôts, retraits et mouvements de portefeuille.",
      wallet_refq_hint: "Les parrainages en attente s'affichent ci-dessous — cette liste concerne les dépôts et les retraits uniquement.",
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
      audit_title: "Journal des actions admin (30 dernières)",
      empty: "Rien ici.",
      accept: "Accepter", decline: "Refuser", confirm_pay: "Confirmer le paiement", complete: "Terminer",
      confirm: "Confirmer", reject: "Refuser", approve: "Approuver",
      details: "Détails", add_balance: "Ajouter un solde",
      ban: "Bannir", unban: "Lever le ban", mark_verified: "Vérifier l'utilisateur",
      freeze: "Geler", unfreeze: "Dégeler",
      confirm_freeze: "Geler le compte de cet utilisateur ? Il ne pourra plus retirer ni créer de nouvelles commandes.",
      confirm_unfreeze: "Dégeler le compte de cet utilisateur ?",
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
      visa_title: "Demandes d'ouverture de carte Visa",
      visa_note: "Le client demande à l'admin d'ouvrir une carte Visa pour lui. Vérifie ses informations, approuve ou refuse, puis termine la demande après avoir ouvert la carte et envoyé ses détails au client.",
      visa_name: "Nom", visa_phone: "Téléphone", visa_wechat: "WeChat",
      visa_cnote: "Note du client", visa_admin_notes: "Notes de l'admin",
      visa_add_note: "Ajouter une note", visa_note_ph: "Une note enregistrée avec la demande…",
      visa_approve: "Approuver", visa_complete: "Terminer (carte ouverte)",
      visa_reject: "Refuser",
      svc_fee: "Frais",
      confirm_ban: "Bannir cet utilisateur ? Il ne pourra plus utiliser le site.",
      confirm_unban: "Lever le ban de cet utilisateur ?",
      confirm_verify: "Vérifier cet utilisateur directement (sans photos d'identité) ?",
      confirm_reject: "Confirmer le refus ?",
      confirm_addbal: "Ajouter le solde ? Vérifie le montant, la devise et le motif.",
      confirm_order: "Confirmer cette action sur la commande ?",
      confirm_wallet: "Confirmer cette action sur la demande de portefeuille ?",
      confirm_alipay: "Confirmer cette action sur la demande Alipay ?",
      confirm_visa: "Confirmer cette action sur la demande Visa ?",
      sent: "Envoyé au bot — vérifie la conversation pour la confirmation et un nouveau lien.",
      senddata_stalled: "La commande n'a pas encore atteint le bot — ouvre la conversation et vérifie.",
      open_in_tg: "Ouvre ce panneau depuis le bot @YuanSwapbot.",
      err_amount: "Le montant n'est pas valide.",
      err_reason: "Un motif est requis (3–200 caractères).",
      err_user: "L'id de l'utilisateur n'est pas valide.",
      footer_1: "Géré par admin — Algérie",
      back_members: "← Membres",
      user_open_hint: "Touche « Détails » sur un membre pour ouvrir sa page complète — un nouveau lien arrivera dans la conversation et ouvrira la page directement.",
      user_title: "Page utilisateur",
      sec_profile: "Profil", sec_balances: "Soldes",
      sec_verify: "Vérification", sec_orders: "Commandes",
      sec_deposits: "Dépôts", sec_withdrawals: "Retraits",
      sec_moves: "Derniers mouvements du portefeuille", sec_ads: "Annonces P2P",
      sec_escrow: "Séquestre (P2P)", sec_alipay: "Demandes Alipay", sec_visa: "Demandes Visa",
      sec_notes: "Notes admin", sec_audit: "Journal de cet utilisateur",
      sec_actions: "Actions",
      sec_security: "Sécurité",
      sec_whitelist: "Liste blanche des retraits", sec_activity: "Activité récente",
      sec_sessions: "Sessions",
      f_display_id: "ID affiché", f_email: "Email",
      f_wilaya: "Wilaya", f_daira: "Daïra",
      f_commune: "Commune", f_residence: "Résidence",
      f_password_set: "Mot de passe défini",
      f_email_verified: "Email vérifié",
      f_totp: "Vérification en deux étapes (TOTP)",
      f_antiphish: "Code anti-hameçonnage",
      f_whitelist: "Liste blanche",
      f_recovery_codes: "Codes de récupération restants",
      f_sec_score: "Score de sécurité", f_sec_level: "Niveau de sécurité",
      sec_level_low: "Faible", sec_level_medium: "Moyen", sec_level_high: "Élevé",
      f_rev: "Révision", f_username: "@username", f_frozen: "Gelé",
      badge_frozen: "Gelé",
      totp_disable: "Désactiver la vérification en deux étapes (support)",
      totp_disable_reason_prompt: "Motif de la désactivation de la vérification en deux étapes ? (obligatoire — demande de l'utilisateur via le support)",
      confirm_totp_disable: "Désactiver la vérification en deux étapes pour cet utilisateur ? L'utilisateur sera informé.",
      not_provided: "Non fourni",
      copy: "Copier", copied: "Copié",
      f_lang: "Langue", f_contact: "Email / téléphone",
      f_contact_status: "Statut du contact", f_referred_by: "Parrainé par",
      f_first_seen: "Première visite", f_ban_reason: "Motif du ban",
      f_banned_at: "Banni le", f_orders_total: "Total des commandes",
      f_completed: "Commandes terminées", f_dzd_today: "DZD utilisés aujourd'hui",
      bal_trial: "CNY gratuit", bal_trial_vested: "Gratuit disponible",
      bal_trial_pending: "Gratuit en attente", bal_reserved: "Réservé (CNY)",
      bal_withdrawable: "Retirable", bal_deposited_today: "Déposé aujourd'hui",
      bal_withdrawn_today: "Retiré aujourd'hui",
      v_submitted: "Envoyé le", v_reviewed: "Examiné le",
      v_reason: "Motif", v_photos: "Photos présentes",
      v_none: "Non vérifié", v_submissions: "Envois",
      v_level: "Niveau",
      v_level0: "Niveau 0 — Identité Telegram",
      v_level1: "Niveau 1 — Vérifié",
      v_reviewed_by: "Examiné par",
      wl_enabled: "Activée", wl_disabled: "Désactivée",
      wl_empty: "Aucune adresse enregistrée.",
      wl_cooling: "En attente", wl_ready: "Prête",
      wl_ready_in: "Prête le",
      act_empty: "Aucune activité.",
      sess_telegram: "Telegram — ce compte", sess_since: "Actif depuis",
      unverify: "Retirer la vérification",
      confirm_unverify: "Retirer la vérification de cet utilisateur ? Il devra renvoyer ses documents.",
      o_proof: "Preuve de paiement envoyée", o_proof_text: "Preuve",
      o_recipient: "Détails de réception", o_pay: "Montant dû",
      wd_destination: "Destination",
      ad_side_sell: "Vente", ad_side_buy: "Achat", ad_trades: "Échanges",
      esc_role_buyer: "Acheteur", esc_role_seller: "Vendeur",
      esc_fee: "Frais", esc_dispute: "Litige",
      note_add: "Ajouter une note", note_ph: "Une note sur cet utilisateur…",
      note_empty: "Aucune note pour l'instant.",
      filter_all: "Tout", filter_deposits: "Dépôts",
      filter_withdrawals: "Retraits", filter_referral: "Parrainages",
      ban_reason_prompt: "Motif du ban ? (laisser vide si aucun)",
      confirm_note: "Ajouter cette note ?",
      err_note: "Une note est requise (3–500 caractères).",
      contact_verified: "Vérifié", contact_claimed: "Pas encore confirmé",
      yes: "Oui", no: "Non"
    }
  };

  var REASON_LABELS = {
    ar: { blurry: "ضبابية", cropped: "مقصوصة", expired: "منتهية", mismatch: "غير مطابقة", incomplete: "ناقصة" },
    en: { blurry: "Blurry", cropped: "Cropped", expired: "Expired", mismatch: "Mismatch", incomplete: "Incomplete" },
    fr: { blurry: "Floue", cropped: "Rognée", expired: "Expirée", mismatch: "Incohérente", incomplete: "Incomplète" }
  };

  var LANG = "ar";
  var SNAP = null;
  var ORDER_FILTER = "all";
  var WALLET_FILTER = "all";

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

  /* v46 (H1 — same ORDER-FLOW BUG as the user app): sendData only
     delivers from a KEYBOARD-button launch, but the panel is opened
     from an INLINE button — so panel actions never reached the bot
     (they showed a false "sent", then the 3 s stall notice). Gate
     on the keyboard launch the same way as app.js: refuse loudly
     instead of pretending the command was sent. The panel stays
     readable from any launch; actions need the keyboard path (or
     the chat's admin buttons, which are plain callbacks and work).
     Follow-up: give the panel a keyboard-launch button for the
     owner so panel actions flow again. */
  var SEND_DATA_OK = (function () {
    try {
      return !!(tg && typeof tg.sendData === "function" &&
        !(tg.initData || ""));
    } catch (e) { return false; }
  })();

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
    /* v46 (H1): sendData delivers ONLY from a keyboard-button
       launch — the panel opens from an inline button, so calling
       it here would silently drop the command after a false
       "sent". Refuse loudly instead. */
    if (SEND_DATA_OK) {
      try {
        tg.sendData(JSON.stringify(payload));
        armSendWatchdog(outEl);
        if (outEl) outEl.textContent = t("sent");
        return true;
      } catch (e) { /* fall through to the loud degrade below */ }
    } else if (isInTelegram()) {
      if (outEl) outEl.textContent = t("senddata_stalled");
      return false;
    }
    openBotNotice(outEl);
    return false;
  }

  /* ---------- snapshot (bot -> panel, URL fragment) ----------
     v12: parseSnapshot tells the failure apart instead of collapsing
     every failure into null — the gate can then say "link expired,
     get a fresh one from /admin" instead of a generic "no data".
     Returns {snap} on success or {error} with one of "missing"
     (no #s= fragment — e.g. the bare admin.html URL), "bad"
     (undecodable, wrong version, corrupt) or "expired" (older than
     60 minutes, or an unparsable timestamp). */
  function parseSnapshot() {
    var m = (location.hash || "").match(/#s=([A-Za-z0-9\-_]+)/);
    if (!m) return { error: "missing" };
    try {
      var b64 = m[1].replace(/-/g, "+").replace(/_/g, "/");
      while (b64.length % 4) b64 += "=";
      var json = decodeURIComponent(escape(window.atob(b64)));
      var data = JSON.parse(json);
      if (!data || data.v !== 10) return { error: "bad" };
      /* v9.1 P-4a: snapshots older than 60 minutes must NOT render —
         the owner requests a fresh link from the bot instead (the
         "link expired" state). A missing or unparsable
         timestamp is refused too: never trust the fragment blindly. */
      var at = Date.parse((data.at || "").replace(" UTC", "Z"));
      if (isNaN(at) || Date.now() - at > 60 * 60 * 1000) return { error: "expired" };
      return { snap: data };
    } catch (e) { return { error: "bad" }; }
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
    /* The gate text is set by showGate, but applyI18n resets it to
       the data-i18n default — re-apply the current gate state. */
    if (GATE_MODE) showGate(GATE_MODE);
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
    html += statCard(t("stat_visa_p"), fmt(s.visa_pending, 0));
    /* v12 (spec §10): users by security level, frozen users,
       whitelist-enabled users. Older snapshots lack these keys —
       fmt shows "—" for them, same as any missing stat. */
    html += statCard(t("stat_sec_low"), fmt(s.sec_low, 0));
    html += statCard(t("stat_sec_medium"), fmt(s.sec_medium, 0));
    html += statCard(t("stat_sec_high"), fmt(s.sec_high, 0));
    html += statCard(t("stat_frozen"), fmt(s.frozen, 0));
    html += statCard(t("stat_wl_on"), fmt(s.whitelist_on, 0));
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
    var list = (SNAP.orders || []).filter(function (o) {
      return ORDER_FILTER === "all" || o[7] === ORDER_FILTER;
    });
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
    /* v14: wallet summary strip — totals the snapshot already
       carries in SNAP.stats (same numbers as the Overview tab):
       client funds, pending wallet requests, pending referral
       credits, DZD held in escrow. Nothing is computed here and
       nothing is invented; a missing stats block leaves the strip
       empty instead of showing "—" as a number. */
    var ws = $("wallet-summary");
    if (ws) {
      var s = SNAP.stats || {};
      ws.innerHTML = statCard(t("stat_float"), fmt(s.float_dzd) + " DZD")
        + statCard(t("stat_wallet_p"), fmt(s.wallet_pending, 0))
        + statCard(t("stat_refq"), fmt(s.referral_queue, 0))
        + statCard(t("stat_escrow_held"), fmt(s.escrow_held_dzd) + " DZD");
    }
    var list = (SNAP.wallet || []).filter(function (e) {
      if (WALLET_FILTER === "all") return true;
      if (WALLET_FILTER === "deposit") return e[3] !== "withdrawal_request";
      if (WALLET_FILTER === "withdrawal") return e[3] === "withdrawal_request";
      return false;
    });
    var html = "";
    /* v14: the referral filter used to render "nothing here" under
       the pending deposits/withdrawals heading — misleading, since
       the referrals are listed in the section below. Show the hint
       instead; the empty state stays honest for the other filters. */
    if (WALLET_FILTER === "referral") {
      html = '<p class="muted">' + esc(t("wallet_refq_hint")) + "</p>";
    } else if (!list.length) {
      html = emptyHtml();
    }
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
        /* v14: open the member's full page — the only place the
           snapshot carries that user's completed/rejected deposits,
           withdrawals and wallet moves (user_detail.deposits /
           withdrawals / moves). No new bot action: admin_get_user
           already exists and is owner-gated server-side. */
        + '<button type="button" class="btn" data-act="admin_get_user" data-id="' + esc(e[1]) + '">' + esc(t("details")) + "</button>"
        + "</div></div>";
    });
    $("wallet-list").innerHTML = html;
    var q = (WALLET_FILTER === "all" || WALLET_FILTER === "referral")
      ? (SNAP.refq || []) : [];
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
      /* v11: members row index 12 is the display ID ("YS-" + id);
         older snapshots have no index 12 — derive it the same way. */
      var dispId = m[12] || ("YS-" + m[0]);
      var hay = String(m[0]) + " " + String(m[1]).toLowerCase()
        + " " + String(dispId).toLowerCase();
      if (q && hay.indexOf(q) === -1) return;
      shown++;
      var badges = "";
      if (m[11]) badges += " " + badge(t("badge_banned"), "red");
      if (m[4] === "approved") badges += " " + badge(t("badge_verified"), "gold");
      html += '<div class="row"><div class="title">' + esc(m[1]) + " (" + esc(m[0]) + ") · " + esc(dispId) + badges + "</div>"
        + '<div class="meta">' + esc(m[3] ? t("reg_yes") : t("reg_no")) + " · "
        + esc(t("status")) + ": " + esc(st(m[4] === "approved" ? "approved" : (m[4] === "rejected" ? "rejected" : "pending"))) + " · "
        + "DZD " + fmt(m[5]) + " · CNY " + fmt(m[6]) + " · USDT " + fmt(m[7]) + "<br>"
        + esc(t("ref_code")) + ": " + esc(m[8]) + " · " + esc(t("invited")) + ": " + esc(m[9]) + " · " + esc(m[10]) + "</div>"
        + '<div class="actions">'
        + '<button type="button" class="btn" data-act="admin_get_user" data-id="' + esc(m[0]) + '">' + esc(t("details")) + "</button>"
        + '<button type="button" class="btn" data-act="fill-balance" data-id="' + esc(m[0]) + '">' + esc(t("add_balance")) + "</button>"
        + (m[4] === "approved"
          ? '<button type="button" class="btn" data-act="admin_unverify" data-id="' + esc(m[0]) + '">' + esc(t("unverify")) + "</button>"
          : '<button type="button" class="btn btn-gold" data-act="admin_mark_verified" data-id="' + esc(m[0]) + '">' + esc(t("mark_verified")) + "</button>")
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
    list.forEach(function (r) { html += alipayRowHtml(r); });
    $("alipay-list").innerHTML = html;
  }

  function renderVisa() {
    var list = SNAP.visa || [];
    var html = "";
    if (!list.length) html = emptyHtml();
    list.forEach(function (r) { html += visaRowHtml(r); });
    $("visa-list").innerHTML = html;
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

  /* ---------- per-user full page (v10) ---------- */
  function kv(label, value) {
    return '<div class="kv"><b>' + esc(label) + "</b><span>" + value + "</span></div>";
  }
  function sec(title, inner) {
    return '<div class="card sec"><h3>' + esc(title) + "</h3>" + inner + "</div>";
  }
  /* v11: copy the display ID to the clipboard (client-side only —
     no bot action, no sendData). Falls back to execCommand where
     the Clipboard API is unavailable. */
  function copyText(text, btn) {
    function done() { if (btn) btn.textContent = t("copied"); }
    function fallback() {
      try {
        var ta = document.createElement("textarea");
        ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
        document.body.appendChild(ta); ta.select();
        document.execCommand("copy"); document.body.removeChild(ta);
      } catch (e) {}
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { fallback(); done(); });
    } else { fallback(); done(); }
  }
  function verifyLabel(status) {
    if (status === "approved") return st("approved");
    if (status === "rejected") return st("rejected");
    if (status === "pending") return st("pending");
    return t("v_none");
  }
  function userOrderButtons(o) {
    var b = "";
    if (o.status === "pending") {
      b += '<button type="button" class="btn btn-gold" data-act="admin_order_accept" data-id="' + esc(o.id) + '">' + esc(t("accept")) + "</button>";
      b += '<button type="button" class="btn btn-danger" data-act="admin_order_decline" data-id="' + esc(o.id) + '">' + esc(t("decline")) + "</button>";
    } else if (o.status === "accepted") {
      b += '<button type="button" class="btn btn-gold" data-act="admin_order_confirm_pay" data-id="' + esc(o.id) + '">' + esc(t("confirm_pay")) + "</button>";
      if (o.trial || o.wallet) {
        b += '<button type="button" class="btn" data-act="admin_order_complete" data-id="' + esc(o.id) + '">' + esc(t("complete")) + "</button>";
      }
    } else if (o.status === "proof_sent") {
      b += '<button type="button" class="btn btn-gold" data-act="admin_order_confirm_pay" data-id="' + esc(o.id) + '">' + esc(t("confirm_pay")) + "</button>";
    } else if (o.status === "paid") {
      b += '<button type="button" class="btn btn-gold" data-act="admin_order_complete" data-id="' + esc(o.id) + '">' + esc(t("complete")) + "</button>";
    }
    return b;
  }
  function alipayRowHtml(r) {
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
    return '<div class="row"><div class="title">' + esc(r[0]) + " " + badge(st(r[6]), r[6] === "pending" ? "gold" : (r[6] === "rejected" ? "red" : "")) + "</div>"
      + '<div class="meta">' + esc(t("user")) + ": " + esc(r[2]) + " (" + esc(r[1]) + ") · "
      + '<a href="tg://user?id=' + esc(r[1]) + '">' + esc(t("contact")) + "</a><br>"
      + esc(t("alipay_name")) + ": " + esc(r[2]) + " · " + esc(t("alipay_phone")) + ": " + esc(r[3])
      + (r[4] ? " · " + esc(t("alipay_wechat")) + ": " + esc(r[4]) : "")
      + (r[5] ? "<br>" + esc(t("alipay_cnote")) + ": " + esc(r[5]) : "")
      + "<br>" + esc(t("svc_fee")) + ": " + fmt(r[9]) + " DZD · " + esc(t("created")) + ": " + esc(r[7]) + "</div>"
      + (notes ? '<div class="meta"><b>' + esc(t("alipay_admin_notes")) + ":</b>" + notes + "</div>" : "")
      + '<div class="actions">' + b
      + '<input type="text" class="input note-input" data-rid="' + esc(r[0]) + '" placeholder="' + esc(t("alipay_note_ph")) + '" style="max-width:220px">'
      + '<button type="button" class="btn" data-act="admin_alipay_note" data-id="' + esc(r[0]) + '">' + esc(t("alipay_add_note")) + "</button>"
      + "</div></div>";
  }

  /* Visa-card requests (fees phase 2): same row shape as Alipay —
     snapshot arrays are [id, user_id, name, phone, wechat, note,
     status, created_at, admin_notes, fee_dzd]. Actions are the bot's
     admin_visa_* handlers (approve / complete / reject + note). */
  function visaRowHtml(r) {
    var notes = (r[8] || []).map(function (n) {
      return "<div>• " + esc(n[0]) + " — " + esc(n[1]) + "</div>";
    }).join("");
    var b = "";
    if (r[6] === "pending") {
      b += '<button type="button" class="btn btn-gold" data-act="admin_visa_approve" data-id="' + esc(r[0]) + '">' + esc(t("visa_approve")) + "</button>";
      b += '<button type="button" class="btn btn-danger" data-act="admin_visa_reject" data-id="' + esc(r[0]) + '">' + esc(t("visa_reject")) + "</button>";
    } else if (r[6] === "approved") {
      b += '<button type="button" class="btn btn-gold" data-act="admin_visa_complete" data-id="' + esc(r[0]) + '">' + esc(t("visa_complete")) + "</button>";
      b += '<button type="button" class="btn btn-danger" data-act="admin_visa_reject" data-id="' + esc(r[0]) + '">' + esc(t("visa_reject")) + "</button>";
    }
    return '<div class="row"><div class="title">' + esc(r[0]) + " " + badge(st(r[6]), r[6] === "pending" ? "gold" : (r[6] === "rejected" ? "red" : "")) + "</div>"
      + '<div class="meta">' + esc(t("user")) + ": " + esc(r[2]) + " (" + esc(r[1]) + ") · "
      + '<a href="tg://user?id=' + esc(r[1]) + '">' + esc(t("contact")) + "</a><br>"
      + esc(t("visa_name")) + ": " + esc(r[2]) + " · " + esc(t("visa_phone")) + ": " + esc(r[3])
      + (r[4] ? " · " + esc(t("visa_wechat")) + ": " + esc(r[4]) : "")
      + (r[5] ? "<br>" + esc(t("visa_cnote")) + ": " + esc(r[5]) : "")
      + "<br>" + esc(t("svc_fee")) + ": " + fmt(r[9]) + " DZD · " + esc(t("created")) + ": " + esc(r[7]) + "</div>"
      + (notes ? '<div class="meta"><b>' + esc(t("visa_admin_notes")) + ":</b>" + notes + "</div>" : "")
      + '<div class="actions">' + b
      + '<input type="text" class="input note-input" data-rid="' + esc(r[0]) + '" placeholder="' + esc(t("visa_note_ph")) + '" style="max-width:220px">'
      + '<button type="button" class="btn" data-act="admin_visa_note" data-id="' + esc(r[0]) + '">' + esc(t("visa_add_note")) + "</button>"
      + "</div></div>";
  }

  function renderUserPage() {
    var u = SNAP.user_detail;
    if (!u) { $("user-detail").innerHTML = ""; return; }
    var html = "";
    var badges = "";
    if (u.banned) badges += " " + badge(t("badge_banned"), "red");
    if (u.frozen) badges += " " + badge(t("badge_frozen"), "red");
    if (u.verify.status === "approved") badges += " " + badge(t("badge_verified"), "gold");
    html += '<div class="user-head">' + esc(u.name) + " (" + esc(u.uid) + ")" + badges + "</div>";
    html += '<p class="muted">' + esc(t("user_title")) + "</p>";

    var contact = "—";
    if (u.contact) {
      contact = esc(u.contact.method) + ": " + esc(u.contact.contact) + " · "
        + esc(u.contact.status === "verified" ? t("contact_verified") : t("contact_claimed"));
    }
    /* v11 profile: display ID (prominent, copyable) + the saved
       account fields. Empty fields show an explicit "not provided"
       state — values are never invented. Older snapshots have no
       u.profile — every read falls back the same way as the bot. */
    var profRec = u.profile || {};
    var dispId = profRec.display_id || ("YS-" + u.uid);
    function profVal(v) {
      return v ? esc(v) : '<span class="not-provided">' + esc(t("not_provided")) + "</span>";
    }
    var prof = '<div class="display-id"><span class="display-id-label">' + esc(t("f_display_id")) + '</span><span class="display-id-value">' + esc(dispId) + "</span>"
      + '<button type="button" class="btn btn-copy" data-act="copy-display-id" data-id="' + esc(dispId) + '">' + esc(t("copy")) + "</button></div>"
      /* v12 overview: rev counter, @username, frozen state. Older
         snapshots lack them — rev shows "—", username "—". */
      + kv(t("f_rev"), fmt(u.rev, 0))
      + kv(t("f_username"), u.username ? "@" + esc(String(u.username).replace(/^@/, "")) : "—")
      + kv(t("f_frozen"), esc(t(u.frozen ? "yes" : "no")))
      + kv(t("f_email"), profVal(profRec.email))
      + kv(t("f_wilaya"), profVal(profRec.wilaya))
      + kv(t("f_daira"), profVal(profRec.daira))
      + kv(t("f_commune"), profVal(profRec.commune))
      + kv(t("f_residence"), profVal(profRec.residence))
      + kv(t("f_lang"), esc(u.lang))
      + kv(t("user"), esc(u.registered ? t("reg_yes") : t("reg_no")))
      + kv(t("f_contact"), contact)
      + kv(t("ref_code"), esc(u.ref_code || "—"))
      + kv(t("f_referred_by"), u.referred_by ? esc(u.referred_by_name) + " (" + esc(u.referred_by) + ")" : "—")
      + kv(t("invited"), fmt(u.invited, 0))
      + kv(t("f_first_seen"), esc(u.first_seen || "—"))
      + kv(t("f_orders_total"), fmt(u.orders_total, 0))
      + kv(t("f_completed"), fmt(u.completed, 0))
      + kv(t("f_dzd_today"), fmt(u.dzd_today) + " DZD");
    if (u.banned) {
      prof += kv(t("f_banned_at"), esc(u.banned_at || "—"))
        + kv(t("f_ban_reason"), esc(u.ban_reason || "—"));
    }
    html += sec(t("sec_profile"), prof);

    /* v12 security state (spec §10): score + level + the five
       flags + recovery codes left. Booleans / counts only — the
       snapshot never carries a password value, TOTP secret or key.
       The TOTP-disable button is a support action: it prompts for
       the required typed reason (admin_totp_disable). */
    var secRec = u.security || {};
    var secLevelKey = secRec.level === "high" ? "sec_level_high"
      : (secRec.level === "medium" ? "sec_level_medium" : "sec_level_low");
    var secHtml = "";
    if (secRec.score != null) {
      secHtml += kv(t("f_sec_score"), fmt(secRec.score, 0) + " / 100 · "
        + esc(t(secLevelKey)) + " · " + fmt(secRec.on_count, 0) + " / 5");
    }
    secHtml += kv(t("f_password_set"), esc(t(secRec.password_set ? "yes" : "no")))
      + kv(t("f_email_verified"), esc(t(secRec.email_verified ? "yes" : "no")))
      + kv(t("f_totp"), esc(t(secRec.totp_enabled ? "yes" : "no")))
      + kv(t("f_antiphish"), esc(t(secRec.anti_phishing_set ? "yes" : "no")))
      + kv(t("f_whitelist"), esc(t(secRec.whitelist_enabled ? "yes" : "no")))
      + kv(t("f_recovery_codes"), fmt(secRec.recovery_codes_left, 0));
    if (secRec.totp_enabled) {
      secHtml += '<div class="row"><div class="actions">'
        + '<button type="button" class="btn btn-danger" data-act="admin_totp_disable" data-id="' + esc(u.uid) + '">' + esc(t("totp_disable")) + "</button>"
        + "</div></div>";
    }
    html += sec(t("sec_security"), secHtml);

    var b = u.balances || {};
    var wd = b.withdrawable || {};
    var balHtml = kv("DZD", fmt(b.dzd) + " DZD")
      + kv("CNY", "¥" + fmt(b.cny))
      + kv("USDT", fmt(b.usdt) + " USDT")
      + kv(t("bal_trial"), "¥" + fmt(b.trial_cny) + " · " + esc(t("bal_trial_vested")) + " ¥" + fmt(b.trial_vested) + " · " + esc(t("bal_trial_pending")) + " ¥" + fmt(b.trial_pending))
      + kv(t("bal_reserved"), "¥" + fmt(b.reserved_cny))
      + kv(t("bal_withdrawable"), Object.keys(wd).map(function (c) { return c + " " + fmt(wd[c]); }).join(" · ") || "—")
      + kv(t("bal_deposited_today"), Object.keys(b.deposited_today || {}).map(function (c) { return c + " " + fmt(b.deposited_today[c]); }).join(" · ") || "—")
      + kv(t("bal_withdrawn_today"), Object.keys(b.withdrawn_today || {}).map(function (c) { return c + " " + fmt(b.withdrawn_today[c]); }).join(" · ") || "—");
    html += sec(t("sec_balances"), balHtml);

    var v = u.verify || {};
    var vHtml = kv(t("status"), badge(verifyLabel(v.status), v.status === "pending" ? "gold" : (v.status === "approved" ? "gold" : (v.status === "rejected" ? "red" : ""))))
      /* v12: level (bot-derived) + reviewed-by + submissions as
         "N of 3 in 30 days". */
      + kv(t("v_level"), esc(v.level === 1 ? t("v_level1") : t("v_level0")))
      + kv(t("v_submitted"), esc(v.submitted || "—"))
      + kv(t("v_reviewed"), esc(v.reviewed || "—"))
      + (v.reviewed_by ? kv(t("v_reviewed_by"), esc(v.reviewed_by)) : "")
      + (v.reason ? kv(t("v_reason"), esc((REASON_LABELS[LANG] || REASON_LABELS.ar)[v.reason] || v.reason)) : "")
      + kv(t("v_photos"), esc(t(v.has_photos && v.has_photos.front ? "yes" : "no")) + " / " + esc(t(v.has_photos && v.has_photos.back ? "yes" : "no")) + " / " + esc(t(v.has_photos && v.has_photos.selfie ? "yes" : "no")))
      + kv(t("v_submissions"), fmt(v.submissions, 0) + (v.submissions_limit != null ? " / " + fmt(v.submissions_limit, 0) : ""));
    var vBtns = "";
    if (v.status === "pending") {
      var opts = REJECT_REASONS.map(function (r) {
        return '<option value="' + r + '">' + esc((REASON_LABELS[LANG] || REASON_LABELS.ar)[r]) + "</option>";
      }).join("");
      vBtns = '<div class="row"><div class="actions">'
        + '<button type="button" class="btn btn-gold" data-act="admin_verify_approve" data-id="' + esc(u.uid) + '">' + esc(t("approve")) + "</button>"
        + '<select class="input reason-sel" data-uid="' + esc(u.uid) + '" style="max-width:170px">' + opts + "</select>"
        + '<button type="button" class="btn btn-danger" data-act="admin_verify_reject" data-id="' + esc(u.uid) + '">' + esc(t("reject")) + "</button>"
        + "</div></div>";
    }
    if (v.status !== "approved") {
      vBtns += '<div class="row"><div class="actions">'
        + '<button type="button" class="btn btn-gold" data-act="admin_mark_verified" data-id="' + esc(u.uid) + '">' + esc(t("mark_verified")) + "</button>"
        + "</div></div>";
    }
    if (v.status !== "none") {
      vBtns += '<div class="row"><div class="actions">'
        + '<button type="button" class="btn btn-danger" data-act="admin_unverify" data-id="' + esc(u.uid) + '">' + esc(t("unverify")) + "</button>"
        + "</div></div>";
    }
    html += sec(t("sec_verify"), vHtml + vBtns);

    /* v12 (spec §10): withdrawal whitelist — the snapshot carries
       MASKED values only; a full destination never renders here.
       Cooling entries show when they become usable. */
    var wl = u.whitelist || {};
    var wlh = kv(t("status"), badge(esc(wl.enabled ? t("wl_enabled") : t("wl_disabled")), wl.enabled ? "gold" : ""));
    if (!(wl.entries || []).length) {
      wlh += '<p class="empty">' + esc(t("wl_empty")) + "</p>";
    }
    (wl.entries || []).forEach(function (e) {
      var ready = e.status === "cooling"
        ? esc(t("wl_cooling")) + (e.active_at ? " · " + esc(t("wl_ready_in")) + " " + esc(e.active_at) : "")
        : esc(t("wl_ready"));
      wlh += '<div class="row"><div class="title">' + esc(e.label || e.type) + " " + badge(ready, "gold") + "</div>"
        + '<div class="meta">' + esc(e.type) + " · " + esc(e.masked) + "</div></div>";
    });
    html += sec(t("sec_whitelist"), wlh);

    /* v12 (spec §10): last 20 activity events, newest first.
       ts is epoch seconds in the snapshot — show a local date. */
    var actList = u.activity || [];
    var acth = "";
    if (!actList.length) acth = '<p class="empty">' + esc(t("act_empty")) + "</p>";
    actList.forEach(function (e) {
      var ats = e.ts;
      var atn = Number(ats);
      if (!isNaN(atn) && atn > 0) {
        var ad = new Date(atn * 1000);
        if (!isNaN(ad.getTime())) ats = ad.toLocaleString();
      }
      acth += '<div class="row"><div class="meta">' + esc(e.event) + (e.detail ? " — " + esc(e.detail) : "") + "<br>" + esc(ats) + "</div></div>";
    });
    html += sec(t("sec_activity") + " (" + actList.length + ")", acth);

    /* v12 (spec §10): connected sessions — Telegram only, honestly.
       The bot cannot list or revoke Telegram devices; the session
       row says so by showing only "Telegram — this account". */
    var sess = (u.sessions && u.sessions.telegram) || {};
    var sesh = kv(t("sess_telegram"), esc(t("yes")))
      + kv(t("sess_since"), esc(sess.active_since || "—"));
    html += sec(t("sec_sessions"), sesh);

    var oh = "";
    if (!u.orders.length) oh = emptyHtml();
    u.orders.forEach(function (o) {
      var recip = "";
      if (o.rail === "wechat") recip = esc(o.recipient.wechat_id) + (o.recipient.wechat_name ? " (" + esc(o.recipient.wechat_name) + ")" : "");
      else if (o.rail === "bank") recip = esc(o.recipient.bank_name) + " · " + esc(o.recipient.bank_account) + (o.recipient.bank_bankname ? " · " + esc(o.recipient.bank_bankname) : "");
      else recip = esc(o.recipient.alipay_id) + (o.recipient.alipay_name ? " (" + esc(o.recipient.alipay_name) + ")" : "");
      oh += '<div class="row"><div class="title">' + esc(o.id) + " " + badge(st(o.status), o.status === "pending" ? "gold" : (o.status === "completed" ? "gold" : (o.status === "declined" ? "red" : ""))) + "</div>"
        + '<div class="meta">¥' + fmt(o.cny) + " · " + fmt(o.dzd) + " DZD · " + esc(t("rate")) + " " + fmt(o.rate) + " · " + esc(t("rail")) + ": " + esc(o.rail)
        + " · " + esc(o.pay_currency) + (o.pay_amount ? " " + fmt(o.pay_amount) : "")
        + (o.trial ? " " + badge(t("badge_free"), "gold") : "") + (o.wallet ? " " + badge(t("badge_wallet"), "") : "")
        + (o.proof ? " " + badge(t("o_proof"), "gold") : "")
        + "<br>" + esc(t("o_recipient")) + ": " + recip
        + (o.proof && o.proof_text ? "<br>" + esc(t("o_proof_text")) + ": " + esc(o.proof_text) : "")
        + "<br>" + esc(t("created")) + ": " + esc(o.created) + "</div>"
        + '<div class="actions">' + userOrderButtons(o) + "</div></div>";
    });
    html += sec(t("sec_orders") + " (" + u.orders.length + ")", oh);

    function walletRows(list, isWithdrawal) {
      var h = "";
      if (!list.length) return emptyHtml();
      list.forEach(function (e) {
        var kindLabel = e.kind === "withdrawal_request" ? t("kind_withdraw")
          : (e.kind === "usdt_deposit" ? t("kind_usdt") : t("kind_deposit"));
        h += '<div class="row"><div class="title">' + esc(kindLabel) + " " + esc(e.id) + " " + badge(st(e.status), e.status === "pending" ? "gold" : (e.status === "completed" ? "gold" : (e.status === "rejected" ? "red" : ""))) + "</div>"
          + '<div class="meta">' + esc(t("amount")) + ": " + fmt(e.amount) + " " + esc(e.currency)
          + (e.method ? " · " + esc(t("method")) + ": " + esc(e.method) : "")
          + (isWithdrawal && e.destination ? " · " + esc(t("wd_destination")) + ": " + esc(e.destination) : "")
          + "<br>" + esc(e.at) + "</div>";
        if (e.status === "pending") {
          h += '<div class="actions">'
            + '<button type="button" class="btn btn-gold" data-act="admin_wallet_confirm" data-id="' + esc(e.id) + '">' + esc(t("confirm")) + "</button>"
            + '<button type="button" class="btn btn-danger" data-act="admin_wallet_reject" data-id="' + esc(e.id) + '">' + esc(t("reject")) + "</button>"
            + "</div>";
        }
        h += "</div>";
      });
      return h;
    }
    html += sec(t("sec_deposits") + " (" + u.deposits.length + ")", walletRows(u.deposits, false));
    html += sec(t("sec_withdrawals") + " (" + u.withdrawals.length + ")", walletRows(u.withdrawals, true));

    var mh = "";
    if (!u.moves.length) mh = emptyHtml();
    u.moves.forEach(function (e) {
      mh += '<div class="row"><div class="meta">' + esc(e.id) + " · " + esc(e.kind) + " " + (e.delta >= 0 ? "+" : "") + fmt(e.delta) + " " + esc(e.currency) + " · " + esc(e.status) + "<br>" + esc(e.at) + "</div></div>";
    });
    html += sec(t("sec_moves"), mh);

    var ah = "";
    if (!u.ads.length) ah = emptyHtml();
    u.ads.forEach(function (a) {
      ah += '<div class="row"><div class="title">' + esc(a.id) + " " + badge(a.side === "sell" ? t("ad_side_sell") : t("ad_side_buy"), a.side === "sell" ? "gold" : "") + "</div>"
        + '<div class="meta">' + esc(t("rate")) + ": " + fmt(a.price) + " · " + esc(t("amount")) + ": ¥" + fmt(a.amount_cny) + " · " + fmt(a.min_cny) + "–" + fmt(a.max_cny) + " · " + esc(t("ad_trades")) + ": " + fmt(a.trades, 0) + "</div></div>";
    });
    html += sec(t("sec_ads") + " (" + u.ads.length + ")", ah);

    var eh = "";
    if (!u.escrow.length) eh = emptyHtml();
    u.escrow.forEach(function (o) {
      eh += '<div class="row"><div class="title">' + esc(o.id) + " " + badge(st(o.status), o.status === "released" ? "gold" : (o.status === "disputed" ? "red" : "")) + "</div>"
        + '<div class="meta">' + esc(o.role === "buyer" ? t("esc_role_buyer") : t("esc_role_seller")) + " · " + esc(t("user")) + ": " + esc(o.other) + " · ¥" + fmt(o.cny) + " · " + fmt(o.dzd) + " DZD · " + esc(t("esc_fee")) + ": " + fmt(o.fee) + " DZD"
        + (o.dispute ? "<br>" + esc(t("esc_dispute")) + ": " + esc(o.dispute) : "")
        + "<br>" + esc(o.created) + "</div></div>";
    });
    html += sec(t("sec_escrow") + " (" + u.escrow.length + ")", eh);

    var alh = "";
    if (!u.alipay.length) alh = emptyHtml();
    u.alipay.forEach(function (r) { alh += alipayRowHtml(r); });
    html += sec(t("sec_alipay") + " (" + u.alipay.length + ")", alh);

    var vih = "";
    if (!u.visa.length) vih = emptyHtml();
    u.visa.forEach(function (r) { vih += visaRowHtml(r); });
    html += sec(t("sec_visa") + " (" + u.visa.length + ")", vih);

    var nh = "";
    if (!u.notes.length) nh = '<p class="empty">' + esc(t("note_empty")) + "</p>";
    u.notes.slice().reverse().forEach(function (n) {
      nh += '<div class="note-line">• ' + esc(n[0]) + " — " + esc(n[1]) + "</div>";
    });
    nh += '<div class="actions" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">'
      + '<input type="text" class="input user-note-input" placeholder="' + esc(t("note_ph")) + '" style="max-width:280px">'
      + '<button type="button" class="btn btn-gold" data-act="admin_note" data-id="' + esc(u.uid) + '">' + esc(t("note_add")) + "</button>"
      + "</div>";
    html += sec(t("sec_notes"), nh);

    var auh = "";
    if (!u.audit.length) auh = emptyHtml();
    u.audit.forEach(function (a) {
      auh += '<div class="row"><div class="meta"><b>' + esc(a[1]) + "</b> · " + esc(a[2])
        + "<br>" + esc(a[0]) + (a[3] ? " — " + esc(a[3]) : "") + "</div></div>";
    });
    html += sec(t("sec_audit"), auh);

    var acts = '<div class="row"><div class="actions">'
      + '<button type="button" class="btn" data-act="fill-balance-user" data-id="' + esc(u.uid) + '">' + esc(t("add_balance")) + "</button>"
      + (u.banned
        ? '<button type="button" class="btn" data-act="admin_unban" data-id="' + esc(u.uid) + '">' + esc(t("unban")) + "</button>"
        : '<button type="button" class="btn btn-danger" data-act="admin_ban" data-id="' + esc(u.uid) + '">' + esc(t("ban")) + "</button>")
      /* v12: freeze / unfreeze (admin_freeze / admin_unfreeze). */
      + (u.frozen
        ? '<button type="button" class="btn btn-gold" data-act="admin_unfreeze" data-id="' + esc(u.uid) + '">' + esc(t("unfreeze")) + "</button>"
        : '<button type="button" class="btn btn-danger" data-act="admin_freeze" data-id="' + esc(u.uid) + '">' + esc(t("freeze")) + "</button>")
      + '<a class="btn" href="tg://user?id=' + esc(u.uid) + '">' + esc(t("contact")) + "</a>"
      + "</div>"
      + '<label class="field"><span>' + esc(t("addbal_currency")) + '</span><select id="ub-currency" class="input"><option value="DZD">DZD</option><option value="CNY">CNY</option><option value="USDT">USDT</option></select></label>'
      + '<label class="field"><span>' + esc(t("addbal_amount")) + '</span><input id="ub-amount" type="text" inputmode="decimal" class="input" placeholder="5000"></label>'
      + '<label class="field"><span>' + esc(t("addbal_reason")) + '</span><input id="ub-reason" type="text" class="input" placeholder="' + esc(t("addbal_reason_ph")) + '"></label>'
      + '<button type="button" id="btn-user-add-balance" class="btn btn-gold" data-act="user-add-balance" data-id="' + esc(u.uid) + '">' + esc(t("addbal_submit")) + "</button>"
      + '<p id="ub-out" class="out" aria-live="polite"></p></div>';
    html += sec(t("sec_actions"), acts);

    $("user-detail").innerHTML = html;
  }

  function showUserPage() {
    var tabs = document.querySelectorAll(".tab");
    tabs.forEach(function (tab) { tab.classList.remove("active"); });
    ["overview", "orders", "wallet", "verify", "members", "audit", "alipay", "visa"].forEach(function (k) {
      var el = $("tab-" + k);
      if (el) el.hidden = true;
    });
    $("user-page").hidden = false;
    renderUserPage();
  }

  function renderTabCounts() {
    var counts = {
      orders: (SNAP.orders || []).length,
      wallet: (SNAP.wallet || []).length + (SNAP.refq || []).length,
      verify: (SNAP.verify || []).length,
      alipay: (SNAP.alipay || []).filter(function (r) { return r[6] === "pending"; }).length,
      visa: (SNAP.visa || []).filter(function (r) { return r[6] === "pending"; }).length,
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
    renderVisa();
    renderAudit();
    renderTabCounts();
    if (SNAP.user_detail) showUserPage();
  }

  /* ---------- actions ---------- */
  function doAction(payload, confirmKey) {
    if (confirmKey && !window.confirm(t(confirmKey))) return;
    sendToBot(payload, $("out"));
  }

  function onActionButton(btn) {
    var act = btn.getAttribute("data-act");
    var id = btn.getAttribute("data-id");
    if (act === "fill-balance" || act === "fill-balance-user") {
      if (act === "fill-balance") {
        $("ab-user").value = id;
        switchTab("members");
        $("ab-user").focus();
      } else {
        var ubAmt = $("ub-amount");
        if (ubAmt) ubAmt.focus();
      }
      return;
    }
    if (act === "copy-display-id") {
      copyText(id, btn);
      return;
    }
    var payload = { action: act };
    /* v10: actions taken on the per-user page carry from_user, so
       the bot's fresh link re-opens the same user page. */
    if (SNAP.user_detail && btn.closest && btn.closest("#user-page")) {
      payload.from_user = SNAP.user_detail.uid;
    }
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
    } else if (act === "admin_get_user") {
      payload.user_id = parseInt(id, 10);
      doAction(payload, null);
    } else if (act === "admin_ban") {
      payload.user_id = parseInt(id, 10);
      var reason = window.prompt(t("ban_reason_prompt"), "");
      if (reason === null) return;
      payload.reason = (reason || "").trim();
      doAction(payload, "confirm_ban");
    } else if (act === "admin_unban") {
      payload.user_id = parseInt(id, 10);
      doAction(payload, "confirm_unban");
    } else if (act === "admin_freeze") {
      payload.user_id = parseInt(id, 10);
      doAction(payload, "confirm_freeze");
    } else if (act === "admin_unfreeze") {
      payload.user_id = parseInt(id, 10);
      doAction(payload, "confirm_unfreeze");
    } else if (act === "admin_totp_disable") {
      /* v12 support TOTP disable: the bot requires a typed reason
         (3–200 chars); it is audit-logged server-side. */
      payload.user_id = parseInt(id, 10);
      var totpReason = window.prompt(t("totp_disable_reason_prompt"), "");
      if (totpReason === null) return;
      payload.reason = (totpReason || "").trim();
      if (payload.reason.length < 3 || payload.reason.length > 200) {
        $("out").textContent = t("err_reason");
        return;
      }
      doAction(payload, "confirm_totp_disable");
    } else if (act === "admin_mark_verified") {
      payload.user_id = parseInt(id, 10);
      doAction(payload, "confirm_verify");
    } else if (act === "admin_unverify") {
      payload.user_id = parseInt(id, 10);
      doAction(payload, "confirm_unverify");
    } else if (act === "admin_note") {
      var rowN = btn.closest(".sec") || btn.closest(".row");
      var inp = rowN ? rowN.querySelector(".user-note-input") : null;
      payload.user_id = parseInt(id, 10);
      payload.note = inp ? inp.value : "";
      if (!payload.note || payload.note.trim().length < 3) {
        $("out").textContent = t("err_note");
        return;
      }
      doAction(payload, "confirm_note");
    } else if (act === "user-add-balance") {
      var out = $("ub-out");
      var uid = parseInt(id, 10);
      var amount = parseFloat(($("ub-amount").value || "").trim());
      var ubReason = ($("ub-reason").value || "").trim();
      if (!uid || uid <= 0) { out.textContent = t("err_user"); return; }
      if (isNaN(amount) || amount === 0 || !isFinite(amount) || Math.abs(amount) > 10000000) {
        out.textContent = t("err_amount"); return;
      }
      if (ubReason.length < 3 || ubReason.length > 200) { out.textContent = t("err_reason"); return; }
      payload = { action: "admin_add_balance", user_id: uid,
                  currency: $("ub-currency").value, amount: amount,
                  reason: ubReason, from_user: uid };
      doAction(payload, "confirm_addbal");
    } else if (act === "admin_alipay_approve" || act === "admin_alipay_complete" ||
               act === "admin_alipay_reject") {
      payload.request_id = id;
      doAction(payload, "confirm_alipay");
    } else if (act === "admin_alipay_note") {
      var rowA = btn.closest(".row");
      var inpA = rowA ? rowA.querySelector(".note-input") : null;
      payload.request_id = id;
      payload.note = inpA ? inpA.value : "";
      if (!payload.note || payload.note.trim().length < 3) {
        $("out").textContent = t("err_reason");
        return;
      }
      doAction(payload, null);
    } else if (act === "admin_visa_approve" || act === "admin_visa_complete" ||
               act === "admin_visa_reject") {
      payload.request_id = id;
      doAction(payload, "confirm_visa");
    } else if (act === "admin_visa_note") {
      var rowV = btn.closest(".row");
      var inpV = rowV ? rowV.querySelector(".note-input") : null;
      payload.request_id = id;
      payload.note = inpV ? inpV.value : "";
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
    /* D6 (v12 audit): "visa" was missing from this list, so
       clicking the Visa tab hid every tab page and blanked the
       panel. All 8 tabs must be listed here. */
    ["overview", "orders", "wallet", "verify", "members", "audit", "alipay", "visa"].forEach(function (k) {
      var el = $("tab-" + k);
      if (el) el.hidden = (k !== key);
    });
    var up = $("user-page");
    if (up) up.hidden = true;
  }

  /* ---------- boot ---------- */
  /* The gate mode the panel is showing (null once the panel renders).
     Kept so a language switch re-applies the right gate text instead
     of the data-i18n default. */
  var GATE_MODE = null;
  function showGate(mode) {
    GATE_MODE = mode;
    $("gate").hidden = false;
    $("panel").hidden = true;
    var key = mode === "denied" ? "gate_denied"
      : (mode === "nodata" ? "gate_no_data"
      : (mode === "expired" ? "gate_expired" : "gate_need_tg"));
    $("gate-text").textContent = t(key);
    /* The owner can recover from "no data" and "expired" in one tap
       (Request data sends admin_get_state to the bot); a denied or
       non-Telegram open has no recovery action here. */
    $("btn-request-data").hidden = !(mode === "nodata" || mode === "expired");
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
    document.querySelectorAll("[data-ofilter]").forEach(function (chip) {
      chip.addEventListener("click", function () {
        ORDER_FILTER = chip.getAttribute("data-ofilter");
        document.querySelectorAll("[data-ofilter]").forEach(function (c) {
          c.classList.toggle("active", c === chip);
        });
        renderOrders();
      });
    });
    document.querySelectorAll("[data-wfilter]").forEach(function (chip) {
      chip.addEventListener("click", function () {
        WALLET_FILTER = chip.getAttribute("data-wfilter");
        document.querySelectorAll("[data-wfilter]").forEach(function (c) {
          c.classList.toggle("active", c === chip);
        });
        renderWallet();
      });
    });
    $("btn-back-members").addEventListener("click", function () { switchTab("members"); });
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
    var parsed = parseSnapshot();
    if (!parsed.snap) {
      /* v12: an expired (or wrong-version / corrupt) link is NOT "no
         data" — it is a dead link whose remedy is a fresh one. A
         missing fragment means the page was opened bare. */
      showGate(parsed.error === "expired" || parsed.error === "bad"
        ? "expired" : "nodata");
      return;
    }
    SNAP = parsed.snap;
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
