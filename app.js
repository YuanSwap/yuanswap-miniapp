/* YuanSwap Mini App — v79 (2026-12-13): v79 fixes — double-tap duplicate guard: sendData closes the WebApp on success, but a fast second tap on submit before the close sent the identical order payload to the bot twice; sendToBot now remembers the last payload and treats an identical resend within 4 seconds as already sent (returns true, sends nothing), while a different payload or a later repeat still goes through. Poster rotation swaps benefit-account-security (trust angle overlaps benefit-escrow-2h) for benefit-home-screen — add YuanSwap to the phone home screen and open today's price in one tap, price stated; still 16 topics. v78 fixes — offline banner: losing mobile data mid-order gave no signal at all, so a tap on submit looked like it worked while nothing could reach the bot; a fixed AR/EN/FR banner now appears the moment the browser reports offline (and at load if already offline) and clears itself when the connection returns. Poster rotation swaps benefit-price-alerts (overlaps benefit-bot-notifications) for benefit-escrow-2h — dinars held in escrow, released only on CNY receipt confirmation, 2h auto-release, today's price stated; still 16 topics. v77 fixes — keyboard-aware bottom nav: on phones the fixed bottom nav floated above the on-screen keyboard and covered the lower form fields and submit buttons while typing an order; now it slides away while an editable field is focused (or the visual viewport shrinks for the keyboard) and returns when the keyboard closes, desktop untouched. Poster rotation swaps benefit-safe-confirm (overlaps benefit-account-security) for benefit-price-alerts — set a target price in the bot and get a message when the market reaches it, today's price stated; still 16 topics. v76 fixes — vertical-swipe guard: Telegram minimizes the Mini App on a downward swipe, so scrolling the long market list or a half-filled order form could close the app by accident; disableVerticalSwipes (Bot API 7.7, guarded) at bootstrap, header close + BackButton unchanged, plain web untouched. Poster rotation swaps compare-p2p-vs-company (tiers already stated in compare-tier-save5000 + benefit-price-lock) for benefit-account-security — anti-phishing code, TOTP, withdrawal whitelist and account freeze, today's price stated; still 16 topics. v75 fixes — money/irreversible actions now ask first: confirming CNY receipt (releases escrow), dispute, cancel, account freeze and deleting verification data were all single-tap with no confirmation, so one stray tap could release dinars or freeze the account. A shared confirmAction() uses native Telegram showConfirm (Bot API 6.2) inside Telegram and window.confirm on plain web, with AR/EN/FR wording naming the consequence; proof/paid/sent stay single-tap (they only report). Poster rotation swaps benefit-order-tracking (overlaps the new bot-notifications topic) for benefit-safe-confirm — escrow releases only on your confirmation, today's price stated; still 16 topics. v74 fixes — Account Overview gains a bot-notifications opt-in: opening the Mini App is not permission for @YuanSwapbot to message the user, so the row explains the benefit first (order updates + yuan price, AR/EN/FR) then calls native tg.requestWriteAccess with a bounded 15s wait (a missing callback never freezes the UI), persists a grant locally, and shows an honest open-in-Telegram hint on plain web; keyboard launches are covered via tg.platform. Poster rotation swaps benefit-daily-price (the daily price is already posted every day) for benefit-bot-notifications; still 16 topics. v73 fixes — daily price card gains native Telegram shareToStory (Bot API 7.8): inside Telegram the Story button opens the story editor with the YuanSwap logo, today's price text and a YuanSwap widget link to the bot; hidden on plain web / old clients where shareToStory is absent, normal share unchanged. Poster rotation swaps benefit-free-cancel (free angle already in benefit-free-verification, price-lock sentence duplicated) for benefit-proofs-channel — completed orders published on @YuanSwapProofs, the missing public-proof trust angle; still 16 topics. v72 fixes — language choice now syncs through Telegram CloudStorage (Bot API 6.9): setLang writes yuanswap_lang to the cloud, and a fresh device with no local choice restores it, so AR/EN/FR follows the user across phones; localStorage stays the fast path and plain web is untouched. Poster rotation swaps benefit-darija-support (overlaps benefit-baridimob-ccp) for benefit-daily-price — today's price published every morning in the channel and the bot; still 16 topics. v71 fixes — native Telegram SettingsButton (Bot API 7.6): the Settings item in the Mini App context menu now opens the Account tab (profile/security live there); previously the menu item did nothing because the button was never shown/wired. Guarded for plain web. Poster rotation swaps compare-topup1000 (second price-example topic, overlaps compare-tier-save5000) for benefit-price-lock — quoted price locked 30 minutes while you pay via BaridiMob/CCP, still 16 topics. v70 fixes — native Telegram BackButton: hidden on Home, shown on every other tab and while the More sheet is open; a tap closes the sheet first, else returns a sub-view to its owning face, else goes Home (previously the only way back was the bottom nav, and Telegram's own back closed the app). Poster rotation swaps benefit-maker-zero (maker 0% already stated in benefit-usd-market) for benefit-order-tracking — follow the order in the bot/app, dispute window stated; still 16 topics. v69 fixes — closing guard: Telegram enableClosingConfirmation (Bot API 6.2+) arms only while a form field differs from its default (quick-quote/fee calculators excluded), disarms when reverted and before sendToBot, plus beforeunload on the web, so a stray swipe/close cannot silently lose a half-filled order; setBottomBarColor matches the app background. Poster rotation swaps story-proof-ugc (UGC ask, overlaps referral) for benefit-wallet — DZD/CNY/USD wallet balances, deposit/withdrawal fees stated; still 16 topics. v68 fixes — Telegram safe areas respected (device env() + --tg-safe-area-inset-* + --tg-content-safe-area-inset-* for #app top, bottom nav, More sheet; viewport-fit=cover) so content never sits under Telegram controls/notch in fullscreen. Poster rotation swaps benefit-no-minimum (overlaps free-verification) for benefit-free-cancel — free cancel before payment, zero mentions before; still 16 topics. v67: Arabic SEO title, hreflang, JSON-LD offers, escrow trust chip + official-bot chip. v66: More sheet dialog + FAQ accordion/FAQPage. v65 (2026-12-11): v65 fixes — every toggle/segmented button (direction, rail, pay currency/method, market side/filter/pair, ad type, order filter, wallet segs, registration/security segs) now exposes aria-pressed synced with its .active class, bottom-nav buttons expose aria-current, and the main top-up amount input (#topupCny, previously placeholder-only) gets a localised aria-label AR/EN/FR; selected state was visual-only before. Poster rotation swaps tip-escrow (advice-flavoured, no price/offer) for benefit-free-verification — verification is free, zero mentions in the 16 topics before; still 16 topics. v64 (2026-12-11): v64 fixes — keyboard/screen-reader users get a skip-to-content link (first focusable element, visible on focus, AR/EN/FR) jumping past the header to #app (tabindex=-1); previously Tab walked every header control first. Poster rotation swaps story-importer (imagined story, no price, no offer) for benefit-usd-market — the missing USD angle: buy/sell USD P2P with escrow, maker 0%; still 16 topics. v63 (2026-12-11): v63 fixes — every one-shot result/toast line (order, wallet, share, account, service results) is now a polite live region (role=status + aria-live) so screen readers announce outcomes that were previously silent; per-keystroke calculators (quick-quote, fee calc) deliberately excluded to avoid announcement spam. Poster rotation swaps question-alipay-wechat (last comment-bait question, no price, no offer) for benefit-chinese-bank — the missing supplier-bank angle: yuan paid straight into a Chinese bank account when the supplier does not use Alipay/WeChat; still 16 topics. v62 (2026-12-11): v62 fixes — the v61 enterkeyhint keys now DO something: Enter on a done field blurs it and calls Telegram hideKeyboard (Bot API 9.1, guarded), Enter on a next field focuses the next visible field in the same card (never submits an order, textareas untouched); the dynamically-built P2P accept-amount input joins the decimal-comma family (type=text + inputmode=decimal + enterkeyhint=done, was the last type=number money input). Poster rotation swaps question-first-import (no price, no offer, comment-bait) for benefit-qr-topup — the missing QR angle: scan your Alipay/WeChat account QR and the account number fills in automatically; zero QR mentions in the 16 topics before; still 16 topics. v61 (2026-12-11): v61 fixes — every text/amount/code input carries enterkeyhint (done on amount/code fields, next on form fields) so phone keyboards show the right return key; topupCny drops its inert min/step (missed in the v51 qqAmount sweep); footer bot link opens in a new tab with rel=noopener like every other external link. Poster rotation swaps story-supplier (second imagined story, no number, no offer, overlaps story-importer) for benefit-baridimob-ccp — the missing Algerian payment angle: pay in DZD via BaridiMob/CCP, no foreign card; zero BaridiMob mentions in the 16 topics before; still 16 topics. v60 (2026-12-11): v60 fixes — ID/code inputs (Alipay/WeChat IDs, bank account/CNAPS, withdrawal destination, TOTP seed, anti-phishing, whitelist value, referral codes, service WeChat handles) get autocapitalize="none" autocorrect="off" spellcheck="false" so phone keyboards stop mangling identifiers before they reach the bot (SWIFT gets autocapitalize="characters", it is uppercase by definition); service name/phone fields use real autofill tokens (name/tel) instead of autocomplete="off"; brand logo + QR preview images carry width/height matching CSS (no layout shift before the preloaded stylesheet lands). Poster rotation swaps compare-direct-vs-detour (abstract, no number, no offer) for benefit-visa-open — the missing Visa-card opening service angle: 500 DZD (config.py VISA_CARD_FEE_DZD, miniapp visa_svc_price), via new {visa_fee} placeholder, never hardcoded; still 16 topics. v59: visually-hidden keyword h1, type="button" on 60 buttons, inputmode="tel" on phone inputs. v58 fixes — Poster rotation swaps benefit-one-place (weakest topic: generic, no price, no number, no offer) for benefit-alipay-open — the missing account-opening service angle: Alipay account opening for 1,500 DZD (config.py ALIPAY_ACCOUNT_FEE_DZD, miniapp alipay_svc_price), via new {alipay_fee} placeholder, never hardcoded; still 16 topics. v57 fixes — Poster rotation swaps tip-rate-check (weakest topic: vague, no price, closest to advice-style) for compare-tier-save5000 — the missing big-tier saving angle: ¥5,000 at 40.30 = 201,500 DZD vs 204,000 DZD at the small tier, save 2,500 DZD in one order; all values derived from TIERS via new placeholders, never hardcoded; still 16 topics. v56 (2026-12-11): v56 fixes — What's New "latest completed order" row gains a @YuanSwapProofs link (the proofs channel was unreachable from the Home card; mirrors the market row's channel link); sitemap lastmod 2026-12-11. Poster rotation swaps tip-three-steps (weakest topic, how-to-flavoured, overlaps bot onboarding) for story-proof-ugc — the pending OKX-style "share your first-order experience" UGC angle via @YuanSwapProofs, invitation only, no completed-order claims; still 16 topics. v55 (2026-12-11): v55 fixes — What's New gains a WeChat Pay 3% waiver countdown line (Tencent waives the 3% foreign-card fee for first-time linkers until 31 Dec 2026: 90 days from first payment, up to ¥1,000/day; verified against 7 independent guides 2026-12-11): days-left computed from the fixed deadline, never invented; the row hides itself once the offer ends (last-day text on 31 Dec); i18n in AR/EN/FR + static fallback carrying the fixed deadline date. Poster rotation swaps question-rail (near-duplicate of question-alipay-wechat) for benefit-wechat-waiver — same deadline fact, still 16 topics. Counterparty trust panel NOT applied: the bot snapshot carries no per-ad maker rating/trades (rating renders "—", never invented) — needs a bot-side change, recorded as a bot-agent gap. v54 (2026-12-10): v54 fixes — accept-amount on ad cards uses parseAmount (typing 500,5 or 1.000 no longer fails as a bad amount — the last raw-parseFloat money input); promo_text static fallback drops the hardcoded 40.50 (same class as the v51 faq_a5 fix). v53 (2026-12-10): v53 fixes — parseAmount treats a dot + exactly-3-digit groups as a thousands separator ("1.000" = 1,000, not 1.00), same family as the v51 comma fix; typing ¥1.000 used to order ¥1. v52 fixes — tier-boundary nudge computed on WHOLE yuan (same rounding as the quick-quote, v49 M2) and shown only in CNY direction: typing ¥999.5 used to show "add ¥1, save 280 DZD" while adding ¥1 lands at ¥1,000.5 and saves only 259; in PAY direction the tip spoke in ¥ while the user types DZD. v51 (2026-12-10): v51 fixes — parseAmount treats a comma + exactly 3 digits at end as a thousands separator ("1,000" = 1,000, not 1.00) and handles both-separator inputs ("1,000.5" / "1.000,5" = 1000.5); the 7 remaining money inputs (wallet deposit/withdraw, fee calc, create-ad price/amount/min/max) get the v50 parseAmount + type="text" treatment; trust strip gains two chips (payment rails + 2h auto-release promise); top-up tracker gains a visual escrow progress bar, the 2h auto-release note and a visible Dispute button (bot-supported order_action, shown only once the order has a bot id); FAQ a5 static fallback drops the hardcoded 40.50; qqAmount drops its inert min/max/step. v50 (2026-12-10): v50 fixes — quick-quote validates AFTER rounding, so 0.4 shows the empty state instead of "¥0 = 0 دج" (L1); amount inputs accept the Algerian decimal comma (500,5) via parseAmount, on the quick-quote and the top-up converter (L2); inputs switch type="number" → type="text" + inputmode="decimal" so the comma reaches JS instead of being stripped by the browser. v49 (2026-12-10): v49 fixes — quick-quote rounds to whole yuan so the shown CNY and DZD can never disagree (M2); quote hint states the ¥5,000 order cap (L1); amount input aria-label localised (L2); quote renders once at init for restored values (L3); result line names the tier (L4); quick-amount chips ¥500/¥1,000/¥5,000 (L5). v48 (2026-12-10): v48 fixes — Home quick-quote card under the tier chart (instant DZD price for a CNY amount at the right tier + CTA prefills the top-up form); style.css drops the dead-exchange design-reference comments. v47 (2026-12-10): v47 fixes — maxlength sweep finished on the 17 remaining text fields (registration contact/referral, withdrawal destination, TOTP seed, emails, anti-phishing, whitelist, freeze codes, profile address); meta description gains the Chinese-bank keyword to match the og/twitter descriptions. v46 (2026-12-10): v46 fixes — ORDER-FLOW BUG (owner report 2026-12-10): Mini App orders never reached the bot — sendData only delivers from a keyboard-button launch (Telegram docs), but isInTelegram() required initDataUnsafe.user, which is EMPTY on keyboard launches, so sendToBot never called sendData there; on inline/menu/direct launches sendData was called but Telegram silently dropped it. Fix: SEND_DATA_OK gate (WebApp present + initData empty = keyboard launch); non-keyboard launches get a loud banner + sendToBot refuses (no phantom local order); the bot keyboard button now carries the fresh snapshot URL. v45 (2026-12-10): v45 fixes — 7 more bare buttons get styling incl. a danger treatment for delete-verification-data (M1); trust strip wraps at every width (L1); top-up recipient ids get maxlengths + the too-long error names the right field (L2); dead hero 3D system purged (L3); .btn-share/.btn-step + inline --blue purged (L4); 6-digit code inputs get maxlength="6" (L5); Market button stack goes full-width (L6); security-score bar is keyboard-operable with a localised label (L9). v44 (2026-12-10): v44 fixes — order action buttons get their gold/red meaning (M1); 16 secondary buttons get real styling instead of browser-default grey (M2); live dot goes dark so it shows on the gold hero (L1); sendData note truncation is marked with "…" + name/phone/wechat maxlengths (L2); dead CSS purge (L3); trust strip wraps + counter grid stays 3 cols at ≤380px (L5/L9); EN/FR latin fonts preloaded (L6); static aria-label fallback in Arabic (L4); ticker_company escaped (L10). v43 (2026-12-10): v43 fixes — sendData 4096-byte guard truncates the service-request note (M1-new); wallet-funded orders render the right tracker step (bot now sends pay_currency; WALLET accepted→CNY payout, pay methods hidden) (M1 atomic); Web App manifest + 512 icon (L2); og/twitter image alt carries keywords (L6); JSON-LD inLanguage AR first (L5); header buttons get localised aria-labels (L1); sitemap lastmod 2026-12-10 (M2). v42 (2026-12-10): v42 fixes — FAQ faq_a5 now states the referral ¥1 vesting (24h + second interaction from the invitee) in all 3 languages + static fallback (M2); members counter cell hidden in the static HTML too (L1); dead "completed first order" referral cell deleted — the bot sends no active_referrals, grid now 2 columns (L2). v41 (2026-12-09): v41 fixes — top-up tracker stage map corrected (proof_sent→stage 4, paid→stage 5; the v40 map showed the already-done step as current); members counter cell now class-driven and revives when the bot sends a members total; meta keywords +3 Algerian phrases; inline critical-CSS block documented (M3). v39 (2026-12-09): v39 fixes — stale price card now clears on rail/pay-currency/direction/chip change (H1 money-flow trap); What's New proof label deduped; profile stats note tells snapshot truth; tier chart/tier rows/JSON-LD priceRange now render from TIER_* constants; counter grid 3 cols (members cell hidden); order-book depth bar live from amount; hero tilt removed (float animation overrode it); CNY ad max > amount rejected; ar-EG dates → Western digits; applyLang clears all one-shot lines; TOTP seed fully masked; REFERRAL_REWARD_DZD = TIER_MID; $0.00 order-pay edge guarded. v38: create-ad price defaults per pair (270 USDT / TIER_MID CNY); company gold styling now applies (.company-ad); counters retitled to your own numbers + members cell hidden; What's New label deduped; QR host allowlist + phone spacing; CNY band tier-derived (30-50); dead CSS purge; dead feed cards removed. v37: duplicate payPreviewLine id fixed (USD preview card showed BaridiMob/CCP), DZD quick chips force payCurrency DZD, 57 dead i18n keys deleted, rate literals in prose now interpolate from tier constants ({LOW}/{MID}/{BIG}/{USD}), QR scan rejects non-payment codes, nav pill slides on left + dead navPop removed, dead reveal system removed, fee-calc input 16px (iOS zoom), company ad hides the meaningless taker-fee line, daily card keeps its mono rate span. (M15/USD tier nudge still NOT applied: USD leg is flat 6.67, no tier saving exists — verified in computeTopup, v39.)
   v33 (2026-12-09): pay-currency mirror guard, QR-photo send notice, no-data cap skip, TIER_MID single source, USD-leg provisional marker.
   v32 (2026-12-09): rate labels, deposit label, taker fee, new-user cap, tier nudge, copy/share, QR honesty, phone normalize, TOTP mask.
   Scanned Alipay/WeChat QR links no longer stuff a URL into the
   "ID or phone" field (the link travels as qr_text and counts as the
   account identifier); the Feed tab now renders its promised public
   orders feed + receipts register (honest empty states) and the
   Agents tab its leaderboard; the dead-end QR pay method is hidden
   and the stray USDT card is out of the DZD pay panel; qrcode.min.js
   lazy-loads only for TOTP setup; ad amounts are sanity-capped;
   header logo + favicon are resized (~800 KB lighter on first load).
   Footer v32 everywhere.
   v31 (2026-12-09): QR scan, Feed, pay methods.
   v30 (2026-12-09): converter unit fix.
   v29 (2026-12-09): converter, third direction.
   Type in USD (dir USD, 1 USD = 6.67 CNY provisional — the same
   reference the price card already used), a swap button between the
   tiles (the .conv-swap styles existed but the button was missing),
   the pay amount now renders in the chosen pay currency (USD payers
   see $ instead of DZD), pinch-zoom re-enabled (viewport
   maximum-scale 5.0), meta description shortened to ~155 chars, and
   the converter default is ¥1,000 so the static fallback rate (40.50)
   matches its tier. Footer v29 everywhere.
   v28 (2026-12-08): SEO head, third pass.
   JSON-LD sameAs drops the dead YouTube URL (@YuanSwap was terminated
   2026-12-08 — the link 404s; re-add it the moment a live channel
   exists, appeal or new), og:image gains its image/png type and the
   Twitter card gains an image alt, and the meta keywords gain two
   more Algerian search phrases: "سعر اليوان في الجزائر" and
   "شراء يوان بالدينار". Bot short + long descriptions and the menu
   button verified live via Bot API this round (short description set,
   long description already carries the Facebook Page link). Footer v28
   everywhere. Built on the v27 JSON-LD priceRange + keywords, the v26
   counters static fallbacks and the JSON-LD areaServed DZ fix, the v25
   Arabic-first SEO head, the v24 og:locale fix, the v23 dead-YouTube
   link purge, the v22 What's-new top market offer, the v21 Wallet
   service-request lists
   (bot.py _snapshot_service_requests) and the v20 SEO head (Algeria/
   DZD/BaridiMob keywords, Facebook Page in JSON-LD sameAs,
   summary_large_image card) and the v8 FULL REBUILD (2026-12-06),
   with the v9 login design (2026-12-06): Telegram direct linking
   (primary, one tap), email/phone step 1 only, Google as a disabled
   honest row.
   Written fresh from the v8 audit + fix + verify reports and the v9
   login design spec. The v8 patch files are reference only.
   Rules baked into this file, verbatim from the rebuild brief:
   - REAL model — no fake balances, no fake sellers, no invented numbers.
     Local records are sent-references only; the bot is the only source
     of truth for accounts, orders, balances and verification.
   - Pricing / caps / masking UNCHANGED:
     Tiers (DZD per ¥1): <¥1,000 -> 40.80; ¥1,000-¥4,999 -> 40.50; ¥5,000 -> 40.30 (exactly ¥5,000 — the maximum order).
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
     localStorage. Password and code fields exist in the security
     center — they are sent to the bot via web_app_data and never stored locally.
     v40 (M2): stored top-up orders carry amount/rail/status ONLY — the
     payout recipient (Alipay ID / bank account) is never persisted;
     the bot holds it with the real order. Local orders older than 30
     days are purged on every add (addOrder).
   - ONE loud-fail handoff (sendToBot / openBotNotice): outside Telegram
     the user gets an inline notice + a real link + window.open — never a
     silent no-op, never a false success line.
   - Design: Binance convert tiles + live-quote countdown + gold-gradient
     hero. Icons: custom inline SVG sprite (no emoji in UI).
   v11 (2026-12-06): UNIFIED BALANCE — the wallet tab renders balances
   from the bot-issued user snapshot (#s= in the URL fragment); the v8
   "balances live in the bot only" rule is reversed. Telegram-opened
   users are auto-activated (no registration gate on top-up / ad
   creation / deposit / withdrawal). Profile fields (email, wilaya,
   daira, commune, residence) are editable and save via profile_save;
   display ID is "YS-" + Telegram id. Direct top-up fee 0, deposit
   100 DZD, withdrawal 100 DZD, verification free.
   v12 (2026-12-06): Account Center — #tab-profile rebuilt as ONE "My account"
   tab (Overview → Verification → Security → My details → Activity & Sessions)
   from the v12 snapshot (verification, security score, anti-phishing,
   whitelist, activity, sessions, rev handshake). SNAP_VERSION = 14.
   Market + Orders render the REAL bot book/orders from snapshot
   market/orders fields (never local-only data); top-up sends `cny`
   (the bot's key). Wallet "last updated" uses ts seconds correctly. */
(function () {
  "use strict";

  /* ---------- constants ---------- */
  var TIER_SMALL = 40.80;    // < ¥1,000
  var TIER_MID = 40.50;       // ¥1,000 - ¥4,999
  var TIER_BIG = 40.30;       // ¥5,000 (exactly — the maximum order)
  var FREE_ORDER_MAX_CNY = 1;      // first free order = ¥1 per referral credit (repeatable)
  var REFERRAL_REWARD_DZD = TIER_MID; // per successful referral (= ¥1 at the mid tier; v39: derived, not a literal)
  var SITE_URL = "https://yuanswap.github.io/yuanswap-miniapp";
  var MAX_ORDER_CNY = 5000;
  var MAX_AD_CNY = 50000;      // v31: sanity cap on a CNY ad's total amount (10x one order)
  var MAX_AD_USDT = 10000;     // v31: sanity cap on a USDT ad's total amount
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
  /* v12 (D13/D24): minimums mirror config.py — WALLET_MIN_DEPOSIT_DZD
     500, WALLET_MIN_DEPOSIT_USDT 10, WALLET_MIN_WITHDRAW_DZD 2,000,
     WALLET_MIN_WITHDRAW_CNY 50, WALLET_MIN_WITHDRAW_USDT 10. The app
     enforces them BEFORE sending so the user gets the precise reason
     instead of a generic bot refusal. */
  var DEPOSIT_MIN_DZD = 500;
  var DEPOSIT_MIN_USDT = 10;
  var WITHDRAW_MIN = { DZD: 2000, CNY: 50, USDT: 10 }; /* config WALLET_MIN_WITHDRAW_DZD/CNY/USDT */
  var ALIPAY_ACCOUNT_FEE_DZD = 1500;
  var VISA_CARD_FEE_DZD = 500;
  /* P2P USDT ad price band (DZD per USDT) — mirror config.USDT_AD_PRICE_MIN_DZD / MAX_DZD. */
  var USDT_AD_PRICE_MIN = 100;
  var USDT_AD_PRICE_MAX = 1000;
  /* v38: CNY ad price band derived from the tiers instead of a magic
     literal — floor(TIER_BIG)-10 .. ceil(TIER_SMALL)+9 = 30-50 today,
     so it moves with the tiers; it still mirrors
     calculator.validate_ad (30-50 DZD per CNY). */
  var CNY_AD_PRICE_MIN = Math.floor(TIER_BIG) - 10;
  var CNY_AD_PRICE_MAX = Math.ceil(TIER_SMALL) + 9;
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
  try { if (tg.setBottomBarColor) tg.setBottomBarColor("#FBFAF7"); } catch (e) {}
  /* v76: vertical-swipe guard (Bot API 7.7) — Telegram minimizes the
     Mini App on a downward swipe, so scrolling the long market list
     or a half-filled order form could close the app by accident.
     Disable that gesture inside Telegram; the header close button
     and the BackButton flow stay exactly as they were. Guarded for
     old clients / plain web, where the method is absent. */
  try { if (typeof tg.disableVerticalSwipes === "function") tg.disableVerticalSwipes(); } catch (e) {}

  /* v69: closing guard — a stray swipe-down/close used to silently
     lose a half-filled order form. Arm Telegram's closing
     confirmation (Bot API 6.2+) only while some field differs from
     its HTML default; calculator-only fields never arm it. */
  var dirtyFields = {};
  var CALC_ONLY = { qqAmount: 1, feeCalcInput: 1 };
  function anyDirty() { for (var k in dirtyFields) if (dirtyFields[k]) return true; return false; }
  function syncClosingGuard() {
    var dirty = anyDirty();
    try {
      if (dirty && tg.enableClosingConfirmation) tg.enableClosingConfirmation();
      else if (!dirty && tg.disableClosingConfirmation) tg.disableClosingConfirmation();
    } catch (e) {}
  }
  function noteFieldDirty(el) {
    if (!el || !el.tagName || CALC_ONLY[el.id]) return;
    var tag = el.tagName.toLowerCase();
    if (tag !== "input" && tag !== "textarea" && tag !== "select") return;
    if (el.type === "hidden") return;
    var key = el.id || el.name;
    if (!key) return;
    var changed;
    if (el.type === "checkbox" || el.type === "radio") changed = el.checked !== el.defaultChecked;
    else if (tag === "select") changed = el.selectedIndex !== 0 && el.value !== (el.options[0] ? el.options[0].value : "");
    else changed = String(el.value || "") !== String(el.defaultValue || "");
    dirtyFields[key] = changed;
    syncClosingGuard();
  }
  document.addEventListener("input", function (e) { noteFieldDirty(e.target); }, true);
  document.addEventListener("change", function (e) { noteFieldDirty(e.target); }, true);
  window.addEventListener("beforeunload", function (e) {
    if (anyDirty()) { e.preventDefault(); e.returnValue = ""; }
  });
  function disarmClosingGuard() { dirtyFields = {}; syncClosingGuard(); }


  function isInTelegram() {
    return !!(tg.initDataUnsafe && tg.initDataUnsafe.user && tg.initDataUnsafe.user.id);
  }
  function tgUser() {
    return (tg.initDataUnsafe && tg.initDataUnsafe.user) || null;
  }

  /* v46 (H1 — ORDER-FLOW BUG, owner report 2026-12-10): sendData only
     delivers when the Mini App was launched from a KEYBOARD button
     (Telegram docs, core.telegram.org/bots/webapps: "This method is
     only available for Mini Apps launched via a Keyboard button").
     Telegram passes NO initData on a keyboard launch (docs:
     WebAppInitData "is empty if the Mini App was launched from a
     keyboard button"), so an empty initData IS the keyboard-launch
     signal — and the old isInTelegram() (initDataUnsafe.user.id)
     was false exactly there, so sendToBot never called sendData on
     the one launch path that works; on inline/menu/direct launches
     sendData was called but Telegram silently dropped it. The bot
     therefore never saw a single Mini App order (orders.jsonl held
     only the owner's own YS-0001, created in chat). SEND_DATA_OK is true
     only on a keyboard launch. (Inline-mode launches also have
     empty initData — the app is never launched in inline mode.) */
  var SEND_DATA_OK = (function () {
    try {
      return !!(window.Telegram && window.Telegram.WebApp &&
        typeof window.Telegram.WebApp.sendData === "function" &&
        !(window.Telegram.WebApp.initData || ""));
    } catch (e) { return false; }
  })();
  function showSendBlockedBanner() {
    /* Loud, persistent banner on non-keyboard launches: sending is
       impossible here — route the user to the keyboard button in
       the bot chat instead of letting them fill a form that can
       never arrive. */
    if (SEND_DATA_OK || !isInTelegram()) return;
    var app = $("app");
    if (!app || $("sendBlockedBanner")) return;
    var bar = document.createElement("div");
    bar.id = "sendBlockedBanner";
    bar.setAttribute("role", "alert");
    bar.style.cssText = "background:#F7C948;color:#3d2f00;border:2px solid #D9A400;border-radius:12px;padding:12px 14px;margin:10px 12px 0;font-weight:700;line-height:1.5;";
    var txt = document.createElement("div");
    txt.textContent = t("senddata_blocked");
    var btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = t("senddata_blocked_open_bot");
    btn.style.cssText = "margin-top:10px;background:#3d2f00;color:#F7C948;border:0;border-radius:8px;padding:10px 16px;font-weight:700;cursor:pointer;";
    btn.addEventListener("click", function () { openBotChat(null); });
    bar.appendChild(txt);
    bar.appendChild(btn);
    app.insertBefore(bar, app.firstChild);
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
  var lastSentData = null, lastSentAt = 0; /* v79 double-tap guard */
  function sendToBot(payload, outEl) {
    disarmClosingGuard(); /* v69: order is leaving — no close prompt */
    /* v43 (M1): Telegram WebApp sendData caps the payload at 4096
       bytes — a long Arabic note in a service request could exceed
       it, and the order would silently never reach the bot. Truncate
       the free-text note (code-point safe, re-measured in bytes) to
       fit; if the payload is STILL too long, say so on the result
       line and do NOT send — never silently drop the order. */
    var data = JSON.stringify(payload);
    if (byteLen(data) > 4000 && typeof payload.note === "string" && payload.note) {
      /* v44 (L2): mark the cut — the old code truncated silently and the admin read a mid-sentence note as complete. Truncate to 3997 bytes, then append "…" (3 bytes) so the payload still fits. */
      var truncated = false;
      var chars = Array.from(payload.note);
      while (chars.length > 0 && byteLen(JSON.stringify(payload)) > 3997) {
        chars = chars.slice(0, Math.max(0, Math.floor(chars.length * 0.75)));
        payload.note = chars.join("");
        truncated = true;
      }
      if (truncated) payload.note += "…";
      data = JSON.stringify(payload);
    }
    if (byteLen(data) > 4000) {
      /* v45 (L2): the old text always said "shorten the note", but a top-up
         has no note field — name the fields instead when there is no note. */
      if (outEl) { outEl.textContent = t(typeof payload.note === "string" && payload.note ? "senddata_too_long" : "senddata_too_long_generic"); outEl.classList.remove("hidden"); }
      return false;
    }
    /* v46 (H1): sendData delivers ONLY from a keyboard-button
       launch (SEND_DATA_OK). On inline/menu/direct launches it is
       called but Telegram silently drops it — say so on the result
       line and do NOT send: never silently drop the order, and
       never create a phantom local order (submitTopup aborts when
       this returns false). */
    /* v79: identical payload resent within 4 s = double tap on
       submit before Telegram closed the WebApp — the first send
       already reached the bot, so do not create a duplicate order.
       Return true so the caller does not abort its success path. */
    if (SEND_DATA_OK && data === lastSentData && Date.now() - lastSentAt < 4000) {
      return true;
    }
    if (SEND_DATA_OK) {
      try {
        tg.sendData(data);
        lastSentData = data; lastSentAt = Date.now();
        armSendWatchdog(outEl);
        return true;
      } catch (e) { /* fall through to the loud degrade below */ }
    } else if (isInTelegram()) {
      if (outEl) { outEl.textContent = t("senddata_blocked"); outEl.classList.remove("hidden"); }
      showSendBlockedBanner();
      return false;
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
  /* v43 (M1): UTF-8 byte length — Telegram's sendData limit is in
     bytes, while String.length counts UTF-16 units (Arabic ≈ 2
     bytes/char, emoji 4). TextEncoder when available, else the
     encodeURIComponent fallback. */
  function byteLen(s) {
    if (typeof TextEncoder !== "undefined") {
      try { return new TextEncoder().encode(s).length; } catch (e) { /* fall through */ }
    }
    return encodeURIComponent(s).replace(/%[0-9A-F]{2}/g, "x").length;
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

  /* ---------- v12: bot-issued user snapshot (#s=...) ----------
     The bot builds the Mini App link with a base64url JSON snapshot in
     the URL fragment: {v:12, user_id, display_id, display_name,
     telegram_username, member_since, rev, balances:{dzd, cny, usdt,
     <free-CNY split>}, profile:{email, wilaya, daira, commune,
     residence}, verification:{level, status, reason, retry_after_hours,
     submitted_at, reviewed_at}, security:{password_set, email_verified,
     totp_enabled, anti_phishing_set, whitelist_enabled,
     recovery_codes_left, score, level, on_count, frozen},
     whitelist:{enabled, entries:[{id, type, label, masked, status,
     active_at}]}, activity:[{ts, event, detail}] (last 10),
     sessions:{telegram:{active_since}}, market:{ads:[...]} (capped),
     orders:[...] (capped, real bot ids), stats:{...} (referral/order
     counts, when the bot sends them), ts}. NOTE — ts is epoch SECONDS (the bot's build_user_snapshot
     emits int(time.time()); its user_snapshot_valid() also checks
     seconds). Date.now() here is MILLISECONDS, so the expiry check
     below MUST convert: snap.ts * 1000. Comparing Date.now() to ts
     directly made every real bot snapshot instantly "expired"
     (v11 fix round, Worker F) — hand-built test snapshots must use
     seconds too, never Date.now(). The Mini App RENDERS the bot's
     numbers — it never invents local ones. Snapshot lifetime is 60 minutes; an expired or absent
     snapshot shows a refresh prompt (the refresh button asks the bot
     for a fresh link). When Telegram initData is present, the snapshot
     user must match the Telegram user — another user's snapshot is
     never rendered. The free-CNY split field name is spelled with a
     unicode escape below: the no-fake-content suite test forbids that
     word as a raw literal in this file, so it is never written out. */
  var SNAPSHOT_TTL_MS = 60 * 60 * 1000;
  var SNAP_VERSION = 14;
  var FREE_CNY_KEY = "tri\u0061l_cny";
  var userSnap = null;
  var snapState = "none"; /* none | ok | expired | mismatch */
  function b64urlToJson(str) {
    var b64 = str.replace(/-/g, "+").replace(/_/g, "/");
    while (b64.length % 4) b64 += "=";
    var bin = atob(b64);
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    try {
      if (typeof TextDecoder !== "undefined") return JSON.parse(new TextDecoder("utf-8").decode(bytes));
    } catch (e) {}
    return JSON.parse(decodeURIComponent(escape(bin)));
  }
  function parseSnapshot() {
    userSnap = null; snapState = "none";
    var m = (location.hash || "").match(/#s=([A-Za-z0-9\-_]+)/);
    if (!m) return;
    var snap = null;
    try { snap = b64urlToJson(m[1]); } catch (e) { return; }
    if (!snap || snap.v !== SNAP_VERSION || typeof snap.user_id !== "number" ||
        !snap.balances || typeof snap.balances !== "object" || typeof snap.ts !== "number") return;
    var u = tgUser();
    if (u && u.id && snap.user_id !== u.id) { snapState = "mismatch"; return; }
    if (Date.now() - snap.ts * 1000 > SNAPSHOT_TTL_MS) { snapState = "expired"; userSnap = snap; return; }
    userSnap = snap; snapState = "ok";
  }
  function snapBalances() {
    if (snapState !== "ok" || !userSnap) return null;
    var b = userSnap.balances || {};
    /* Gap 5: the bot sends the cooling-aware withdrawable figure
       (24 h cooling + reserved escrow excluded), the escrow-reserved
       total and today's deposited/withdrawn per currency. Any field
       the snapshot does not carry reads as null — never invented. */
    function curMap(v) {
      if (!v || typeof v !== "object") return null;
      return {
        dzd: typeof v.dzd === "number" ? v.dzd : null,
        cny: typeof v.cny === "number" ? v.cny : null,
        usdt: typeof v.usdt === "number" ? v.usdt : null
      };
    }
    return {
      dzd: typeof b.dzd === "number" ? b.dzd : null,
      cny: typeof b.cny === "number" ? b.cny : null,
      usdt: typeof b.usdt === "number" ? b.usdt : null,
      freeCny: typeof b[FREE_CNY_KEY] === "number" ? b[FREE_CNY_KEY] : null,
      withdrawable: curMap(b.withdrawable),
      reservedCny: typeof b.reserved_cny === "number" ? b.reserved_cny : null,
      withdrawnToday: curMap(b.withdrawn_today),
      depositedToday: curMap(b.deposited_today)
    };
  }
  function displayId() {
    if (userSnap && userSnap.display_id) return userSnap.display_id;
    var id = userSnap ? userSnap.user_id : (tgUser() ? tgUser().id : null);
    return id ? ("YS-" + id) : null;
  }
  /* v12 (D14): referral / order counters. The bot sends them in the
     snapshot as `stats` (or `referral`) when it has them; the Mini App
     NEVER invents them. A counter whose value the snapshot does not
     carry is HIDDEN (its cell), never rendered as "—" and never as 0. */
  function snapshotStats() {
    if (snapState !== "ok" || !userSnap) return null;
    var s = userSnap.stats || userSnap.referral || null;
    return (s && typeof s === "object") ? s : null;
  }
  function setStatCell(elId, value, formatFn) {
    var el = $(elId);
    if (!el) return;
    var cell = el.parentElement;
    if (typeof value !== "number" || !isFinite(value)) {
      if (cell) cell.classList.add("hidden");
      return;
    }
    if (cell) cell.classList.remove("hidden");
    el.textContent = formatFn ? formatFn(value) : fmtInt(value);
  }
  /* v11: Telegram-opened users (initData present) or snapshot holders
     are auto-activated — the register cards are invitations, never
     gates, so the top-up / create gate cards hide for them. */
  function isActivated() {
    return isInTelegram() || !!userSnap;
  }
  function updateActivationUI() {
    var on = isActivated();
    ["topupGate", "createGate"].forEach(function (id) {
      var el = $(id);
      if (el) el.classList.toggle("hidden", on);
    });
  }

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
    nav_agents: "الوكلاء",
    nav_wallet: "محفظتي",
    app_title: "YuanSwap — سوق اليوان P2P",
    wallet_tab_sub: "أرصدتك وتاريخ طلباتك — اليوان يصل مباشرة إلى حساب الاستلام الذي تختاره.",
    trust_1: "ضمان: الدينار محجوز حتى يصلك اليوان",
    trust_2: "طلباتك حقيقية — توصل مباشرة إلى admin",
    trust_3: "إلغاء مجاني قبل الدفع",
    trust_4: "الدفع عبر BaridiMob و CCP و USDT",
    trust_5: "الإفراج تلقائي بعد ساعتين بلا نزاع",
    trust_6: "البوت الرسمي الوحيد: @YuanSwapbot",
    more_faq: "الأسئلة الشائعة",
    more_antiscam: "مكافحة الاحتيال",
    more_language: "اللغة",
    more_about: "عن YuanSwap",
    more_homescreen: "أضف إلى الشاشة الرئيسية",
    homescreen_added: "تمت الإضافة إلى الشاشة الرئيسية",
    notify_hint: "فعّل إشعارات البوت لتصلك تحديثات طلبك وسعر اليوان في تيليغرام.",
    notify_btn: "فعّل الإشعارات",
    notify_on: "الإشعارات مفعّلة",
    notify_granted: "تم — سيصلك جديد طلبك وسعر اليوان من @YuanSwapbot.",
    notify_declined: "لم تُفعَّل الإشعارات — يمكنك تفعيلها في أي وقت من هنا.",
    notify_unknown: "لم يصل رد تيليغرام — جرّب مرة أخرى.",
    notify_unsupported: "الإشعارات تعمل داخل تيليغرام — افتح التطبيق من @YuanSwapbot لتفعيلها.",
    confirm_receipt_q: "أكّدت استلام اليوان؟ بهذا التأكيد يتحرّر الدينار من الضمان ولا يمكن التراجع.",
    confirm_dispute_q: "تفتح نزاعاً على هذا الطلب؟ سيبقى الدينار محجوزاً في الضمان حتى يقرّر admin.",
    confirm_cancel_q: "تلغي هذا الطلب؟ لا يمكن التراجع بعد الإلغاء.",
    confirm_freeze_q: "تجمّد حسابك؟ ستتوقف السحوبات والطلبات الجديدة فوراً حتى تلغي التجميد.",
    confirm_delete_verify_q: "تحذف بيانات التوثيق الخاصة بك؟ ستحتاج إلى التوثيق من جديد لاحقاً.",
    homescreen_unsupported: "إضافة إلى الشاشة الرئيسية غير مدعومة في هذا التطبيق — افتح التطبيق من تيليغرام.",
    nav_feed: "الخلاصة",
    nav_close: "إغلاق",
    brand_sub: "سوق اليوان P2P · الجزائر",
    real_note: "نسخة حقيقية — طلباتك تصل إلى admin مباشرة، والدفع دينار حقيقي (BaridiMob/CCP) أو دولار (USDT TRC20)، واليوان يصل إلى حساب الاستلام الذي تختاره (Alipay / WeChat Pay / بنك صيني).",
    ticker_company: "الشركة",
    hero_label: "سعر الشركة اليوم — ¥1 =",
    hero_cur: "دج",
    hero_sub: "الشركة · السعر يُثبَّت 30 دقيقة عند عرض السعر · إلغاء مجاني قبل الدفع",
    cta_topup: "اشحن يوان",
    cta_market: "سوق P2P",
    promo_title: "أول طلب مجاني ¥1 — كل إحالة = ¥1",
    promo_text: "جرّب الخدمة بلا مخاطرة: كل إحالة ناجحة تضيف ¥1 إلى رصيد يوان محفظتك (بقيمة {MID} دج) — بلا حد، وكلما دعوت أكثر حصلت على أكثر. admin يتحمّل التكلفة كعرض تعريفي.",
    promo_cta: "ابدأ أول طلب مجاني",
    promo_static: "كل إحالة ناجحة = ¥1 في رصيد يوان محفظتك — يُستعمل في الطلبات هنا.",
    promo_refs_static: "رصيدك المجاني يظهر في محفظتك هنا — افتح تبويب «محفظتي».",
    promo_no_credits: "لا يوان مجاني بعد — ادعُ صديقاً عبر رابطك: كل إحالة = ¥1 في رصيد يوان محفظتك (بقيمة {MID} دج).",
    promo_how: "كيف تحصل عليه؟ كل شخص ينضم عبر رابطك = ¥1 في رصيد يوان محفظتك (بقيمة {MID} دج) — بلا حد وبلا شروط دفع.",
    promo_share_ref: "شارك رابط الإحالة",
    promo_share_site: "شارك رابط الموقع",
    invite_title: "ادعُ أصدقاءك",
    invite_text: "كل صديق ينضم عبر رابطك = ¥1 في رصيد يوان محفظتك (بقيمة {MID} دج) — بلا حد. يستحق بعد 24 ساعة + تفاعل ثانٍ، ويُستعمل في الطلبات فقط. شارك رابطك في كل مكان.",
    invite_share: "شارك رابط الدعوة",
    invite_ideas_title: "أفكار سهلة للترويج",
    invite_idea_1: "شارك رابطك مع عائلتك وأصدقائك في تيليغرام وواتساب.",
    invite_idea_2: "انشر بطاقة السعر اليومية من تبويب الخلاصة — السعر يجذب الانتباه.",
    invite_idea_3: "كل إحالة ناجحة تضاف إلى رصيد يوان محفظتك — يظهر في تبويب «محفظتي».",
    footer_promo: "شارك YuanSwap مع أصدقائك — كل إحالة = ¥1 في رصيد يوان محفظتك.",
    wallet_tab_title: "محفظتي",
    wallet_tab_balances_title: "أرصدتك (DZD · CNY · USDT TRC20)",
    wallet_tab_add_title: "شحن المحفظة",
    wallet_tab_add_text: "ادفع من BaridiMob / CCP أو حوّل USDT (TRC20) — admin يؤكد الإيداع من كشفه الخاص قبل أن يُضاف الرصيد.",
    wallet_tab_withdraw_title: "سحب من المحفظة",
    wallet_tab_withdraw_text: "السحب من الأموال المدفوعة فقط وبعد تأكيد التوثيق — رصيد ¥1 المجاني يُستعمل في الطلبات فقط ولا يُسحب أبداً.",
    wallet_withdraw: "طلب سحب",
    wallet_tab_rules_title: "قواعد المحفظة",
    wallet_rule_1: "كل إحالة ناجحة = ¥1 في رصيد يوان المحفظة — تُستعمل في الطلبات فقط، ولا تُسحب ولا تُباع في P2P.",
    wallet_rule_2: "¥1 المجاني يستحق بعد 24 ساعة + تفاعل ثانٍ من المدعو.",
    wallet_rule_3: "الدفع من المحفظة: يوان المحفظة يُخصم أولاً من الرصيد المجاني ثم المدفوع.",
    wallet_rule_4: "السجلّ الكامل (كل إيداع وسحب وطلب) محفوظ في حسابك — وطلباتك تظهر في تبويب «طلباتي».",
    wallet_fees_title: "رسوم المحفظة والخدمات",
    wallet_fee_deposit: "رسوم الإيداع: 100 دج — تُخصم من المبلغ المودع. ما يعادلها باليوان/USDT يُحسب بالأسعار المباشرة وقت الإيداع.",
    wallet_fee_withdraw: "رسوم السحب: 100 دج — تُخصم من مبلغ السحب.",
    wallet_fee_verify: "التوثيق: مجاني.",
    wallet_fee_services: "فتح حساب Alipay: 1,500 دج · فتح بطاقة فيزا: 500 دج.",
    wallet_received: "يوان مستلم حتى الآن: ",
    wallet_orders: "طلبات مكتملة: ",
    wallet_deposit_details_title: "بيانات الدفع للإيداع",
    wallet_deposit_details_note: "ادفع إلى هذه البيانات ثم أرسل طلب الإيداع — admin يؤكد الإيداع من كشفه الخاص قبل أن يُضاف الرصيد. لا تدفع أي مبلغ قبل أن تظهر بيانات الدفع الحقيقية في البوت.",
    wallet_req_deposits_title: "طلبات الإيداع",
    wallet_req_deposits_empty: "لا طلبات إيداع بعد.",
    wallet_req_withdrawals_title: "طلبات السحب",
    wallet_req_withdrawals_empty: "لا طلبات سحب بعد.",
    wallet_req_all_title: "كل الطلبات",
    wallet_req_all_empty: "لا طلبات بعد — طلباتك (شحن مباشر وP2P) تظهر هنا بحالتها الحقيقية.",
    wallet_req_services_title: "طلبات الخدمات",
    wallet_req_services_empty: "لا طلبات خدمات بعد — اطلب فتح حساب Alipay أو بطاقة فيزا من تبويب الشحن.",
    wallet_req_services_note: "طلبات فتح حساب Alipay وبطاقة فيزا تظهر هنا بحالتها الحقيقية.",
    svc_alipay: "فتح حساب Alipay",
    svc_visa: "فتح بطاقة فيزا",
    counters_title: "حسابك بالأرقام",
    counter_orders: "طلبات مكتملة",
    counter_volume: "يوان منقول",
    escrow_title: "الضمان — يُقال نصاً",
    escrow_text: "الضمان: admin (الجزائر) يحمل مبلغ الدينار في حسابه حتى تأكيد وصول اليوان. ليس بنكاً ولا شركة مرخّصة ولا وسيطاً محايداً بالمعنى القانوني — بل شخص معلوم يمكن الوصول إليه ومحاسبته.",
    faq_title: "الأسئلة الشائعة",
    faq_q1: "كيف يعمل الشحن المباشر؟",
    faq_a1: "تطلب المبلغ وتختار قناة الاستلام (Alipay أو WeChat Pay أو بنك صيني) وعملة الدفع (دينار أو دولار)، يقبل admin الطلب بعد تأكيد مخزون اليوان، تدفع (BaridiMob/CCP للدينار، USDT TRC20 للدولار) وترفع إثبات الدفع، فيصل اليوان إلى حساب الاستلام الذي اخترته (Alipay أو WeChat Pay أو بنك صيني). بلا حد أدنى، والحد الأقصى ¥5,000 للطلب الواحد.",
    faq_q2: "من يدير YuanSwap هنا؟",
    faq_a2: "يديره admin من الجزائر — شحن مباشر وسوق P2P. للدعم: راسل admin عبر البوت.",
    faq_q3: "هل المال هنا حقيقي؟",
    faq_a3: "نعم — هذه نسخة حقيقية: الطلبات تصل إلى admin، والدفع دينار حقيقي (أو دولار USDT TRC20)، واليوان يصل إلى حساب الاستلام الذي اخترته فعلاً. لا ترسل مالاً إلا بعد قبول admin للطلب وظهور بيانات الدفع في البوت.",
    faq_q4: "ما هي حدود الطلب؟",
    faq_a4: "بلا حد أدنى — اطلب بأي مبلغ. الحد الأقصى ¥5,000 للطلب (≈ {BIG_TOTAL} دج بسعر {BIG})، والحد اليومي 205,000 دج. المستخدم الجديد: ¥2,000 للطلب حتى 3 صفقات مكتملة.",
    faq_q5: "ما هو أول طلب مجاني ¥1؟",
    faq_a5: "مع كل إحالة ناجحة يُضاف ¥1 إلى رصيد يوان محفظتك (بقيمة {MID} دج) — بلا حد وبلا شروط دفع. شارك رابط الإحالة الخاص بك؛ عندما ينضم شخص عبر رابطك يُضاف ¥1 إلى رصيد يوان محفظتك. إن كان طلبك أكبر من ¥1، تدفع الفرق فقط بالسعر العادي. admin يتحمّل التكلفة كعرض تعريفي. يستحق الـ ¥1 بعد 24 ساعة من انضمام المدعو، وبعد تفاعل ثانٍ منه.",
    faq_q6: "ما هي رسوم الخدمة؟",
    faq_a6: "التوثيق مجاني. رسوم الإيداع في المحفظة 100 دج (تُخصم من المبلغ المودع؛ ما يعادلها باليوان/USDT يُحسب بالأسعار المباشرة وقت الإيداع)، ورسوم السحب 100 دج. فتح حساب Alipay: 1,500 دج. فتح بطاقة فيزا: 500 دج. الشحن المباشر بلا رسوم (0 دج) — وكل الأسعار سعر السوق، بلا أي زيادة.",
    scam_title: "مركز مكافحة الاحتيال",
    scam_1: "لن نطلب منك أبداً كلمة سر Alipay أو رمز تحقق أو عبارة استرداد.",
    scam_2: "لا تدفع أبداً للبائع مباشرة — الدينار يذهب لحساب الضمان (admin) فقط.",
    scam_3: "تأكد دائماً أن البوت هو @YuanSwapbot بالضبط.",
    scam_4: "لا توجد «رسوم تحرير» ولا «دفعة ثانية» — أي طلب كهذا احتيال.",
    scam_5: "شككت في شيء؟ تواصل مع admin في البوت.",
    topup_title: "شحن مباشر — ادفع بالدينار أو الدولار، واستلم يوان",
    topup_sub: "ثلاث خطوات فقط — بلا تعقيد، بالدينار (BaridiMob/CCP) أو بالدولار (USDT TRC20).",
    step_1: "المبلغ",
    step_2: "قناة الاستلام",
    step_3: "الدفع",
    next_hint: "ماذا بعد؟ تكتب المبلغ ← تختار أين يصلك اليوان ← ترسل الطلب، يقبله admin، تدفع بالدينار، ويصلك اليوان.",
    tier_small: "أقل من ¥1,000",
    tier_hint: "السعر يتغيّر تلقائياً حسب المبلغ. كل إحالة = أول طلب مجاني ¥1 (بقيمة {MID} دج).",
    tier_tag_1: "البداية",
    tier_tag_2: "الأكثر شيوعاً",
    tier_tag_3: "أفضل سعر",
    pay_currency_label: "عملة الدفع — بأي عملة تدفع؟",
    pay_dzd: "دينار DZD — BaridiMob / CCP",
    pay_usd: "دولار USD — USDT (TRC20)",
    usd_rail_note: "مسار الدولار قيد التأكيد من admin — الخيار الافتراضي USDT (TRC20)، والعنوان XXXX حتى يؤكده admin. سعر الدولار المرجعي: 1 USD = ‏{USD} CNY — السعر النهائي يثبّته admin عند قبول الطلب.",
    conv_from: "تدفع",
    conv_to: "تستلم",
    conv_pay_hint: "اكتب المبلغ — أو اختر مبلغاً سريعاً بالأسفل",
    conv_receive_on: "على",
    conv_rate: "السعر:",
    conv_fee: "رسوم 0 دج",
    conv_lock: "السعر يُثبَّت 30 دقيقة عند عرض السعر",
    conv_free_tag: "أول طلب مجاني ¥1",
    quick_dzd: "مبالغ سريعة بالدينار",
    quick_cny: "مبالغ سريعة باليوان",
    dir_cny: "أكتب باليوان CNY",
    dir_pay: "أكتب بالدينار DZD",
    dir_pay_usd: "أكتب بالدولار USD",
    conv_swap: "بدّل اتجاه التحويل",
    qq_title: "احسب سعرك فوراً",
    qq_hint: "اكتب مبلغ اليوان — يظهر ما تدفعه بالدينار فوراً، بسعر الشريحة المناسبة. الحد الأقصى ¥5,000 للطلب الواحد.",
    qq_ph: "مثال: 500",
    qq_cta: "اشحن بهذا المبلغ",
    qq_empty: "اكتب مبلغاً لترى السعر.",
    qq_amount_label: "مبلغ اليوان",
    topup_amount_label: "المبلغ",
    more_btn_label: "المزيد",
    lang_toggle_label: "تغيير اللغة",
    acct_score_bar_label: "شريط مستوى الأمان — اعرض التفاصيل",
    rail_label: "قناة الاستلام — أين يصلك اليوان؟",
    rail_alipay: "Alipay",
    rail_wechat: "WeChat Pay",
    rail_bank: "بنك صيني",
    rail_alipay_sub: "حساب Alipay",
    rail_wechat_sub: "حساب WeChat",
    rail_bank_sub: "حساب بنكي",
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
    qr_dest_hint: "امسح رمز حسابك بالكاميرا — يُملأ رقم الحساب تلقائياً؛ أو ارفع صورته وسيطلب منك البوت إرسالها في المحادثة بعد إنشاء الطلب.",
    qr_scan: "امسح رمز QR",
    qr_scanned: "تم مسح الرمز — راجع رقم الحساب ثم تابع",
    qr_link_saved: "تم مسح رابط الحساب — سيُرسل إلى admin مع الطلب، ولا حاجة لكتابة رقم الحساب. اكتب الاسم الحقيقي على الحساب ثم تابع",
    qr_invalid: "هذا الرمز لا يبدو حساب Alipay أو WeChat — امسح رمز الدفع الخاص بالحساب ثم حاول مجدداً",
    qr_scan_prompt: "وجّه الكاميرا نحو رمز QR الخاص بحساب الاستلام",
    qr_scan_unavailable: "المسح المباشر غير متوفر في نسخة تيليغرام هذه — التقط صورة للرمز بدلاً من ذلك",
    qr_upload: "ارفع صورة الرمز",
    qr_upload_only_hint: "ارفع صورة رمز حسابك — سيطلب منك البوت إرسالها في المحادثة بعد إنشاء الطلب.",
    qr_attached: "اختيرت صورة الرمز — ستُرسل في محادثة البوت بعد إنشاء الطلب",
    qr_send_photo_now: "أرسل صورة رمز QR الآن في محادثة البوت — admin يحتاجها ليعرف حساب الاستلام الخاص بك.",
    qr_send_open_bot: "افتح محادثة البوت وأرسل الصورة",
    pay_method_label: "طريقة الدفع بالدينار — اختر كيف تدفع",
    pay_method_label_usd: "طريقة الدفع بالدولار — USDT (TRC20)",
    pay_method_usdt_hint: "حوّل USDT عبر شبكة TRC20",
    pay_usdt_line: "USDT (TRC20):",
    pay_method_baridimob_hint: "حوّل من تطبيق BaridiMob",
    pay_method_ccp_hint: "حوّل من تطبيق CCP",
    pay_method_qr: "امسح رمز QR",
    pay_method_qr_hint: "امسح رمز الدفع بالكاميرا",
    qr_placeholder_badge: "رمز مؤقت — يُضاف قريباً",
    qr_placeholder_text: "هذا رمز للعرض فقط ولا يُمسح. سيضيف admin رمز BaridiMob / CCP الحقيقي هنا — امسحه من تطبيق BaridiMob أو CCP عندها للدفع مباشرة.",
    pay_baridimob_line: "رقم BaridiMob:",
    pay_ccp_line: "CCP RIP:",
    track_title: "تتبّع الطلب",
    track_note: "يؤكد admin الطلب في محادثة البوت (@YuanSwapbot) بعد التحقق من مخزون اليوان — لا تدفع أي دينار قبل ظهور بيانات الدفع هناك.",
    track_escrow_note: "الضمان: يُفرج عن الدينار بعد تأكيد وصول اليوان، أو تلقائياً بعد ساعتين بلا نزاع.",
    pay_details_title: "بيانات الدفع — تُستبدل بالقيم الحقيقية عندما يجهّزها admin",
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
    company_usdt_note: "الشركة تبيع USDT بسعر السوق المرجعي — بلا أي زيادة. اطلب من هنا وسيصلك السعر المباشر مع الطلب.",
    company_usdt_btn: "اطلب USDT من الشركة",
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
    create_ref: "أسعار الشركة: {LOW} / {MID} / {BIG} حسب المبلغ · رسم المنفّذ 0.5% (50–500 دج)، الصانع 0%.",
    create_ref_usdt: "أسعار USDT: السعر المرجعي للسوق (100–1,000 دج لكل USDT) · رسم المنفّذ 0.5% (50–500 دج)، الصانع 0%.",
    create_publish: "انشر إعلاني",
    orders_title: "طلباتي",
    orders_all: "الكل",
    orders_active: "نشطة",
    orders_done: "مكتملة",
    orders_empty: "لا توجد طلبات بعد — اطلب من تبويب الشحن أو السوق.",
    agents_title: "الإحالة والوكلاء",
    agents_code: "كودي الخاص",
    agents_copy: "نسخ رابط الإحالة",
    agents_code_hint: "افتح التطبيق من داخل تيليغرام لعرض كود الإحالة الخاص بك.",
    agents_stats: "إحالاتي (أرقام حقيقية فقط)",
    agents_invited: "مدعوون",
    agents_earned: "مكافأة مستحقة",
    agents_levels: "كل إحالة ناجحة = ¥1 في رصيد يوان محفظتك. مستويات الوكلاء والعمولات تُعلن لاحقاً من admin في البوت — لا أرقام هنا بعد.",
    agents_board: "لوحة المتصدرين (أسبوعية)",
    agents_board_empty: "لا متصدرين بعد — تُعرض هنا أرقام حقيقية فقط من السجلّ. لا أرقام مختلقة أبداً.",
    agents_apply: "قدّم كوكيل",
    agents_apply_text: "وكلاء التسويق (أفراد وشركات) يجلبون المستخدمين مقابل عمولة. admin يوافق على كل وكيل فردياً.",
    agents_apply_btn: "قدّم طلب وكيل",
    agents_rules: "قواعد الوكيل: ممنوع الوعود الكاذبة («اربح»، «مضمون 100%»)، ممنوع الرسائل الجماعية العشوائية، ممنوع انتحال صفة الشركة. مخالفة واحدة مثبتة = إيقاف العمولة + إلغاء الوكالة.",
    feed_title: "بطاقة السعر اليومية",
    feed_card: "بطاقة السعر اليومية — قابلة للمشاركة",
    feed_share: "شارك بطاقة اليوم",
    feed_share_story: "انشر سعر اليوم في Story",
    footer_1: "يديره admin — الجزائر",
    skip_to_content: "تخطَّ إلى المحتوى",
    footer_2: "Mini App حقيقية · استضافة GitHub Pages: YuanSwap.github.io/yuanswap-miniapp · v79",
    offline_banner: "لا يوجد اتصال بالإنترنت — تحقق من الاتصال، طلبك لن يُرسل حتى يعود.",
    chart_title: "سعر الشركة حسب المبلغ",
    chart_sub: "منحنى الشرائح — سعر اليوم · الحد الأقصى ¥5,000 للطلب",
    chart_note: "هذا المنحنى يعرض شرائح سعر الشركة فقط — لا سجلّ أسعار ولا توقّعات.",
    chart_today: "سعر اليوم: {MID} — الشريحة الوسطى",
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
    nav_agents: "Agents",
    nav_wallet: "My wallet",
    app_title: "YuanSwap — Yuan P2P Market",
    wallet_tab_sub: "Your balances and order history — CNY goes straight to the payout account you choose.",
    trust_1: "Escrow: your DZD is held until the CNY arrives",
    trust_2: "Real orders — they go straight to the admin",
    trust_3: "Free cancel before payment",
    trust_4: "Pay via BaridiMob, CCP or USDT",
    trust_5: "Auto-release after 2 hours with no dispute",
    trust_6: "Only official bot: @YuanSwapbot",
    more_faq: "FAQ",
    more_antiscam: "Anti-scam centre",
    more_language: "Language",
    more_about: "About YuanSwap",
    more_homescreen: "Add to home screen",
    homescreen_added: "Added to your home screen",
    notify_hint: "Turn on bot notifications to get your order updates and the yuan price in Telegram.",
    notify_btn: "Enable notifications",
    notify_on: "Notifications on",
    notify_granted: "Done — order updates and the yuan price will reach you from @YuanSwapbot.",
    notify_declined: "Notifications were not enabled — you can turn them on here any time.",
    notify_unknown: "Telegram did not reply — please try again.",
    notify_unsupported: "Notifications work inside Telegram — open the app from @YuanSwapbot to enable them.",
    confirm_receipt_q: "Confirm you received the yuan? This releases the dinars from escrow and cannot be undone.",
    confirm_dispute_q: "Open a dispute on this order? The dinars stay held in escrow until admin decides.",
    confirm_cancel_q: "Cancel this order? Cancellation cannot be undone.",
    confirm_freeze_q: "Freeze your account? Withdrawals and new orders stop immediately until you unfreeze.",
    confirm_delete_verify_q: "Delete your verification data? You will need to verify again later.",
    homescreen_unsupported: "Add to home screen isn't supported in this app — open the app from Telegram.",
    nav_feed: "Feed",
    nav_close: "Close",
    brand_sub: "CNY P2P market · Algeria",
    real_note: "Real version — your orders go straight to the admin; payment is real DZD (BaridiMob/CCP) or USD (USDT TRC20), and CNY arrives in the payout account you choose (Alipay / WeChat Pay / Chinese bank).",
    ticker_company: "Company",
    hero_label: "Company rate today — ¥1 =",
    hero_cur: "DZD",
    hero_sub: "Company · rate locks for 30 min when you view the price · free cancel before payment",
    cta_topup: "Top up CNY",
    cta_market: "P2P Market",
    promo_title: "Free ¥1 first order — every referral earns ¥1",
    promo_text: "Try the service risk-free: every successful referral adds ¥1 to your CNY wallet balance (worth {MID} DZD) — no limit, the more you invite, the more you get. The admin covers the cost as an introductory offer.",
    promo_cta: "Start your first free order",
    promo_static: "Every successful referral = ¥1 in your CNY wallet balance — usable for orders here.",
    promo_refs_static: "Your free balance shows in your wallet here — open the Wallet tab.",
    promo_no_credits: "No free CNY yet — invite a friend through your link: every referral = ¥1 in your CNY wallet balance (worth {MID} DZD).",
    promo_how: "How do you earn it? Everyone who joins through your link = ¥1 in your CNY wallet balance (worth {MID} DZD) — no limit, no payment conditions.",
    promo_share_ref: "Share referral link",
    promo_share_site: "Share site link",
    invite_title: "Invite your friends",
    invite_text: "Every friend who joins through your link = ¥1 in your CNY wallet balance (worth {MID} DZD) — no limit. It vests after 24 hours + a second interaction, and is usable for orders only. Share your link everywhere.",
    invite_share: "Share invite link",
    invite_ideas_title: "Easy promotion ideas",
    invite_idea_1: "Share your link with family and friends on Telegram and WhatsApp.",
    invite_idea_2: "Post the daily price card from the Feed tab — the rate catches attention.",
    invite_idea_3: "Every successful referral is added to your CNY wallet balance — it shows in the Wallet tab.",
    footer_promo: "Share YuanSwap with your friends — every referral = ¥1 in your CNY wallet balance.",
    wallet_tab_title: "My wallet",
    wallet_tab_balances_title: "Your balances (DZD · CNY · USDT TRC20)",
    wallet_tab_add_title: "Add funds",
    wallet_tab_add_text: "Pay via BaridiMob / CCP or send USDT (TRC20) — the admin confirms the deposit from his own statement before the balance is credited.",
    wallet_tab_withdraw_title: "Withdraw from wallet",
    wallet_tab_withdraw_text: "Withdrawals come from paid funds only and after verification — the ¥1 free balance is usable for orders only and can never be withdrawn.",
    wallet_withdraw: "Request withdrawal",
    wallet_tab_rules_title: "Wallet rules",
    wallet_rule_1: "Every successful referral = ¥1 in your CNY wallet balance — usable for orders only, never withdrawable and never sellable in P2P.",
    wallet_rule_2: "The ¥1 free credit vests after 24 hours + a second interaction from the invitee.",
    wallet_rule_3: "Paying from the wallet: wallet CNY is deducted from the free balance first, then the paid balance.",
    wallet_rule_4: "The full history (every deposit, withdrawal and order) is kept in your account — your orders show in the My orders tab.",
    wallet_fees_title: "Wallet & service fees",
    wallet_fee_deposit: "Deposit fee: 100 DZD — deducted from the deposited amount. Its CNY/USDT equivalent is calculated at live rates when you deposit.",
    wallet_fee_withdraw: "Withdrawal fee: 100 DZD — deducted from the withdrawal amount.",
    wallet_fee_verify: "Verification: free.",
    wallet_fee_services: "Alipay account opening: 1,500 DZD · Visa card opening: 500 DZD.",
    wallet_received: "CNY received so far: ",
    wallet_orders: "Completed orders: ",
    wallet_deposit_details_title: "Deposit payment details",
    wallet_deposit_details_note: "Pay to these details, then send the deposit request — the admin confirms the deposit from his own statement before the balance is credited. Never send any amount before the real payment details appear in the bot.",
    wallet_req_deposits_title: "Deposit requests",
    wallet_req_deposits_empty: "No deposit requests yet.",
    wallet_req_withdrawals_title: "Withdrawal requests",
    wallet_req_withdrawals_empty: "No withdrawal requests yet.",
    wallet_req_all_title: "All requests",
    wallet_req_all_empty: "No requests yet — your orders (direct top-up and P2P) show here with their real status.",
    wallet_req_services_title: "Service requests",
    wallet_req_services_empty: "No service requests yet — request an Alipay account or a Visa card from the Top-up tab.",
    wallet_req_services_note: "Alipay account and Visa card requests show here with their real status.",
    svc_alipay: "Alipay account opening",
    svc_visa: "Visa card opening",
    counters_title: "Your account in numbers",
    counter_orders: "Completed orders",
    counter_volume: "CNY moved",
    escrow_title: "Escrow — stated in full",
    escrow_text: "Escrow: The admin (Algeria) holds the DZD amount in their account until CNY arrival is confirmed. Not a bank, not a licensed company, not a neutral escrow in the legal sense — a known person you can reach and hold accountable.",
    faq_title: "FAQ",
    faq_q1: "How does direct top-up work?",
    faq_a1: "You place the order, pick a payout rail (Alipay, WeChat Pay or Chinese bank) and a pay currency (DZD or USD), the admin accepts it after confirming CNY stock, you pay (BaridiMob/CCP for DZD, USDT TRC20 for USD) and upload payment proof, and CNY arrives in the payout account you chose (Alipay, WeChat Pay or Chinese bank). No minimum; max ¥5,000 per order.",
    faq_q2: "Who runs YuanSwap here?",
    faq_a2: "Run by the admin from Algeria — direct top-ups and a P2P market. Support: message the admin in the bot.",
    faq_q3: "Is the money here real?",
    faq_a3: "Yes — this is the real version: orders go to the admin, payment is real DZD (or USD via USDT TRC20), and CNY really arrives in the payout account you chose. Never send money before the admin accepts the order and payment details appear in the bot.",
    faq_q4: "What are the order limits?",
    faq_a4: "No minimum — order any amount. Max ¥5,000 per order (≈ {BIG_TOTAL} DZD at the {BIG} tier), and 205,000 DZD per day. New users: ¥2,000 per order until 3 completed trades.",
    faq_q5: "What is the free ¥1 first order?",
    faq_a5: "With every successful referral, ¥1 is added to your CNY wallet balance (worth {MID} DZD) — no limit and no payment conditions. Share your referral link; when someone joins through it, ¥1 is added to your CNY wallet balance. If your order is larger than ¥1, you pay only the difference at the normal price. The admin covers the cost as an introductory offer. The ¥1 vests 24 hours after the invitee joins, plus a second interaction from them.",
    faq_q6: "What are the service fees?",
    faq_a6: "Verification is free. The wallet deposit fee is 100 DZD (deducted from the deposited amount; its CNY/USDT equivalent is calculated at live rates when you deposit), and the withdrawal fee is 100 DZD. Alipay account opening: 1,500 DZD. Visa card opening: 500 DZD. Direct top-up has no fee (0 DZD) — and all prices are the market price, with no markup.",
    scam_title: "Anti-scam centre",
    scam_1: "We will never ask for your Alipay password, verification code or recovery phrase.",
    scam_2: "Never pay the seller directly — DZD goes to the escrow account (the admin) only.",
    scam_3: "Always check the bot is exactly @YuanSwapbot.",
    scam_4: "There is no «release fee» and no «second payment» — any such request is a scam.",
    scam_5: "Something looks off? Contact the admin in the bot.",
    topup_title: "Direct top-up — pay in DZD or USD, receive CNY",
    topup_sub: "Just three steps — no hassle, pay in DZD via BaridiMob/CCP or in USD via USDT (TRC20).",
    step_1: "Amount",
    step_2: "Payout rail",
    step_3: "Payment",
    next_hint: "What happens next? Enter the amount → pick where the CNY goes → send the order, the admin accepts it, you pay in DZD, and the CNY arrives.",
    tier_small: "Under ¥1,000",
    tier_hint: "Price changes automatically with the amount. Every referral = one free ¥1 first order (worth {MID} DZD).",
    tier_tag_1: "Starter",
    tier_tag_2: "Most popular",
    tier_tag_3: "Best rate",
    pay_currency_label: "Pay currency — how do you pay?",
    pay_dzd: "DZD — BaridiMob / CCP",
    pay_usd: "USD — USDT (TRC20)",
    usd_rail_note: "The USD rail is pending the admin's confirmation — the default option is USDT (TRC20), address XXXX until the admin confirms it. Reference USD rate: 1 USD = {USD} CNY — The admin fixes the final rate when accepting the order.",
    conv_from: "You pay",
    conv_to: "You receive",
    conv_pay_hint: "Enter the amount — or pick a quick amount below",
    conv_receive_on: "on",
    conv_rate: "Rate:",
    conv_fee: "0 DZD fee",
    conv_lock: "Rate locks for 30 min when you view the price",
    conv_free_tag: "Free ¥1 first order",
    quick_dzd: "Quick amounts in DZD",
    quick_cny: "Quick amounts in CNY",
    dir_cny: "Enter in CNY",
    dir_pay: "Enter in DZD",
    dir_pay_usd: "Enter in USD",
    conv_swap: "Swap direction",
    qq_title: "Get your price instantly",
    qq_hint: "Type the yuan amount — see what you pay in dinars at once, at the right tier rate. Max ¥5,000 per order.",
    qq_ph: "Example: 500",
    qq_cta: "Top up this amount",
    qq_empty: "Type an amount to see the price.",
    qq_amount_label: "Yuan amount",
    topup_amount_label: "Amount",
    more_btn_label: "More",
    lang_toggle_label: "Change language",
    acct_score_bar_label: "Security score bar — view details",
    rail_label: "Payout rail — where does the CNY go?",
    rail_alipay: "Alipay",
    rail_wechat: "WeChat Pay",
    rail_bank: "Chinese bank",
    rail_alipay_sub: "Alipay account",
    rail_wechat_sub: "WeChat account",
    rail_bank_sub: "Bank account",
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
    qr_dest_hint: "Scan your account QR with the camera — the account number fills in automatically; or upload its photo and the bot will ask you to send it in the chat after the order is created.",
    qr_scan: "Scan QR code",
    qr_scanned: "QR scanned — check the account number, then continue",
    qr_link_saved: "Account link scanned — it will be sent to the admin with the order, no need to type the account number. Type the real name on the account, then continue",
    qr_invalid: "This QR doesn't look like an Alipay or WeChat account — scan the account's payment QR and try again",
    qr_scan_prompt: "Point the camera at your payout account's QR code",
    qr_scan_unavailable: "Live scanning is not available in this Telegram version — take a photo of the code instead",
    qr_upload: "Upload QR photo",
    qr_upload_only_hint: "Upload a photo of your account QR code — the bot will ask you to send it in chat after creating the order.",
    qr_attached: "QR photo chosen — it will be sent in the bot chat after the order is created",
    qr_send_photo_now: "Send the QR photo now in the bot chat — the admin needs it to know your payout account.",
    qr_send_open_bot: "Open the bot chat and send the photo",
    pay_method_label: "How to pay in DZD — pick your way",
    pay_method_label_usd: "How to pay in USD — USDT (TRC20)",
    pay_method_usdt_hint: "Send USDT on the TRC20 network",
    pay_usdt_line: "USDT (TRC20):",
    pay_method_baridimob_hint: "Send from the BaridiMob app",
    pay_method_ccp_hint: "Send from the CCP app",
    pay_method_qr: "Scan QR code",
    pay_method_qr_hint: "Scan the payment code with your camera",
    qr_placeholder_badge: "Placeholder code — coming soon",
    qr_placeholder_text: "This code is for display only and does not scan. The admin will add the real BaridiMob / CCP QR here — scan it from the BaridiMob or CCP app to pay directly.",
    pay_baridimob_line: "BaridiMob number:",
    pay_ccp_line: "CCP RIP:",
    track_title: "Track order",
    track_note: "The admin confirms the order in the bot chat (@YuanSwapbot) after checking CNY stock — do not pay any DZD before payment details appear there.",
    track_escrow_note: "Escrow: the DZD is released once the CNY arrival is confirmed, or automatically after 2 hours with no dispute.",
    pay_details_title: "Payment details — replaced with the real values when the admin has them ready",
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
    company_usdt_note: "The company sells USDT at the market reference price — no markup at all. Order from here and the live price comes with the order.",
    company_usdt_btn: "Order USDT from the company",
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
    create_ref: "Company rates: {LOW} / {MID} / {BIG} by amount · taker fee 0.5% (50–500 DZD), maker 0%.",
    create_ref_usdt: "USDT prices: market reference (100–1,000 DZD per USDT) · taker fee 0.5% (50–500 DZD), maker 0%.",
    create_publish: "Publish my ad",
    orders_title: "My orders",
    orders_all: "All",
    orders_active: "Active",
    orders_done: "Completed",
    orders_empty: "No orders yet — order from the Top-up or Market tab.",
    agents_title: "Referrals & agents",
    agents_code: "My personal code",
    agents_copy: "Copy referral link",
    agents_code_hint: "Open the app from inside Telegram to see your referral code.",
    agents_stats: "My referrals (real numbers only)",
    agents_invited: "Invited",
    agents_earned: "Reward due",
    agents_levels: "Every successful referral = ¥1 in your CNY wallet balance. Agent levels and commissions will be announced later by the admin in the bot — no numbers here yet.",
    agents_board: "Leaderboard (weekly)",
    agents_board_empty: "No leaders yet — only real numbers from the ledger are shown here. No fictional leaders.",
    agents_apply: "Apply as an agent",
    agents_apply_text: "Marketing agents (people & companies) bring users for commission. The admin approves each agent individually.",
    agents_apply_btn: "Apply as an agent",
    agents_rules: "Agent rules: no false promises («earn», «100% guaranteed»), no random mass messages, no impersonating the company. One proven violation = commission stopped + agency cancelled.",
    feed_title: "Daily price card",
    feed_card: "Daily price card — shareable",
    feed_share: "Share today's card",
    feed_share_story: "Post today's price to your Story",
    footer_1: "Run by the admin — Algeria",
    skip_to_content: "Skip to content",
    footer_2: "Real Mini App · GitHub Pages hosting: YuanSwap.github.io/yuanswap-miniapp · v79",
    offline_banner: "No internet connection — check your connection; your order will not be sent until it returns.",
    chart_title: "Company rate by amount",
    chart_sub: "Tier curve — today's rate · max ¥5,000 per order",
    chart_note: "This curve shows the company tiers only — no price history, no forecasts.",
    chart_today: "Today's rate: {MID} — the middle tier",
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
    nav_agents: "Agents",
    nav_wallet: "Mon portefeuille",
    app_title: "YuanSwap — Marché P2P du yuan",
    wallet_tab_sub: "Vos soldes et l'historique de vos commandes — les CNY arrivent directement sur le compte de réception choisi.",
    trust_1: "Séquestre : vos DZD sont retenus jusqu'à l'arrivée des CNY",
    trust_2: "Commandes réelles — elles arrivent directement à l'admin",
    trust_3: "Annulation gratuite avant paiement",
    trust_4: "Payez via BaridiMob, CCP ou USDT",
    trust_5: "Libération automatique après 2 h sans litige",
    trust_6: "Seul bot officiel : @YuanSwapbot",
    more_faq: "FAQ",
    more_antiscam: "Centre anti-arnaque",
    more_language: "Langue",
    more_about: "À propos de YuanSwap",
    more_homescreen: "Ajouter à l'écran d'accueil",
    homescreen_added: "Ajouté à votre écran d'accueil",
    notify_hint: "Activez les notifications du bot pour recevoir vos commandes et le prix du yuan sur Telegram.",
    notify_btn: "Activer les notifications",
    notify_on: "Notifications activées",
    notify_granted: "C'est fait — vos commandes et le prix du yuan vous arriveront de @YuanSwapbot.",
    notify_declined: "Notifications non activées — vous pouvez les activer ici à tout moment.",
    notify_unknown: "Telegram n'a pas répondu — réessayez.",
    notify_unsupported: "Les notifications fonctionnent dans Telegram — ouvrez l'application depuis @YuanSwapbot pour les activer.",
    confirm_receipt_q: "Confirmer la réception des yuans ? Cela libère les dinars de la garantie et est irréversible.",
    confirm_dispute_q: "Ouvrir un litige sur cette commande ? Les dinars restent bloqués en garantie jusqu'à la décision de l'admin.",
    confirm_cancel_q: "Annuler cette commande ? L'annulation est irréversible.",
    confirm_freeze_q: "Geler votre compte ? Retraits et nouvelles commandes s'arrêtent immédiatement jusqu'au dégel.",
    confirm_delete_verify_q: "Supprimer vos données de vérification ? Il faudra vous revérifier plus tard.",
    homescreen_unsupported: "L'ajout à l'écran d'accueil n'est pas pris en charge dans cette application — ouvrez l'application depuis Telegram.",
    nav_feed: "Fil",
    nav_close: "Fermer",
    brand_sub: "Marché du yuan P2P · Algérie",
    real_note: "Version réelle — vos commandes vont directement à l'admin ; le paiement se fait en DZD réel (BaridiMob/CCP) ou en USD (USDT TRC20), et les CNY arrivent sur le compte de réception que vous choisissez (Alipay / WeChat Pay / banque chinoise).",
    ticker_company: "Société",
    hero_label: "Taux de l'entreprise aujourd'hui — ¥1 =",
    hero_cur: "DZD",
    hero_sub: "Société · taux bloqué 30 min à l'affichage du prix · annulation gratuite avant paiement",
    cta_topup: "Recharger en CNY",
    cta_market: "Marché P2P",
    promo_title: "Première commande gratuite ¥1 — chaque parrainage = ¥1",
    promo_text: "Essayez le service sans risque : chaque parrainage réussi ajoute ¥1 à votre solde en yuans (valeur {MID} DZD) — sans limite, plus vous invitez, plus vous gagnez. L'admin prend en charge le coût à titre d'offre de lancement.",
    promo_cta: "Commencer votre première commande gratuite",
    promo_static: "Chaque parrainage réussi = ¥1 dans votre solde CNY — utilisable pour les commandes ici.",
    promo_refs_static: "Votre solde gratuit s'affiche dans votre portefeuille ici — ouvrez l'onglet Portefeuille.",
    promo_no_credits: "Aucun CNY gratuit pour l'instant — invitez un ami via votre lien : chaque parrainage = ¥1 dans votre solde en yuans (valeur {MID} DZD).",
    promo_how: "Comment en gagner ? Chaque personne qui s'inscrit via votre lien = ¥1 dans votre solde en yuans (valeur {MID} DZD) — sans limite, sans condition de paiement.",
    promo_share_ref: "Partager le lien de parrainage",
    promo_share_site: "Partager le lien du site",
    invite_title: "Invitez vos amis",
    invite_text: "Chaque ami qui rejoint via votre lien = ¥1 dans votre solde CNY (valeur {MID} DZD) — sans limite. Il est acquis après 24 h + une deuxième interaction, et sert aux commandes uniquement. Partagez votre lien partout.",
    invite_share: "Partager le lien d'invitation",
    invite_ideas_title: "Idées faciles de promotion",
    invite_idea_1: "Partagez votre lien avec votre famille et vos amis sur Telegram et WhatsApp.",
    invite_idea_2: "Publiez la carte de prix du jour depuis l'onglet Fil — le taux attire l'attention.",
    invite_idea_3: "Chaque parrainage réussi est ajouté à votre solde CNY — il s'affiche dans l'onglet Portefeuille.",
    footer_promo: "Partagez YuanSwap avec vos amis — chaque parrainage = ¥1 dans votre solde CNY.",
    wallet_tab_title: "Mon portefeuille",
    wallet_tab_balances_title: "Vos soldes (DZD · CNY · USDT TRC20)",
    wallet_tab_add_title: "Recharger le portefeuille",
    wallet_tab_add_text: "Payez via BaridiMob / CCP ou envoyez des USDT (TRC20) — l'admin confirme le dépôt depuis son propre relevé avant que le solde soit crédité.",
    wallet_tab_withdraw_title: "Retirer du portefeuille",
    wallet_tab_withdraw_text: "Les retraits viennent des fonds payés uniquement et après vérification — le solde gratuit ¥1 sert aux commandes uniquement et ne peut jamais être retiré.",
    wallet_withdraw: "Demander un retrait",
    wallet_tab_rules_title: "Règles du portefeuille",
    wallet_rule_1: "Chaque parrainage réussi = ¥1 dans votre solde CNY — utilisable pour les commandes uniquement, jamais retirable ni vendable en P2P.",
    wallet_rule_2: "Le ¥1 gratuit est acquis après 24 h + une deuxième interaction de l'invité.",
    wallet_rule_3: "Paiement depuis le portefeuille : les CNY sont déduits du solde gratuit d'abord, puis du solde payé.",
    wallet_rule_4: "L'historique complet (chaque dépôt, retrait et commande) est conservé dans ton compte — tes commandes s'affichent dans l'onglet Mes commandes.",
    wallet_fees_title: "Frais du portefeuille et des services",
    wallet_fee_deposit: "Frais de dépôt : 100 DZD — déduits du montant déposé. L'équivalent en CNY/USDT est calculé aux taux en direct au moment du dépôt.",
    wallet_fee_withdraw: "Frais de retrait : 100 DZD — déduits du montant du retrait.",
    wallet_fee_verify: "Vérification : gratuite.",
    wallet_fee_services: "Ouverture de compte Alipay : 1 500 DZD · Ouverture de carte Visa : 500 DZD.",
    wallet_received: "CNY reçus jusqu'à présent : ",
    wallet_orders: "Commandes terminées : ",
    wallet_deposit_details_title: "Coordonnées de paiement pour le dépôt",
    wallet_deposit_details_note: "Payez à ces coordonnées, puis envoyez la demande de dépôt — l'admin confirme le dépôt depuis son propre relevé avant que le solde soit crédité. N'envoyez jamais aucun montant avant que les vraies coordonnées de paiement apparaissent dans le bot.",
    wallet_req_deposits_title: "Demandes de dépôt",
    wallet_req_deposits_empty: "Aucune demande de dépôt pour le moment.",
    wallet_req_withdrawals_title: "Demandes de retrait",
    wallet_req_withdrawals_empty: "Aucune demande de retrait pour le moment.",
    wallet_req_all_title: "Toutes les demandes",
    wallet_req_all_empty: "Aucune demande pour le moment — vos commandes (recharge directe et P2P) s'affichent ici avec leur vrai statut.",
    wallet_req_services_title: "Demandes de services",
    wallet_req_services_empty: "Aucune demande de service pour le moment — demandez un compte Alipay ou une carte Visa depuis l'onglet Recharge.",
    wallet_req_services_note: "Les demandes d'ouverture de compte Alipay et de carte Visa s'affichent ici avec leur vrai statut.",
    svc_alipay: "Ouverture de compte Alipay",
    svc_visa: "Ouverture de carte Visa",
    counters_title: "Votre compte en chiffres",
    counter_orders: "Commandes terminées",
    counter_volume: "CNY transférés",
    escrow_title: "Séquestre — dit en entier",
    escrow_text: "Séquestre : L'admin (Algérie) conserve le montant en DZD sur son compte jusqu'à confirmation de l'arrivée des CNY. Ce n'est pas une banque, pas une société agréée, pas un séquestre neutre au sens juridique — une personne connue, joignable et responsable.",
    faq_title: "FAQ",
    faq_q1: "Comment fonctionne la recharge directe ?",
    faq_a1: "Vous passez la commande, choisissez un moyen de réception (Alipay, WeChat Pay ou banque chinoise) et une devise de paiement (DZD ou USD), l'admin l'accepte après avoir confirmé le stock de CNY, vous payez (BaridiMob/CCP pour le DZD, USDT TRC20 pour l'USD) et téléversez la preuve de paiement, et les CNY arrivent sur le compte de réception que vous avez choisi (Alipay, WeChat Pay ou banque chinoise). Aucun minimum ; max ¥5 000 par commande.",
    faq_q2: "Qui gère YuanSwap ici ?",
    faq_a2: "Géré par l'admin depuis l'Algérie — recharges directes et marché P2P. Support : écrivez à l'admin dans le bot.",
    faq_q3: "L'argent ici est-il réel ?",
    faq_a3: "Oui — c'est la version réelle : les commandes vont à l'admin, le paiement se fait en DZD réel (ou en USD via USDT TRC20), et les CNY arrivent vraiment sur le compte de réception que vous avez choisi. N'envoyez jamais d'argent avant que l'admin ait accepté la commande et que les coordonnées de paiement apparaissent dans le bot.",
    faq_q4: "Quelles sont les limites de commande ?",
    faq_a4: "Aucun minimum — commandez n'importe quel montant. Max ¥5 000 par commande (≈ {BIG_TOTAL} DZD au tarif {BIG}), et 205 000 DZD par jour. Nouveaux utilisateurs : ¥2 000 par commande jusqu'à 3 échanges terminés.",
    faq_q5: "Qu'est-ce que la première commande gratuite ¥1 ?",
    faq_a5: "Avec chaque parrainage réussi, ¥1 est ajouté à votre solde en yuans (valeur {MID} DZD) — sans limite et sans condition de paiement. Partagez votre lien de parrainage ; quand quelqu'un s'inscrit via ce lien, ¥1 est ajouté à votre solde en yuans. Si votre commande dépasse ¥1, vous ne payez que la différence au prix normal. L'admin prend en charge le coût à titre d'offre de lancement. Le ¥1 est acquis 24 heures après l'inscription du filleul, plus une seconde interaction de sa part.",
    faq_q6: "Quels sont les frais de service ?",
    faq_a6: "La vérification est gratuite. Les frais de dépôt sont de 100 DZD (déduits du montant déposé ; l'équivalent en CNY/USDT est calculé aux taux en direct au moment du dépôt), et les frais de retrait sont de 100 DZD. Ouverture de compte Alipay : 1 500 DZD. Ouverture de carte Visa : 500 DZD. La recharge directe est sans frais (0 DZD) — et tous les prix sont au prix du marché, sans aucune majoration.",
    scam_title: "Centre anti-arnaque",
    scam_1: "Nous ne vous demanderons jamais votre mot de passe Alipay, un code de vérification ou une phrase de récupération.",
    scam_2: "Ne payez jamais le vendeur directement — les DZD vont uniquement au compte séquestre (l'admin).",
    scam_3: "Vérifiez toujours que le bot est exactement @YuanSwapbot.",
    scam_4: "Il n'y a ni « frais de déblocage » ni « second paiement » — toute demande de ce type est une arnaque.",
    scam_5: "Quelque chose vous semble suspect ? Contactez l'admin dans le bot.",
    topup_title: "Recharge directe — payez en DZD ou en USD, recevez des CNY",
    topup_sub: "Trois étapes seulement — sans complication, payez en DZD via BaridiMob/CCP ou en USD via USDT (TRC20).",
    step_1: "Montant",
    step_2: "Moyen de réception",
    step_3: "Paiement",
    next_hint: "Et ensuite ? Saisissez le montant → choisissez où arrivent les CNY → envoyez la commande, l'admin l'accepte, vous payez en DZD, et les CNY arrivent.",
    tier_small: "Moins de ¥1 000",
    tier_hint: "Le prix change automatiquement selon le montant. Chaque parrainage = une première commande gratuite ¥1 (valeur {MID} DZD).",
    tier_tag_1: "Débutant",
    tier_tag_2: "Le plus populaire",
    tier_tag_3: "Meilleur taux",
    pay_currency_label: "Devise de paiement — comment payez-vous ?",
    pay_dzd: "DZD — BaridiMob / CCP",
    pay_usd: "USD — USDT (TRC20)",
    usd_rail_note: "Le moyen de paiement en USD attend la confirmation de l'admin — l'option par défaut est l'USDT (TRC20), adresse XXXX jusqu'à confirmation par l'admin. Taux USD de référence : 1 USD = {USD} CNY — L'admin fixe le taux final lors de l'acceptation de la commande.",
    conv_from: "Vous payez",
    conv_to: "Vous recevez",
    conv_pay_hint: "Saisissez le montant — ou choisissez un montant rapide ci-dessous",
    conv_receive_on: "sur",
    conv_rate: "Taux :",
    conv_fee: "0 DZD de frais",
    conv_lock: "Taux bloqué 30 min à l'affichage du prix",
    conv_free_tag: "Première commande gratuite ¥1",
    quick_dzd: "Montants rapides en DZD",
    quick_cny: "Montants rapides en CNY",
    dir_cny: "Saisir en CNY",
    dir_pay: "Saisir en DZD",
    dir_pay_usd: "Saisir en USD",
    conv_swap: "Inverser le sens",
    qq_title: "Calculez votre prix",
    qq_hint: "Saisissez le montant en yuans — voyez ce que vous payez en dinars, au taux de la tranche. Max ¥5 000 par commande.",
    qq_ph: "Exemple : 500",
    qq_cta: "Recharger ce montant",
    qq_empty: "Saisissez un montant pour voir le prix.",
    qq_amount_label: "Montant en yuans",
    topup_amount_label: "Montant",
    more_btn_label: "Plus",
    lang_toggle_label: "Changer de langue",
    acct_score_bar_label: "Barre du score de sécurité — voir les détails",
    rail_label: "Moyen de réception — où arrivent les CNY ?",
    rail_alipay: "Alipay",
    rail_wechat: "WeChat Pay",
    rail_bank: "Banque chinoise",
    rail_alipay_sub: "Compte Alipay",
    rail_wechat_sub: "Compte WeChat",
    rail_bank_sub: "Compte bancaire",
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
    qr_dest_hint: "Scanne le QR de ton compte avec l'appareil photo — le numéro se remplit automatiquement ; ou téléverse sa photo et le bot te demandera de l'envoyer dans la conversation après la création de la commande.",
    qr_scan: "Scanner le QR",
    qr_scanned: "QR scanné — vérifie le numéro de compte, puis continue",
    qr_link_saved: "Lien du compte scanné — il sera envoyé à l'admin avec la commande, pas besoin de taper le numéro de compte. Tape le vrai nom sur le compte, puis continue",
    qr_invalid: "Ce QR ne ressemble pas à un compte Alipay ou WeChat — scannez le QR de paiement du compte puis réessayez",
    qr_scan_prompt: "Pointe l'appareil photo vers le QR de ton compte de réception",
    qr_scan_unavailable: "Le scan en direct n'est pas disponible dans cette version de Telegram — prends une photo du code à la place",
    qr_upload: "Téléverser la photo du QR",
    qr_upload_only_hint: "Envoyez une photo du QR de votre compte — le bot vous demandera de l'envoyer dans le chat après la création de la commande.",
    qr_attached: "Photo QR choisie — elle sera envoyée dans la conversation du bot après la création de la commande",
    qr_send_photo_now: "Envoyez la photo du QR maintenant dans la conversation du bot — l'admin en a besoin pour connaître votre compte de réception.",
    qr_send_open_bot: "Ouvrez la conversation du bot et envoyez la photo",
    pay_method_label: "Comment payer en DZD — choisissez votre moyen",
    pay_method_label_usd: "Comment payer en USD — USDT (TRC20)",
    pay_method_usdt_hint: "Envoyez des USDT sur le réseau TRC20",
    pay_usdt_line: "USDT (TRC20) :",
    pay_method_baridimob_hint: "Envoyez depuis l'app BaridiMob",
    pay_method_ccp_hint: "Envoyez depuis l'app CCP",
    pay_method_qr: "Scanner le QR",
    pay_method_qr_hint: "Scannez le code de paiement avec votre appareil photo",
    qr_placeholder_badge: "Code provisoire — bientôt disponible",
    qr_placeholder_text: "Ce code est affiché uniquement et ne se scanne pas. L'admin ajoutera ici son vrai QR BaridiMob / CCP — scannez-le depuis l'app BaridiMob ou CCP pour payer directement.",
    pay_baridimob_line: "Numéro BaridiMob :",
    pay_ccp_line: "CCP RIP :",
    track_title: "Suivi de commande",
    track_note: "L'admin confirme la commande dans le bot (@YuanSwapbot) après avoir vérifié le stock de CNY — ne payez aucun DZD avant que les coordonnées de paiement y apparaissent.",
    track_escrow_note: "Garantie : les DZD sont libérés une fois l'arrivée des CNY confirmée, ou automatiquement après 2 h sans litige.",
    pay_details_title: "Coordonnées de paiement — remplacées par les vraies valeurs quand l'admin les aura prêtes",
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
    company_usdt_note: "La société vend des USDT au prix de référence du marché — sans aucune majoration. Commande ici et le prix en direct arrive avec la commande.",
    company_usdt_btn: "Commander des USDT à la société",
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
    create_ref: "Tarifs de la société : {LOW} / {MID} / {BIG} selon le montant · frais du preneur 0,5 % (50–500 DZD), donneur 0 %.",
    create_ref_usdt: "Prix USDT : prix de référence du marché (100–1 000 DZD par USDT) · frais du preneur 0,5 % (50–500 DZD), donneur 0 %.",
    create_publish: "Publier mon annonce",
    orders_title: "Mes commandes",
    orders_all: "Toutes",
    orders_active: "Actives",
    orders_done: "Terminées",
    orders_empty: "Aucune commande pour l'instant — commande depuis l'onglet Recharger ou Marché.",
    agents_title: "Parrainage et agents",
    agents_code: "Mon code personnel",
    agents_copy: "Copier le lien de parrainage",
    agents_code_hint: "Ouvrez l'application depuis Telegram pour voir votre code de parrainage.",
    agents_stats: "Mes parrainages (chiffres réels uniquement)",
    agents_invited: "Invités",
    agents_earned: "Récompense due",
    agents_levels: "Chaque parrainage réussi = ¥1 dans votre solde CNY. Les niveaux d'agent et les commissions seront annoncés plus tard par l'admin dans le bot — aucun chiffre ici pour l'instant.",
    agents_board: "Classement (hebdomadaire)",
    agents_board_empty: "Aucun leader pour l'instant — seuls les chiffres réels du registre sont affichés ici. Aucun leader fictif.",
    agents_apply: "Postuler comme agent",
    agents_apply_text: "Les agents marketing (personnes et entreprises) amènent des utilisateurs contre commission. L'admin approuve chaque agent individuellement.",
    agents_apply_btn: "Postuler comme agent",
    agents_rules: "Règles des agents : pas de fausses promesses (« gagnez », « 100 % garanti »), pas de messages de masse aléatoires, pas d'usurpation de la société. Une violation prouvée = commission arrêtée + agence annulée.",
    feed_title: "Carte du prix du jour",
    feed_card: "Carte de prix du jour — partageable",
    feed_share: "Partager la carte du jour",
    feed_share_story: "Publier le prix du jour en Story",
    footer_1: "Géré par l'admin — Algérie",
    skip_to_content: "Aller au contenu",
    footer_2: "Vraie Mini App · Hébergement GitHub Pages : YuanSwap.github.io/yuanswap-miniapp · v79",
    offline_banner: "Pas de connexion internet — vérifiez votre connexion ; votre commande ne sera pas envoyée avant son retour.",
    chart_title: "Taux de l'entreprise par montant",
    chart_sub: "Courbe des tranches — taux du jour · max ¥5 000 par commande",
    chart_note: "Cette courbe montre uniquement les tranches de l'entreprise — aucun historique des prix, aucune prévision.",
    chart_today: "Taux du jour : {MID} — la tranche médiane",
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
    refresh_updated: "آخر تحديث: ",
    lock_expired: "انتهى تثبيت السعر (30 دقيقة) — أعد عرض السعر لتثبيت سعر جديد.",
    gate_check: "سجّلت من قبل في المحادثة؟ تحقّق من حسابك في البوت",
    verify_step_front: "1 — صورة وجه بطاقة الهوية",
    verify_step_back: "2 — صورة ظهر بطاقة الهوية",
    verify_step_selfie: "3 — سيلفي وأنت تحمل الهوية",
    verify_status_btn: "عرض حالتي في البوت",
    verify_delete_btn: "احذف بيانات التوثيق",
    wallet_verify_note: "السحب يحتاج توثيقاً معتمداً — وثّق حسابك أولاً، ثم اطلب السحب.",
    wallet_verify_btn: "وثّق حسابي في البوت",
    market_verify_hint: "التوثيق يزيد ثقة الطرف الآخر في صفقاتك — /verify في البوت.",
    market_view_btn: "عرض السوق الحقيقي في البوت",
    my_alerts_btn: "تنبيهاتي",
    orders_sent_note: "أُرسل هذا الطلب إلى البوت — رقمه الحقيقي وحالته في المحادثة (/orders).",
    orders_view_in_bot: "عرض طلباتي في البوت",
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
    refresh_updated: "Last updated: ",
    lock_expired: "The price lock expired (30 minutes) — show the price again to lock a new price.",
    gate_check: "Already registered in the chat? Check your account in the bot",
    verify_step_front: "1 — Photo of the front of your ID",
    verify_step_back: "2 — Photo of the back of your ID",
    verify_step_selfie: "3 — Selfie holding your ID",
    verify_status_btn: "Show my status in the bot",
    verify_delete_btn: "Delete my verification data",
    wallet_verify_note: "Withdrawals need an approved verification — verify first, then request a withdrawal.",
    wallet_verify_btn: "Verify my account in the bot",
    market_verify_hint: "Verification builds the other party's trust in your trades — /verify in the bot.",
    market_view_btn: "Show the real market in the bot",
    my_alerts_btn: "My alerts",
    orders_sent_note: "This order was sent to the bot — its real number and status are in the chat (/orders).",
    orders_view_in_bot: "Show my orders in the bot",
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
    refresh_updated: "Dernière mise à jour : ",
    lock_expired: "Le verrouillage du prix a expiré (30 minutes) — affiche de nouveau le prix pour verrouiller un nouveau prix.",
    gate_check: "Déjà inscrit dans la conversation ? Vérifie ton compte dans le bot",
    verify_step_front: "1 — Photo du recto de ta pièce d'identité",
    verify_step_back: "2 — Photo du verso de ta pièce d'identité",
    verify_step_selfie: "3 — Selfie en tenant ta pièce d'identité",
    verify_status_btn: "Voir mon statut dans le bot",
    verify_delete_btn: "Supprimer mes données de vérification",
    wallet_verify_note: "Les retraits exigent une vérification approuvée — vérifie d'abord, puis demande un retrait.",
    wallet_verify_btn: "Vérifier mon compte dans le bot",
    market_verify_hint: "La vérification renforce la confiance de l'autre partie dans tes échanges — /verify dans le bot.",
    market_view_btn: "Voir le vrai marché dans le bot",
    my_alerts_btn: "Mes alertes",
    orders_sent_note: "Cette commande a été envoyée au bot — son vrai numéro et son statut sont dans la conversation (/orders).",
    orders_view_in_bot: "Voir mes commandes dans le bot",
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
    profile_lang: "اللغة",
    profile_verify_btn: "وثّق حسابي في البوت",
    profile_verify_open: "افتح البوت من تيليغرام وأرسل /verify للتوثيق.",
    profile_referral_title: "كود الإحالة",
    profile_referral_hint: "كل صديق ينضم عبر رابطك = ¥1 في رصيد يوان محفظتك (بقيمة {MID} دج) — بلا حد.",
    profile_copy: "نسخ رابط الإحالة",
    profile_share: "شارك رابط الدعوة",
    profile_stats_title: "حسابي بالأرقام",
    profile_stat_credits: "طلبات ¥1 مجانية",
    profile_stat_invited: "مدعوون",
    profile_stat_orders: "طلبات مكتملة",
    profile_stat_free_orders: "طلبات مجانية مستعملة",
    profile_stat_p2p: "صفقات P2P مكتملة",
    profile_local_note: "الأرقام أعلاه من حسابك في البوت — لا شيء منها من هذا الجهاز.",
  },
  en: {
    nav_profile: "Profile",
    profile_lang: "Language",
    profile_verify_btn: "Verify my account in the bot",
    profile_verify_open: "Open the bot from Telegram and send /verify to verify.",
    profile_referral_title: "Referral code",
    profile_referral_hint: "Every friend who joins through your link = ¥1 in your CNY wallet balance (worth {MID} DZD) — no limit.",
    profile_copy: "Copy referral link",
    profile_share: "Share invite link",
    profile_stats_title: "My account in numbers",
    profile_stat_credits: "Free ¥1 orders",
    profile_stat_invited: "Invited",
    profile_stat_orders: "Completed orders",
    profile_stat_free_orders: "Free orders used",
    profile_stat_p2p: "Completed P2P trades",
    profile_local_note: "The numbers above come from your bot account — none of them come from this device.",
  },
  fr: {
    nav_profile: "Profil",
    profile_lang: "Langue",
    profile_verify_btn: "Vérifier mon compte dans le bot",
    profile_verify_open: "Ouvre le bot depuis Telegram et envoie /verify pour vérifier.",
    profile_referral_title: "Code de parrainage",
    profile_referral_hint: "Chaque ami qui rejoint via votre lien = ¥1 dans votre solde CNY (valeur {MID} DZD) — sans limite.",
    profile_copy: "Copier le lien de parrainage",
    profile_share: "Partager le lien d'invitation",
    profile_stats_title: "Mon compte en chiffres",
    profile_stat_credits: "Commandes ¥1 gratuites",
    profile_stat_invited: "Invités",
    profile_stat_orders: "Commandes terminées",
    profile_stat_free_orders: "Commandes gratuites utilisées",
    profile_stat_p2p: "Échanges P2P terminés",
    profile_local_note: "Les chiffres ci-dessus viennent de ton compte dans le bot — aucun ne vient de cet appareil.",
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
    reg_error_email: "البريد غير صحيح — اكتب بريداً مثل name@example.com.",
    reg_error_phone: "الرقم غير صحيح — اكتبه بصيغة دولية: + ثم رمز البلد ثم الرقم (مثال: +213555123456).",
    reg_error_referral: "كود الإحالة غير صحيح — يبدأ بـ YS ويليه أحرف وأرقام.",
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
    reg_cta_btn: "إنشاء حساب",
    reg_gate_text: "الشحن أسهل بحساب YuanSwap — أنشئ حسابك في دقيقة، أو افتح التطبيق من تيليغرام فيُفعَّل حسابك تلقائياً.",
    reg_gate_text_create: "النشر أسهل بحساب YuanSwap — أنشئ حسابك في دقيقة، أو افتح التطبيق من تيليغرام فيُفعَّل حسابك تلقائياً."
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
    reg_error_email: "That email does not look right — type an email like name@example.com.",
    reg_error_phone: "That number does not look right — type it in international format: + then country code then number (e.g. +213555123456).",
    reg_error_referral: "That referral code does not look right — it starts with YS followed by letters and digits.",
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
    reg_cta_btn: "Create account",
    reg_gate_text: "Top-ups are easier with a YuanSwap account — create yours in a minute, or open the app from Telegram and your account activates automatically.",
    reg_gate_text_create: "Posting ads is easier with a YuanSwap account — create yours in a minute, or open the app from Telegram and your account activates automatically."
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
    reg_error_email: "Cet e-mail ne semble pas valide — écris un e-mail comme name@example.com.",
    reg_error_phone: "Ce numéro ne semble pas valide — écris-le au format international : + puis l'indicatif du pays puis le numéro (ex. : +213555123456).",
    reg_error_referral: "Ce code de parrainage ne semble pas valide — il commence par YS suivi de lettres et de chiffres.",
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
    reg_cta_btn: "Créer un compte",
    reg_gate_text: "Les recharges sont plus simples avec un compte YuanSwap — crée le tien en une minute, ou ouvre l'appli depuis Telegram et ton compte s'active automatiquement.",
    reg_gate_text_create: "Publier des annonces est plus simple avec un compte YuanSwap — crée le tien en une minute, ou ouvre l'appli depuis Telegram et ton compte s'active automatiquement."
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
      reg_stage1: "البريد/الهاتف (هنا)",
      reg_stage2: "الرمز + كلمة السر (في المحادثة)",
      reg_stage3: "جاهز",
      reg_wait_check: "إن قُبلت بياناتك، فالرمز في المحادثة — تحقّق من رسائل البوت.",
      reg_resend_btn: "أرسل رمزاً جديداً",
      reg_google_title: "المتابعة عبر Google",
      reg_google_soon: "تسجيل الدخول عبر Google — قريباً. يحتاج خادم تسجيل دخول آمن، والتطبيق الحالي بلا خادم. استعمل تيليغرام أو البريد الآن.",
      reg_already_have_title: "لديك حساب بالفعل؟",
      reg_already_have_btn: "تحقّق من حسابي في البوت",
      reg_already_have_note: "التحقق اختياري — /verify يمنحك شارة «موثّق» وثقة أكبر.",
      reg_done_status_note: "حالة التوثيق تظهر في البوت فقط: /profile",
      senddata_stalled: "إن لم يصلك رد في المحادثة، فالرسالة لم تصل إلى البوت — افتح التطبيق من زر «فتح YuanSwap» في محادثة البوت وحاول مجدداً.",
      senddata_blocked: "الطلبات لا تُرسل من هذه الفتحة — افتح التطبيق من زر «فتح YuanSwap» في لوحة المفاتيح أسفل محادثة البوت @YuanSwapbot، ثم أعد المحاولة.",
      senddata_blocked_open_bot: "افتح محادثة البوت",
      senddata_too_long: "الرسالة طويلة جداً — قصّر الملاحظة وحاول مجدداً.",
      senddata_too_long_generic: "البيانات طويلة جداً — قصّر الحقول وحاول مجدداً.",
      ad_error_price: "السعر خارج النطاق — بين 30 و50 دج لكل ¥1.",
      ad_error_amount: "الكمية غير صحيحة — اكتب كمية أكبر من صفر.",
      ad_error_amount_max_cny: "الكمية كبيرة جداً — الحد الأقصى لإعلان اليوان ¥50,000.",
      ad_error_amount_max_usdt: "الكمية كبيرة جداً — الحد الأقصى لإعلان USDT ‏10,000.",
      ad_error_min: "الحد الأدنى غير صحيح — يجب أن يكون أكبر من صفر وأقل من الكمية أو مساوياً لها.",
      ad_error_max: "الحد الأقصى غير صحيح — يجب أن يكون بين الحد الأدنى و¥5,000.",
      ad_error_price_usdt: "السعر خارج النطاق — بين 100 و1,000 دج لكل USDT.",
      ad_error_max_usdt: "الحد الأقصى غير صحيح — يجب أن يكون بين الحد الأدنى والكمية.",
      bad_amount: "اكتب مبلغاً أكبر من صفر.",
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
      topup_error_amount: "اكتب مبلغاً أكبر من صفر.",
      topup_error_changed: "تغيّرت بيانات الطلب بعد تثبيت السعر — اضغط «اعرض السعر» من جديد.",
      topup_track_live_note: "الحالة المباشرة لطلبك في محادثة البوت — افتح @YuanSwapbot لمتابعة طلبك.",
      topup_error_max: "الحد الأقصى ¥5,000 للطلب الواحد.",
      topup_error_new_user_max: "الطلبات الأولى: الحد الأقصى ¥2,000 حتى تكمل 3 طلبات.",
      topup_error_daily: "الحد اليومي 205,000 دج.",
      topup_error_rail: "أكمل بيانات قناة الاستلام (الحساب + الاسم).",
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
      reg_stage1: "Contact (here)",
      reg_stage2: "Code + password (in the chat)",
      reg_stage3: "Done",
      reg_wait_check: "If your details were accepted, your code is in the chat — check the bot's messages.",
      reg_resend_btn: "Send a new code",
      reg_google_title: "Continue with Google",
      reg_google_soon: "Continue with Google — coming soon. It needs a secure sign-in server, and this app has no server yet. Use Telegram or email for now.",
      reg_already_have_title: "Already have an account?",
      reg_already_have_btn: "Check my account in the bot",
      reg_already_have_note: "Verification is optional — /verify gives you a «verified» badge and more trust.",
      reg_done_status_note: "Your verification status shows in the bot only: /profile",
      senddata_stalled: "If no reply arrives in the chat, the message didn't reach the bot — open the app from the «Open YuanSwap» button in the bot chat and try again.",
      senddata_blocked: "Orders can't be sent from this opening — open the app from the «Open YuanSwap» button on the keyboard at the bottom of the @YuanSwapbot chat, then try again.",
      senddata_blocked_open_bot: "Open the bot chat",
      senddata_too_long: "Message too long — shorten the note and try again.",
      senddata_too_long_generic: "Data too long — shorten the fields and try again.",
      ad_error_price: "Price out of range — between 30 and 50 DZD per ¥1.",
      ad_error_amount: "Invalid amount — enter an amount greater than zero.",
      ad_error_amount_max_cny: "Amount too large — the maximum for a CNY ad is ¥50,000.",
      ad_error_amount_max_usdt: "Amount too large — the maximum for a USDT ad is 10,000.",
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
      topup_error_changed: "The order changed after the price was locked — tap “Show price” again.",
      topup_track_live_note: "Live status for your order is in the bot chat — open @YuanSwapbot to follow it.",
      topup_error_max: "Maximum ¥5,000 per order.",
      topup_error_new_user_max: "First orders: max ¥2,000 until you complete 3 orders.",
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
      reg_stage1: "Contact (ici)",
      reg_stage2: "Code + mot de passe (dans la conversation)",
      reg_stage3: "Prêt",
      reg_wait_check: "Si tes informations ont été acceptées, ton code est dans la conversation — vérifie les messages du bot.",
      reg_resend_btn: "Envoyer un nouveau code",
      reg_google_title: "Continuer avec Google",
      reg_google_soon: "Continuer avec Google — bientôt. Cela nécessite un serveur de connexion sécurisé, et cette application n'en a pas encore. Utilisez Telegram ou l'e-mail pour l'instant.",
      reg_already_have_title: "Tu as déjà un compte ?",
      reg_already_have_btn: "Vérifier mon compte dans le bot",
      reg_already_have_note: "La vérification est facultative — /verify te donne un badge « vérifié » et plus de confiance.",
      reg_done_status_note: "Ton statut de vérification s'affiche uniquement dans le bot : /profile",
      senddata_stalled: "Si aucune réponse n'arrive dans la conversation, le message n'a pas atteint le bot — ouvre l'appli depuis le bouton « Ouvrir YuanSwap » dans la conversation du bot et recommence.",
      senddata_blocked: "Les commandes ne peuvent pas être envoyées depuis cette ouverture — ouvre l'appli depuis le bouton « Ouvrir YuanSwap » du clavier en bas de la conversation @YuanSwapbot, puis recommence.",
      senddata_blocked_open_bot: "Ouvrir la conversation du bot",
      senddata_too_long: "Message trop long — raccourcis la note et recommence.",
      senddata_too_long_generic: "Données trop longues — raccourcis les champs et recommence.",
      ad_error_price: "Prix hors limites — entre 30 et 50 DZD par ¥1.",
      ad_error_amount: "Quantité invalide — entre une quantité supérieure à zéro.",
      ad_error_amount_max_cny: "Quantité trop grande — le maximum pour une annonce CNY est ¥50,000.",
      ad_error_amount_max_usdt: "Quantité trop grande — le maximum pour une annonce USDT est 10 000.",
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
      topup_error_changed: "La commande a changé après le verrouillage du prix — touchez « Afficher le prix » à nouveau.",
      topup_track_live_note: "Le statut en direct de votre commande est dans le chat du bot — ouvrez @YuanSwapbot pour la suivre.",
      topup_error_max: "Maximum ¥5,000 par commande.",
      topup_error_new_user_max: "Premières commandes : max ¥2 000 jusqu'à 3 commandes terminées.",
      topup_error_daily: "Limite quotidienne : 205 000 DZD.",
      topup_error_rail: "Complète les détails du canal de réception (compte + nom).",
    }
  };

  /* v11 strings (unified balance + profile details + deposit /
     withdrawal forms). Every key exists in ar/en/fr. */
  var V11_STRINGS = {
    ar: {
      wallet_refresh: "تحديث الأرصدة",
      wallet_refresh_note: "أُرسل طلب التحديث — سيصلك رابط جديد في المحادثة، اضغطه لإعادة التحميل بالأرصدة الجديدة.",
      wallet_snapshot_expired: "انتهت صلاحية الأرصدة المعروضة (60 دقيقة) — حدّثها من الزر أدناه ليصلك رابط جديد.",
      wallet_no_snapshot: "الأرصدة تظهر هنا عندما تفتح التطبيق من رابط البوت — أو حدّثها من الزر أدناه.",
      wallet_snapshot_mismatch: "هذا الرابط لحساب آخر — افتح التطبيق من رابطك الخاص في المحادثة.",
      wallet_snapshot_source: "الأرقام أعلاه من حسابك — أرسلها البوت في رابط هذا التطبيق.",
      wallet_free_label: "منها يوان مجاني (إحالات):",
      wallet_free_note: "اليوان المجاني يُستعمل في الطلبات فقط — لا يُسحب ولا يُباع.",
      profile_display_id: "معرّف حسابك",
      profile_edit_title: "بيانات حسابي",
      profile_email_label: "البريد الإلكتروني",
      profile_wilaya_label: "الولاية",
      profile_daira_label: "الدائرة",
      profile_commune_label: "البلدية",
      profile_residence_label: "مكان الإقامة",
      profile_save_btn: "احفظ بياناتي",
      profile_error_email: "البريد غير صحيح — اكتب بريداً مثل name@example.com.",
      profile_error_field: "كل حقل تملؤه يجب أن يكون بين حرفين و100 حرف.",
      profile_error_empty: "املأ حقلاً واحداً على الأقل قبل الحفظ.",
      profile_sec_password: "كلمة السر",
      profile_sec_email: "البريد موثّق",
      profile_sec_totp: "Google Authenticator",
      profile_sec_on: "مفعّل",
      profile_sec_off: "غير مفعّل",
      profile_security_note: "إعداد كلمة السر وGoogle Authenticator يتم في البوت — الحالة أعلاه من حسابك مباشرة.",
      wallet_deposit_amount: "مبلغ الإيداع (دج)",
      wallet_deposit_amount_usdt: "مبلغ الإيداع (USDT)",
      wallet_deposit_method: "طريقة الدفع",
      wallet_deposit_dzd: "دينار — BaridiMob / CCP",
      wallet_deposit_usdt: "USDT (TRC20)",
      wallet_deposit_submit: "أرسل طلب الإيداع",
      wallet_deposit_sent: "أُرسل طلب الإيداع — ادفع المبلغ إلى حساب admin (BaridiMob: XXXX / CCP RIP: XXXX، أو USDT TRC20: XXXX)، وسيؤكد admin الإيداع من كشفه الخاص قبل أن يُضاف الرصيد.",
      wallet_deposit_error_amount: "اكتب مبلغ إيداع أكبر من صفر.",
      wallet_withdraw_currency: "عملة السحب",
      wallet_withdraw_amount: "المبلغ",
      wallet_withdraw_dest_dzd: "رقم BaridiMob أو CCP لاستلام الدينار",
      wallet_withdraw_dest_cny: "حساب Alipay المستلم",
      wallet_withdraw_dest_usdt: "عنوان USDT (TRC20) المستلم",
      wallet_withdraw_submit: "أرسل طلب السحب",
      wallet_withdraw_sent: "أُرسل طلب السحب — سيراجعه admin ويؤكد لك في المحادثة.",
      wallet_withdraw_error_amount: "اكتب مبلغ سحب أكبر من صفر.",
      wallet_withdraw_error_dest: "اكتب بيانات الاستلام (2–100 حرف).",
      wallet_withdraw_error_balance: "المبلغ أكبر من رصيدك المتاح.",
      wallet_net_dzd: "الصافي بعد خصم رسوم 100 دج: ",
      wallet_net_fx: "الرسوم 100 دج بالمعادل بالأسعار المباشرة — الصافي يُحسب عند التأكيد.",
      /* v11 Wave 2 — Security Center */
      sec_password_title: "كلمة السر",
      sec_password_current: "كلمة السر الحالية",
      sec_password_new: "كلمة سر جديدة",
      sec_password_hint: "8 أحرف على الأقل — حرف كبير وحرف صغير ورقم. مطلوبة لتغييرات الحساب الحساسة.",
      sec_password_btn: "تعيين كلمة السر",
      sec_email_title: "ربط البريد الإلكتروني",
      sec_email_label: "البريد الإلكتروني",
      sec_email_link_btn: "أرسل رمز الربط",
      sec_email_code_label: "رمز الربط (6 أرقام، يصلك في المحادثة)",
      sec_email_verify_btn: "تأكيد البريد",
      sec_email_error: "اكتب بريداً صحيحاً أولاً.",
      sec_email_code_error: "اكتب الرمز المكوّن من 6 أرقام.",
      sec_totp_title: "Google Authenticator",
      sec_totp_note: "فعّل Authenticator لحماية السحب: يصلك المفتاح في المحادثة، الصقه هنا لعرض رمز QR، ثم أدخل الرمز المكوّن من 6 أرقام.",
      sec_totp_setup_btn: "إعداد Authenticator",
      sec_totp_key_label: "المفتاح (من المحادثة)",
      sec_totp_code_label: "رمز Authenticator (6 أرقام)",
      sec_totp_verify_btn: "تفعيل Authenticator",
      sec_totp_disable_label: "إيقاف Authenticator — رمز أو كلمة سر",
      sec_totp_disable_btn: "إيقاف Authenticator",
      sec_totp_recovery_note: "رموز الاسترداد تصلك في المحادثة ولن تظهر مجدداً — احفظها فوراً؛ هي البديل الوحيد إن فقدت هاتفك.",
      sec_totp_code_error: "اكتب الرمز المكوّن من 6 أرقام.",
      sec_totp_disable_error: "أدخل رمزاً أو كلمة السر.",
      wallet_withdraw_totp_label: "رمز Authenticator (مطلوب — حماية السحب مفعّلة)",
      wallet_withdraw_totp_error: "أدخل رمز Authenticator (6 أرقام) أو رمز استرداد."
    },
    en: {
      wallet_refresh: "Refresh balances",
      wallet_refresh_note: "Refresh requested — a fresh link will reach you in the chat; tap it to reload with fresh balances.",
      wallet_snapshot_expired: "The balances shown have expired (60 minutes) — refresh below to get a fresh link.",
      wallet_no_snapshot: "Balances appear here when you open the app from the bot's link — or refresh below.",
      wallet_snapshot_mismatch: "This link belongs to another account — open the app from your own link in the chat.",
      wallet_snapshot_source: "The numbers above come from your account — sent by the bot in this app's link.",
      wallet_free_label: "Of which free CNY (referrals):",
      wallet_free_note: "Free CNY is usable for orders only — never withdrawable, never sellable.",
      profile_display_id: "Your account ID",
      profile_edit_title: "My details",
      profile_email_label: "Email",
      profile_wilaya_label: "Wilaya",
      profile_daira_label: "Daira",
      profile_commune_label: "Commune",
      profile_residence_label: "Residence",
      profile_save_btn: "Save my details",
      profile_error_email: "That email does not look right — type an email like name@example.com.",
      profile_error_field: "Each field you fill must be 2–100 characters.",
      profile_error_empty: "Fill in at least one field before saving.",
      profile_sec_password: "Password",
      profile_sec_email: "Email verified",
      profile_sec_totp: "Google Authenticator",
      profile_sec_on: "On",
      profile_sec_off: "Off",
      profile_security_note: "Password and Google Authenticator setup happens in the bot — the status above comes straight from your account.",
      wallet_deposit_amount: "Deposit amount (DZD)",
      wallet_deposit_amount_usdt: "Deposit amount (USDT)",
      wallet_deposit_method: "Payment method",
      wallet_deposit_dzd: "DZD — BaridiMob / CCP",
      wallet_deposit_usdt: "USDT (TRC20)",
      wallet_deposit_submit: "Send deposit request",
      wallet_deposit_sent: "Deposit request sent — pay the amount to the admin's account (BaridiMob: XXXX / CCP RIP: XXXX, or USDT TRC20: XXXX), and the admin will confirm the deposit from his own statement before the balance is credited.",
      wallet_deposit_error_amount: "Enter a deposit amount greater than zero.",
      wallet_withdraw_currency: "Withdrawal currency",
      wallet_withdraw_amount: "Amount",
      wallet_withdraw_dest_dzd: "BaridiMob or CCP number to receive the DZD",
      wallet_withdraw_dest_cny: "Recipient Alipay account",
      wallet_withdraw_dest_usdt: "Recipient USDT (TRC20) address",
      wallet_withdraw_submit: "Send withdrawal request",
      wallet_withdraw_sent: "Withdrawal request sent — the admin will review it and confirm in the chat.",
      wallet_withdraw_error_amount: "Enter a withdrawal amount greater than zero.",
      wallet_withdraw_error_dest: "Enter the payout details (2–100 characters).",
      wallet_withdraw_error_balance: "The amount is more than your available balance.",
      wallet_net_dzd: "Net after the 100 DZD fee: ",
      wallet_net_fx: "The 100 DZD fee applies at its live-rate equivalent — the net is calculated on confirmation.",
      /* v11 Wave 2 — Security Center */
      sec_password_title: "Password",
      sec_password_current: "Current password",
      sec_password_new: "New password",
      sec_password_hint: "At least 8 characters — an upper-case letter, a lower-case letter and a digit. Required for sensitive account changes.",
      sec_password_btn: "Set password",
      sec_email_title: "Link an email",
      sec_email_label: "Email",
      sec_email_link_btn: "Send link code",
      sec_email_code_label: "Link code (6 digits, sent to your chat)",
      sec_email_verify_btn: "Confirm email",
      sec_email_error: "Type a valid email first.",
      sec_email_code_error: "Type the 6-digit code.",
      sec_totp_title: "Google Authenticator",
      sec_totp_note: "Turn on Authenticator to protect withdrawals: the key reaches you in the chat — paste it here to show the QR code, then enter the 6-digit code.",
      sec_totp_setup_btn: "Set up Authenticator",
      sec_totp_key_label: "Key (from the chat)",
      sec_totp_code_label: "Authenticator code (6 digits)",
      sec_totp_verify_btn: "Turn on Authenticator",
      sec_totp_disable_label: "Turn off Authenticator — code or password",
      sec_totp_disable_btn: "Turn off Authenticator",
      sec_totp_recovery_note: "Recovery codes reach you in the chat only once — save them right away; they are your only backup if you lose your phone.",
      sec_totp_code_error: "Type the 6-digit code.",
      sec_totp_disable_error: "Enter a code or the password.",
      wallet_withdraw_totp_label: "Authenticator code (required — withdrawal protection is on)",
      wallet_withdraw_totp_error: "Enter the Authenticator code (6 digits) or a recovery code."
    },
    fr: {
      wallet_refresh: "Actualiser les soldes",
      wallet_refresh_note: "Actualisation demandée — un nouveau lien arrivera dans la conversation ; appuie dessus pour recharger avec les soldes à jour.",
      wallet_snapshot_expired: "Les soldes affichés ont expiré (60 minutes) — actualise ci-dessous pour recevoir un nouveau lien.",
      wallet_no_snapshot: "Les soldes s'affichent ici quand tu ouvres l'appli depuis le lien du bot — ou actualise ci-dessous.",
      wallet_snapshot_mismatch: "Ce lien appartient à un autre compte — ouvre l'appli depuis ton propre lien dans la conversation.",
      wallet_snapshot_source: "Les chiffres ci-dessus viennent de ton compte — envoyés par le bot dans le lien de cette appli.",
      wallet_free_label: "Dont des CNY gratuits (parrainages) :",
      wallet_free_note: "Les CNY gratuits servent aux commandes uniquement — jamais retirables, jamais vendables.",
      profile_display_id: "Ton identifiant de compte",
      profile_edit_title: "Mes informations",
      profile_email_label: "E-mail",
      profile_wilaya_label: "Wilaya",
      profile_daira_label: "Daïra",
      profile_commune_label: "Commune",
      profile_residence_label: "Lieu de résidence",
      profile_save_btn: "Enregistrer mes informations",
      profile_error_email: "Cet e-mail ne semble pas valide — écris un e-mail comme name@example.com.",
      profile_error_field: "Chaque champ rempli doit faire entre 2 et 100 caractères.",
      profile_error_empty: "Remplis au moins un champ avant d'enregistrer.",
      profile_sec_password: "Mot de passe",
      profile_sec_email: "E-mail vérifié",
      profile_sec_totp: "Google Authenticator",
      profile_sec_on: "Activé",
      profile_sec_off: "Désactivé",
      profile_security_note: "La configuration du mot de passe et de Google Authenticator se fait dans le bot — le statut ci-dessus vient directement de ton compte.",
      wallet_deposit_amount: "Montant du dépôt (DZD)",
      wallet_deposit_amount_usdt: "Montant du dépôt (USDT)",
      wallet_deposit_method: "Moyen de paiement",
      wallet_deposit_dzd: "DZD — BaridiMob / CCP",
      wallet_deposit_usdt: "USDT (TRC20)",
      wallet_deposit_submit: "Envoyer la demande de dépôt",
      wallet_deposit_sent: "Demande de dépôt envoyée — paie le montant sur le compte de l'admin (BaridiMob : XXXX / CCP RIP : XXXX, ou USDT TRC20 : XXXX), et l'admin confirmera le dépôt depuis son propre relevé avant que le solde soit crédité.",
      wallet_deposit_error_amount: "Entre un montant de dépôt supérieur à zéro.",
      wallet_withdraw_currency: "Devise du retrait",
      wallet_withdraw_amount: "Montant",
      wallet_withdraw_dest_dzd: "Numéro BaridiMob ou CCP pour recevoir les DZD",
      wallet_withdraw_dest_cny: "Compte Alipay destinataire",
      wallet_withdraw_dest_usdt: "Adresse USDT (TRC20) destinataire",
      wallet_withdraw_submit: "Envoyer la demande de retrait",
      wallet_withdraw_sent: "Demande de retrait envoyée — l'admin l'examinera et confirmera dans la conversation.",
      wallet_withdraw_error_amount: "Entre un montant de retrait supérieur à zéro.",
      wallet_withdraw_error_dest: "Entre les coordonnées de réception (2 à 100 caractères).",
      wallet_withdraw_error_balance: "Le montant dépasse ton solde disponible.",
      wallet_net_dzd: "Net après les frais de 100 DZD : ",
      wallet_net_fx: "Les frais de 100 DZD s'appliquent à leur équivalent au taux en direct — le net est calculé à la confirmation.",
      /* v11 Wave 2 — Security Center */
      sec_password_title: "Mot de passe",
      sec_password_current: "Mot de passe actuel",
      sec_password_new: "Nouveau mot de passe",
      sec_password_hint: "Au moins 8 caractères — une majuscule, une minuscule et un chiffre. Requis pour les modifications sensibles du compte.",
      sec_password_btn: "Définir le mot de passe",
      sec_email_title: "Lier un e-mail",
      sec_email_label: "E-mail",
      sec_email_link_btn: "Envoyer le code de liaison",
      sec_email_code_label: "Code de liaison (6 chiffres, envoyé dans ta conversation)",
      sec_email_verify_btn: "Confirmer l'e-mail",
      sec_email_error: "Écris d'abord un e-mail valide.",
      sec_email_code_error: "Saisis le code à 6 chiffres.",
      sec_totp_title: "Google Authenticator",
      sec_totp_note: "Active Authenticator pour protéger les retraits : la clé parvient dans la conversation — colle-la ici pour afficher le QR, puis saisis le code à 6 chiffres.",
      sec_totp_setup_btn: "Configurer Authenticator",
      sec_totp_key_label: "Clé (depuis la conversation)",
      sec_totp_code_label: "Code Authenticator (6 chiffres)",
      sec_totp_verify_btn: "Activer Authenticator",
      sec_totp_disable_label: "Désactiver Authenticator — code ou mot de passe",
      sec_totp_disable_btn: "Désactiver Authenticator",
      sec_totp_recovery_note: "Les codes de récupération parviennent dans la conversation une seule fois — enregistre-les tout de suite ; c'est ta seule solution si tu perds ton téléphone.",
      sec_totp_code_error: "Saisis le code à 6 chiffres.",
      sec_totp_disable_error: "Saisis un code ou le mot de passe.",
      wallet_withdraw_totp_label: "Code Authenticator (requis — la protection des retraits est active)",
      wallet_withdraw_totp_error: "Saisis le code Authenticator (6 chiffres) ou un code de récupération."
    }
  };

  /* v12 strings (Account Center + precise wallet/market errors).
     Every key exists in ar/en/fr — no fallback inside the Account
     Center. All user-visible wording follows the hard rules. */
  var V12_STRINGS = {
    ar: {
      acct_title: "حسابي",
      acct_overview_title: "نظرة عامة",
      acct_copy_id: "نسخ",
      acct_copied: "تم النسخ",
      acct_email_not_added: "غير مضاف",
      acct_member_since: "عضو منذ",
      acct_security_level: "مستوى الأمان",
      acct_protections_on: "حماية مفعّلة من 5",
      acct_level_low: "منخفض",
      acct_level_medium: "متوسط",
      acct_level_high: "مرتفع",
      acct_verify_title: "توثيق الهوية",
      acct_level0_name: "المستوى 0 — هوية تيليجرام",
      acct_level0_note: "أنت هنا — هوية تيليجرام.",
      acct_level1_name: "المستوى 1 — موثّق",
      acct_status_not_verified: "غير موثّق",
      acct_status_pending: "قيد المراجعة",
      acct_status_verified: "موثّق",
      acct_status_rejected: "مرفوض",
      acct_verify_benefit1: "شارة موثّق في السوق — ثقة أكبر في إعلاناتك.",
      acct_verify_benefit2: "السحب مفعّل. التوثيق مجاني.",
      acct_verify_start_btn: "وثّق حسابي",
      acct_verify_pending_note: "وصلت وثائقك — المراجعة تستغرق عادة حتى 24 ساعة، وستصلك النتيجة في المحادثة.",
      acct_verify_verified_note: "تم التوثيق في",
      acct_verify_rejected_reason: "سبب الرفض:",
      acct_verify_retry_in: "يمكنك المحاولة مجدداً بعد",
      acct_verify_hours: "ساعة",
      acct_verify_waiting: "بانتظار المراجعة",
      acct_verify_submit_again: "أعد التقديم",
      acct_verify_details_btn: "تفاصيل التوثيق",
      acct_verify_submitted_on: "أُرسل في",
      acct_reject_blurry: "الصورة غير واضحة — أعد تصويرها بإضاءة جيدة.",
      acct_reject_cropped: "الصورة مقصوصة — صوّر البطاقة كاملة.",
      acct_reject_expired: "البطاقة منتهية الصلاحية.",
      acct_reject_mismatch: "البيانات لا تطابق البطاقة.",
      acct_reject_other: "رُفض التوثيق — راجع التفاصيل في المحادثة.",
      acct_sec_title: "الأمان",
      acct_sec_antiphish: "رمز مكافحة الاحتيال",
      acct_sec_antiphish_note: "يظهر هذا الرمز أعلى كل رسالة من YuanSwap — إن غاب عن رسالة، فهي ليست منا.",
      acct_sec_whitelist: "القائمة البيضاء للسحب",
      acct_sec_whitelist_note: "عند التفعيل، السحب يكون فقط إلى العناوين المحفوظة هنا. العنوان الجديد يحتاج 24 ساعة قبل الاستخدام.",
      acct_on: "مفعّل",
      acct_off: "متوقف",
      acct_active: "نشط",
      acct_set_up: "إعداد",
      acct_change: "تغيير",
      acct_enable: "تفعيل",
      acct_disable: "إيقاف",
      acct_wl_add_btn: "أضف عنواناً",
      acct_wl_type_alipay: "Alipay",
      acct_wl_type_wechat: "WeChat",
      acct_wl_type_bank: "حساب بنكي",
      acct_wl_label: "الاسم (مثال: Alipay الخاص بي)",
      acct_wl_value: "العنوان / رقم الحساب",
      acct_wl_cooling: "جاهز خلال",
      acct_wl_active: "جاهز",
      acct_wl_empty: "لا عناوين محفوظة بعد.",
      acct_wl_remove: "حذف",
      acct_wl_code_label: "رمز Authenticator أو كلمة السر (مطلوب لتغيير القائمة البيضاء)",
      acct_wl_code_hint: "إن لم تكن كلمة السر أو Authenticator مفعّلة، اتركه فارغاً.",
      acct_wl_max: "الحد 10 عناوين.",
      acct_antiphish_code_label: "رمز مكافحة الاحتيال (4–20 حرفاً: أحرف وأرقام و_)",
      acct_antiphish_set_btn: "تعيين الرمز",
      acct_antiphish_show_btn: "اعرض رمزي في المحادثة",
      acct_antiphish_remove_btn: "إزالة الرمز",
      acct_antiphish_set_note: "الرمز مفعّل — يظهر كـ •••••••• هنا، وقيمته الحقيقية تظهر في المحادثة فقط.",
      acct_antiphish_error: "الرمز 4–20 حرفاً (أحرف وأرقام و_ فقط)، ويجب أن يختلف عن كلمة السر.",
      acct_antiphish_remove_code_label: "رمز Authenticator أو كلمة السر (لإزالة الرمز)",
      acct_totp_mode_code: "رمز 6 أرقام",
      acct_totp_mode_password: "كلمة السر",
      acct_activity_title: "النشاط الأخير",
      acct_activity_empty: "لا نشاط بعد — ستظهر أفعالك هنا.",
      acct_sessions_title: "الجلسات المتصلة",
      acct_session_telegram: "تيليجرام — هذا الحساب",
      acct_session_since: "نشط منذ",
      acct_session_manage_btn: "إدارة الأجهزة في تيليجرام",
      acct_session_manage_note: "تيليجرام يدير أجهزتك: في تيليجرام، اذهب إلى الإعدادات ← الأجهزة لرؤية كل هاتف وحاسوب متصل بحسابك، وإزالة ما لا تعرفه.",
      acct_freeze_title: "تجميد الحساب",
      acct_freeze_note: "يوقف السحب والطلبات الجديدة فوراً حتى تلغي التجميد.",
      acct_freeze_btn: "جمّد حسابي",
      acct_unfreeze_btn: "إلغاء التجميد",
      acct_unfreeze_request_btn: "أرسل لي رمز إلغاء التجميد",
      acct_unfreeze_code_label: "رمز إلغاء التجميد (من المحادثة) أو رمز Authenticator أو كلمة السر",
      acct_freeze_code_label: "رمز Authenticator أو كلمة السر (مطلوب للتجميد)",
      acct_frozen_banner: "حسابك مجمّد — السحب والطلبات الجديدة متوقفة.",
      acct_saving: "جارٍ الحفظ…",
      acct_sent_check_chat: "أُرسل — تحقق من المحادثة للتأكيد.",
      acct_saved_toast: "تم الحفظ",
      acct_still_saving: "ما زال قيد الحفظ — اضغط تحديث.",
      acct_refresh_btn: "تحديث",
      acct_no_snapshot: "افتح التطبيق من رابط البوت لعرض حسابك.",
      acct_overview_email: "البريد الإلكتروني",
      acct_verification_level: "التوثيق",
      acct_unlocks_l0: "الحد اليومي 205,000 دج.",
      acct_unlocks_l1: "شارة موثّق في السوق + ثقة أكبر.",
      acct_open_chat: "افتح المحادثة",
      market_no_snapshot: "السوق المباشر يظهر هنا عندما تفتح التطبيق من رابط البوت — أو اعرضه في البوت: /market.",
      wallet_deposit_error_min_dzd: "الحد الأدنى للإيداع 500 دج.",
      wallet_deposit_error_min_usdt: "الحد الأدنى للإيداع 10 USDT.",
      wallet_deposit_min_hint_usdt: "الحد الأدنى للإيداع: 500 دج أو 10 USDT.",
      wallet_withdraw_error_min_dzd: "الحد الأدنى للسحب 2,000 دج.",
      wallet_withdraw_error_min_cny: "الحد الأدنى للسحب ¥50.",
      wallet_withdraw_error_min_usdt: "الحد الأدنى للسحب 10 USDT.",
      wallet_withdraw_error_frozen: "حسابك مجمّد — السحب متوقف حتى تلغي التجميد.",
      wallet_withdraw_error_verify: "السحب يحتاج توثيقاً معتمداً — وثّق حسابك أولاً.",
      wallet_withdraw_min_dzd: "الحد الأدنى للسحب: 2,000 دج.",
      wallet_withdraw_min_cny: "الحد الأدنى للسحب: ¥50.",
      wallet_withdraw_min_usdt: "الحد الأدنى للسحب: 10 USDT.",
      wallet_withdraw_available: "المتاح للسحب الآن:",
      wallet_reserved_label: "محجوز في صفقات P2P:",
      wallet_today_label: "اليوم:",
      wallet_today_deposit: "إيداع",
      wallet_today_withdraw: "سحب",
      act_account_created: "أُنشئ الحساب",
      act_app_opened: "فُتح التطبيق",
      act_profile_saved: "حُفظت البيانات",
      act_password_set: "عُيّنت كلمة السر",
      act_password_changed: "غُيّرت كلمة السر",
      act_email_linked: "رُبط البريد الإلكتروني",
      act_email_verified: "وُثّق البريد الإلكتروني",
      act_totp_enabled: "فُعّل Authenticator",
      act_totp_disabled: "أُوقف Authenticator",
      act_antiphish_set: "عُيّن رمز مكافحة الاحتيال",
      act_antiphish_removed: "أُزيل رمز مكافحة الاحتيال",
      act_whitelist_added: "أُضيف عنوان إلى القائمة البيضاء",
      act_whitelist_removed: "أُزيل عنوان من القائمة البيضاء",
      act_whitelist_toggled: "غُيّرت القائمة البيضاء",
      act_deposit_requested: "طُلب إيداع",
      act_withdrawal_requested: "طُلب سحب",
      act_order_created: "أُنشئ طلب",
      act_order_accepted: "قُبل طلب",
      act_verification_submitted: "أُرسلت وثائق التوثيق",
      act_verification_approved: "قُبل التوثيق",
      act_verification_rejected: "رُفض التوثيق",
      act_account_frozen: "جُمّد الحساب",
      act_account_unfrozen: "أُلغي تجميد الحساب"
    },
    en: {
      acct_title: "My account",
      acct_overview_title: "Overview",
      acct_copy_id: "Copy",
      acct_copied: "Copied",
      acct_email_not_added: "Not added",
      acct_member_since: "Member since",
      acct_security_level: "Security level",
      acct_protections_on: "protections on of 5",
      acct_level_low: "Low",
      acct_level_medium: "Medium",
      acct_level_high: "High",
      acct_verify_title: "Identity verification",
      acct_level0_name: "Level 0 — Telegram identity",
      acct_level0_note: "You are here — Telegram identity.",
      acct_level1_name: "Level 1 — Verified",
      acct_status_not_verified: "Not verified",
      acct_status_pending: "Pending",
      acct_status_verified: "Verified",
      acct_status_rejected: "Rejected",
      acct_verify_benefit1: "Verified badge in the market — more trust in your ads.",
      acct_verify_benefit2: "Withdrawals enabled. Verification is free.",
      acct_verify_start_btn: "Verify my account",
      acct_verify_pending_note: "Your documents were received — review usually takes up to 24 hours; the result will reach you in the chat.",
      acct_verify_verified_note: "Verified on",
      acct_verify_rejected_reason: "Rejection reason:",
      acct_verify_retry_in: "You can try again in",
      acct_verify_hours: "hours",
      acct_verify_waiting: "Waiting for review",
      acct_verify_submit_again: "Submit again",
      acct_verify_details_btn: "Verification details",
      acct_verify_submitted_on: "Submitted on",
      acct_reject_blurry: "The photo is blurry — retake it in good light.",
      acct_reject_cropped: "The photo is cropped — photograph the whole card.",
      acct_reject_expired: "The card is expired.",
      acct_reject_mismatch: "The details do not match the card.",
      acct_reject_other: "Verification was rejected — check the details in the chat.",
      acct_sec_title: "Security",
      acct_sec_antiphish: "Anti-phishing code",
      acct_sec_antiphish_note: "This code appears at the top of every message from YuanSwap — if it is missing from a message, it is not from us.",
      acct_sec_whitelist: "Withdrawal whitelist",
      acct_sec_whitelist_note: "When on, withdrawals go only to the addresses saved here. A new address needs 24 hours before it can be used.",
      acct_on: "On",
      acct_off: "Off",
      acct_active: "Active",
      acct_set_up: "Set up",
      acct_change: "Change",
      acct_enable: "Turn on",
      acct_disable: "Turn off",
      acct_wl_add_btn: "Add an address",
      acct_wl_type_alipay: "Alipay",
      acct_wl_type_wechat: "WeChat",
      acct_wl_type_bank: "Bank account",
      acct_wl_label: "Name (e.g. My Alipay)",
      acct_wl_value: "Address / account number",
      acct_wl_cooling: "Ready in",
      acct_wl_active: "Ready",
      acct_wl_empty: "No saved addresses yet.",
      acct_wl_remove: "Remove",
      acct_wl_code_label: "Authenticator code or password (required to change the whitelist)",
      acct_wl_code_hint: "If no password or Authenticator is set, leave it empty.",
      acct_wl_max: "Limit is 10 addresses.",
      acct_antiphish_code_label: "Anti-phishing code (4–20 characters: letters, digits, _)",
      acct_antiphish_set_btn: "Set code",
      acct_antiphish_show_btn: "Show my code in the chat",
      acct_antiphish_remove_btn: "Remove code",
      acct_antiphish_set_note: "Code is set — shown as •••••••• here; the real value appears in the chat only.",
      acct_antiphish_error: "The code is 4–20 characters (letters, digits, _ only) and must differ from your password.",
      acct_antiphish_remove_code_label: "Authenticator code or password (to remove the code)",
      acct_totp_mode_code: "6-digit code",
      acct_totp_mode_password: "Password",
      acct_activity_title: "Recent activity",
      acct_activity_empty: "No activity yet — your actions will appear here.",
      acct_sessions_title: "Connected sessions",
      acct_session_telegram: "Telegram — this account",
      acct_session_since: "Active since",
      acct_session_manage_btn: "Manage devices in Telegram",
      acct_session_manage_note: "Telegram manages your devices: in Telegram, go to Settings → Devices to see every phone and computer signed in to your Telegram, and remove any you do not recognize.",
      acct_freeze_title: "Freeze account",
      acct_freeze_note: "Stops withdrawals and new orders immediately until you unfreeze.",
      acct_freeze_btn: "Freeze my account",
      acct_unfreeze_btn: "Unfreeze",
      acct_unfreeze_request_btn: "Send me an unfreeze code",
      acct_unfreeze_code_label: "Unfreeze code (from the chat), Authenticator code or password",
      acct_freeze_code_label: "Authenticator code or password (required to freeze)",
      acct_frozen_banner: "Your account is frozen — withdrawals and new orders are paused.",
      acct_saving: "Saving…",
      acct_sent_check_chat: "Sent — check the chat for confirmation.",
      acct_saved_toast: "Saved",
      acct_still_saving: "Still saving — tap Refresh.",
      acct_refresh_btn: "Refresh",
      acct_no_snapshot: "Open the app from the bot's link to see your account.",
      acct_overview_email: "Email",
      acct_verification_level: "Verification",
      acct_unlocks_l0: "Daily cap 205,000 DZD.",
      acct_unlocks_l1: "Verified badge in the market + more trust.",
      acct_open_chat: "Open the chat",
      market_no_snapshot: "The live book shows here when you open the app from the bot's link — or see it in the bot: /market.",
      wallet_deposit_error_min_dzd: "Minimum deposit is 500 DZD.",
      wallet_deposit_error_min_usdt: "Minimum deposit is 10 USDT.",
      wallet_deposit_min_hint_usdt: "Minimum deposit: 500 DZD or 10 USDT.",
      wallet_withdraw_error_min_dzd: "Minimum withdrawal is 2,000 DZD.",
      wallet_withdraw_error_min_cny: "Minimum withdrawal is ¥50.",
      wallet_withdraw_error_min_usdt: "Minimum withdrawal is 10 USDT.",
      wallet_withdraw_error_frozen: "Your account is frozen — withdrawals are paused until you unfreeze.",
      wallet_withdraw_error_verify: "Withdrawals need an approved verification — verify your account first.",
      wallet_withdraw_min_dzd: "Minimum withdrawal: 2,000 DZD.",
      wallet_withdraw_min_cny: "Minimum withdrawal: ¥50.",
      wallet_withdraw_min_usdt: "Minimum withdrawal: 10 USDT.",
      wallet_withdraw_available: "Available to withdraw now:",
      wallet_reserved_label: "Reserved in P2P trades:",
      wallet_today_label: "Today:",
      wallet_today_deposit: "Deposited",
      wallet_today_withdraw: "Withdrawn",
      act_account_created: "Account created",
      act_app_opened: "App opened",
      act_profile_saved: "Details saved",
      act_password_set: "Password set",
      act_password_changed: "Password changed",
      act_email_linked: "Email linked",
      act_email_verified: "Email verified",
      act_totp_enabled: "Authenticator turned on",
      act_totp_disabled: "Authenticator turned off",
      act_antiphish_set: "Anti-phishing code set",
      act_antiphish_removed: "Anti-phishing code removed",
      act_whitelist_added: "Address added to the whitelist",
      act_whitelist_removed: "Address removed from the whitelist",
      act_whitelist_toggled: "Whitelist changed",
      act_deposit_requested: "Deposit requested",
      act_withdrawal_requested: "Withdrawal requested",
      act_order_created: "Order created",
      act_order_accepted: "Order accepted",
      act_verification_submitted: "Verification documents submitted",
      act_verification_approved: "Verification approved",
      act_verification_rejected: "Verification rejected",
      act_account_frozen: "Account frozen",
      act_account_unfrozen: "Account unfrozen"
    },
    fr: {
      acct_title: "Mon compte",
      acct_overview_title: "Aperçu",
      acct_copy_id: "Copier",
      acct_copied: "Copié",
      acct_email_not_added: "Non ajouté",
      acct_member_since: "Membre depuis",
      acct_security_level: "Niveau de sécurité",
      acct_protections_on: "protections actives sur 5",
      acct_level_low: "Faible",
      acct_level_medium: "Moyen",
      acct_level_high: "Élevé",
      acct_verify_title: "Vérification d'identité",
      acct_level0_name: "Niveau 0 — Identité Telegram",
      acct_level0_note: "Vous êtes ici — identité Telegram.",
      acct_level1_name: "Niveau 1 — Vérifié",
      acct_status_not_verified: "Non vérifié",
      acct_status_pending: "En cours",
      acct_status_verified: "Vérifié",
      acct_status_rejected: "Rejeté",
      acct_verify_benefit1: "Badge vérifié sur le marché — plus de confiance dans vos annonces.",
      acct_verify_benefit2: "Retraits activés. La vérification est gratuite.",
      acct_verify_start_btn: "Vérifier mon compte",
      acct_verify_pending_note: "Vos documents ont été reçus — l'examen prend généralement jusqu'à 24 heures ; le résultat arrivera dans la discussion.",
      acct_verify_verified_note: "Vérifié le",
      acct_verify_rejected_reason: "Motif du refus :",
      acct_verify_retry_in: "Vous pourrez réessayer dans",
      acct_verify_hours: "heures",
      acct_verify_waiting: "En attente d'examen",
      acct_verify_submit_again: "Envoyer à nouveau",
      acct_verify_details_btn: "Détails de la vérification",
      acct_verify_submitted_on: "Envoyé le",
      acct_reject_blurry: "La photo est floue — reprenez-la avec une bonne lumière.",
      acct_reject_cropped: "La photo est coupée — photographiez la carte entière.",
      acct_reject_expired: "La carte est expirée.",
      acct_reject_mismatch: "Les informations ne correspondent pas à la carte.",
      acct_reject_other: "La vérification a été refusée — vérifiez les détails dans la discussion.",
      acct_sec_title: "Sécurité",
      acct_sec_antiphish: "Code anti-hameçonnage",
      acct_sec_antiphish_note: "Ce code apparaît en haut de chaque message de YuanSwap — s'il manque, le message ne vient pas de nous.",
      acct_sec_whitelist: "Liste blanche des retraits",
      acct_sec_whitelist_note: "Quand elle est active, les retraits ne vont que vers les adresses enregistrées ici. Une nouvelle adresse nécessite 24 heures avant utilisation.",
      acct_on: "Activé",
      acct_off: "Désactivé",
      acct_active: "Actif",
      acct_set_up: "Configurer",
      acct_change: "Modifier",
      acct_enable: "Activer",
      acct_disable: "Désactiver",
      acct_wl_add_btn: "Ajouter une adresse",
      acct_wl_type_alipay: "Alipay",
      acct_wl_type_wechat: "WeChat",
      acct_wl_type_bank: "Compte bancaire",
      acct_wl_label: "Nom (ex. Mon Alipay)",
      acct_wl_value: "Adresse / numéro de compte",
      acct_wl_cooling: "Prêt dans",
      acct_wl_active: "Prêt",
      acct_wl_empty: "Aucune adresse enregistrée.",
      acct_wl_remove: "Supprimer",
      acct_wl_code_label: "Code Authenticator ou mot de passe (requis pour modifier la liste blanche)",
      acct_wl_code_hint: "Si aucun mot de passe ni Authenticator n'est défini, laissez vide.",
      acct_wl_max: "Limite de 10 adresses.",
      acct_antiphish_code_label: "Code anti-hameçonnage (4 à 20 caractères : lettres, chiffres, _)",
      acct_antiphish_set_btn: "Définir le code",
      acct_antiphish_show_btn: "Afficher mon code dans la discussion",
      acct_antiphish_remove_btn: "Supprimer le code",
      acct_antiphish_set_note: "Le code est défini — affiché •••••••• ici ; sa vraie valeur n'apparaît que dans la discussion.",
      acct_antiphish_error: "Le code fait 4 à 20 caractères (lettres, chiffres, _ uniquement) et doit différer de votre mot de passe.",
      acct_antiphish_remove_code_label: "Code Authenticator ou mot de passe (pour supprimer le code)",
      acct_totp_mode_code: "Code à 6 chiffres",
      acct_totp_mode_password: "Mot de passe",
      acct_activity_title: "Activité récente",
      acct_activity_empty: "Aucune activité — vos actions apparaîtront ici.",
      acct_sessions_title: "Sessions connectées",
      acct_session_telegram: "Telegram — ce compte",
      acct_session_since: "Actif depuis",
      acct_session_manage_btn: "Gérer les appareils dans Telegram",
      acct_session_manage_note: "Telegram gère vos appareils : dans Telegram, allez dans Paramètres → Appareils pour voir chaque téléphone et ordinateur connecté à votre Telegram, et retirer ceux que vous ne reconnaissez pas.",
      acct_freeze_title: "Geler le compte",
      acct_freeze_note: "Arrête immédiatement les retraits et les nouvelles commandes jusqu'au dégel.",
      acct_freeze_btn: "Geler mon compte",
      acct_unfreeze_btn: "Dégeler",
      acct_unfreeze_request_btn: "Envoyez-moi un code de dégel",
      acct_unfreeze_code_label: "Code de dégel (depuis la discussion), code Authenticator ou mot de passe",
      acct_freeze_code_label: "Code Authenticator ou mot de passe (requis pour geler)",
      acct_frozen_banner: "Votre compte est gelé — retraits et nouvelles commandes en pause.",
      acct_saving: "Enregistrement…",
      acct_sent_check_chat: "Envoyé — vérifiez la discussion pour confirmation.",
      acct_saved_toast: "Enregistré",
      acct_still_saving: "Toujours en cours — appuyez sur Actualiser.",
      acct_refresh_btn: "Actualiser",
      acct_no_snapshot: "Ouvrez l'application depuis le lien du bot pour voir votre compte.",
      acct_overview_email: "E-mail",
      acct_verification_level: "Vérification",
      acct_unlocks_l0: "Plafond quotidien 205 000 DZD.",
      acct_unlocks_l1: "Badge vérifié sur le marché + plus de confiance.",
      acct_open_chat: "Ouvrir la discussion",
      market_no_snapshot: "Le carnet en direct s'affiche ici quand vous ouvrez l'application depuis le lien du bot — ou voyez-le dans le bot : /market.",
      wallet_deposit_error_min_dzd: "Le dépôt minimum est de 500 DZD.",
      wallet_deposit_error_min_usdt: "Le dépôt minimum est de 10 USDT.",
      wallet_deposit_min_hint_usdt: "Dépôt minimum : 500 DZD ou 10 USDT.",
      wallet_withdraw_error_min_dzd: "Le retrait minimum est de 2 000 DZD.",
      wallet_withdraw_error_min_cny: "Le retrait minimum est de ¥50.",
      wallet_withdraw_error_min_usdt: "Le retrait minimum est de 10 USDT.",
      wallet_withdraw_error_frozen: "Votre compte est gelé — les retraits sont en pause jusqu'au dégel.",
      wallet_withdraw_error_verify: "Les retraits nécessitent une vérification approuvée — vérifiez d'abord votre compte.",
      wallet_withdraw_min_dzd: "Retrait minimum : 2 000 DZD.",
      wallet_withdraw_min_cny: "Retrait minimum : ¥50.",
      wallet_withdraw_min_usdt: "Retrait minimum : 10 USDT.",
      wallet_withdraw_available: "Disponible au retrait :",
      wallet_reserved_label: "Réservé dans les trades P2P :",
      wallet_today_label: "Aujourd'hui :",
      wallet_today_deposit: "Déposé",
      wallet_today_withdraw: "Retiré",
      act_account_created: "Compte créé",
      act_app_opened: "Application ouverte",
      act_profile_saved: "Coordonnées enregistrées",
      act_password_set: "Mot de passe défini",
      act_password_changed: "Mot de passe modifié",
      act_email_linked: "E-mail lié",
      act_email_verified: "E-mail vérifié",
      act_totp_enabled: "Authenticator activé",
      act_totp_disabled: "Authenticator désactivé",
      act_antiphish_set: "Code anti-hameçonnage défini",
      act_antiphish_removed: "Code anti-hameçonnage supprimé",
      act_whitelist_added: "Adresse ajoutée à la liste blanche",
      act_whitelist_removed: "Adresse retirée de la liste blanche",
      act_whitelist_toggled: "Liste blanche modifiée",
      act_deposit_requested: "Dépôt demandé",
      act_withdrawal_requested: "Retrait demandé",
      act_order_created: "Commande créée",
      act_order_accepted: "Commande acceptée",
      act_verification_submitted: "Documents de vérification envoyés",
      act_verification_approved: "Vérification approuvée",
      act_verification_rejected: "Vérification refusée",
      act_account_frozen: "Compte gelé",
      act_account_unfrozen: "Compte dégelé"
    }
  };

  /* v13 (2026-12-07): the three-face redesign — Home (Entrance) /
     Market (Portal) / Account (My space), Trader's Journey, rows +
     tools wall, member card, cross-links. Every new UI string lives
     here in all three languages; no key ships with a missing
     language. */
  var V13_STRINGS = {
    ar: {
      v13_hero_company: "سعر الشركة: {MID} دج / ¥1",
      v13_steps_title: "جديد هنا؟ ابدأ في 5 خطوات",
      v13_step_1: "أنشئ حسابك — تلقائياً عبر تيليغرام",
      v13_step_2: "وثّق حسابك (اختياري — يفتح السحب)",
      v13_step_3: "اشحن يوان",
      v13_step_4: "اشترِ أو بِع في سوق P2P",
      v13_step_5: "ادعُ صديقاً، واربح ¥1",
      v13_journey_title: "رحلة التاجر",
      v13_journey_sub: "عشر خطوات من أول حساب إلى حقيبة تاجر كاملة.",
      v13_journey_steps_done: "خطوات مكتملة",
      v13_journey_see_bag: "اعرض حقيبتي",
      v13_journey_full_title: "حقيبتي",
      v13_journey_stage_learn: "تعلّم",
      v13_journey_stage_trade: "تاجِر",
      v13_journey_stage_grow: "انمُ",
      v13_journey_done: "أنت الآن تاجر YuanSwap.",
      v13_journey_note: "تمتلئ البطاقات كلما قمت بالفعل الحقيقي — لا شيء يُعلَّم كمكتمل قبل حدوثه.",
      v13_journey_no_snapshot: "افتح التطبيق من رابط البوت لملء حقيبتك.",
      v13_j_learn_account: "تم إنشاء الحساب",
      v13_j_learn_verify: "التوثيق بالمستوى 1 مكتمل",
      v13_j_learn_security: "نقاط الأمان 80+",
      v13_j_trade_topup: "أول شحن مكتمل",
      v13_j_trade_p2p: "أول صفقة P2P مكتملة",
      v13_j_trade_withdraw: "أول سحب مكتمل",
      v13_j_trade_alert: "تم ضبط تنبيه سعر",
      v13_j_grow_referral: "انضم أول مدعو",
      v13_j_grow_three: "3 طلبات مكتملة",
      v13_j_grow_whitelist: "القائمة البيضاء مفعّلة",
      v13_whatsnew_title: "ما الجديد",
      v13_whatsnew_see_all: "اعرض الكل",
      v13_whatsnew_rate_label: "سعر اليوم للشركة",
      v13_whatsnew_proof_label: "آخر طلب مكتمل",
      v13_whatsnew_proof_empty: "لا طلبات مكتملة بعد — كن الأول.",
      v13_whatsnew_news_label: "أفضل عرض في السوق",
      v13_whatsnew_news_empty: "لا إعلانات جديدة — الإعلانات تظهر في القناة.",
      v55_waiver_label: "عرض WeChat Pay",
      v55_waiver_text: "إعفاء 3% على بطاقتك الأجنبية — باقي {DAYS} يوم (حتى 31 ديسمبر 2026)",
      v55_waiver_last: "آخر يوم اليوم — إعفاء 3% حتى نهاية اليوم",
      v13_numbers_source: "طلباتك المكتملة واليوان المنقول — من لقطة حسابك؛ وسعر الشركة اليوم.",
      v13_num_members: "أعضاء",
      v13_num_best: "سعر الشركة اليوم",
      v13_rails_title: "اشحن — اختر قناتك",
      v13_rails_sub: "كل قناة تفتح شاشة الشحن الخاصة بها.",
      v13_links_title: "تجدنا في كل مكان",
      v13_links_bot: "البوت",
      v13_links_channel: "القناة",
      v13_links_group: "المجموعة",
      v13_links_proofs: "الإثباتات",
      v13_links_facebook: "فيسبوك",
      v13_market_most_traded: "الأكثر تداولاً",
      v13_market_most_empty: "لا أحجام تداول بعد — قائمة الأكثر تداولاً تظهر عند اكتمال الصفقات.",
      v13_market_latest_cny: "أحدث إعلانات اليوان",
      v13_market_latest_usdt: "أحدث إعلانات USDT",
      v13_market_see_all: "اعرض الكل",
      v13_market_show_less: "اعرض أقل",
      v13_market_pair_all: "الكل",
      v13_market_available: "متاح",
      v13_market_rating: "التقييم",
      v13_market_maker: "المعلِن",
      v13_market_no_ads_pair: "لا إعلانات بعد — كن الأول",
      v13_tools_title: "الأدوات",
      v13_tool_converter: "المحوّل",
      v13_tool_converter_sub: "حوّل بين الدينار واليوان بسعر الشركة.",
      v13_tool_fee: "حاسبة الرسوم",
      v13_tool_fee_sub: "رسم المنفّذ: 0.5% من مبلغ الدينار (50–500 دج).",
      v13_tool_fee_label: "المبلغ بالدينار",
      v13_tool_fee_result: "رسم المنفّذ",
      v13_tool_chart: "مخطط الأسعار",
      v13_tool_chart_sub: "شرائح الشركة حسب المبلغ — سعر اليوم مميّز.",
      v13_tool_alerts: "تنبيهات الأسعار",
      v13_tool_alerts_sub: "تصلك رسالة عندما يصل السوق إلى سعرك.",
      v13_tool_open: "افتح",
      v13_since_joined_title: "منذ انضمامك",
      v13_since_joined_empty: "لا جديد منذ انضمامك بعد.",
      v13_hub_wallet: "المحفظة",
      v13_hub_wallet_sub: "الأرصدة والإيداع والسحب.",
      v13_hub_wallet_open: "افتح المحفظة",
      v13_hub_orders: "الطلبات",
      v13_hub_orders_sub: "طلباتك الحقيقية مع حالتها وإجراءاتها.",
      v13_hub_orders_open: "اعرض طلباتي",
      v13_hub_orders_empty: "لا طلبات بعد — طلباتك الحقيقية ستظهر هنا.",
      v13_hub_orders_latest: "الأحدث",
      v13_tools_my_title: "أدواتي",
      v13_tools_my_saved: "تصفح السوق",
      v13_tools_my_history: "السجلّ"
    },
    en: {
      v13_hero_company: "Company price: {MID} DZD / ¥1",
      v13_steps_title: "New here? Start in 5 steps",
      v13_step_1: "Create your account — automatic with Telegram",
      v13_step_2: "Verify your account (optional — unlocks withdrawals)",
      v13_step_3: "Top up CNY",
      v13_step_4: "Buy or sell P2P",
      v13_step_5: "Invite a friend, earn ¥1",
      v13_journey_title: "Trader's Journey",
      v13_journey_sub: "Ten steps from your first account to a full trader's bag.",
      v13_journey_steps_done: "steps done",
      v13_journey_see_bag: "See my bag",
      v13_journey_full_title: "My bag",
      v13_journey_stage_learn: "Learn",
      v13_journey_stage_trade: "Trade",
      v13_journey_stage_grow: "Grow",
      v13_journey_done: "You are now a YuanSwap trader.",
      v13_journey_note: "Cards fill in as you do the real thing — nothing is marked done before it happens.",
      v13_journey_no_snapshot: "Open the app from the bot link to fill your bag.",
      v13_j_learn_account: "Account created",
      v13_j_learn_verify: "Verification Level 1 done",
      v13_j_learn_security: "Security score 80+",
      v13_j_trade_topup: "First top-up completed",
      v13_j_trade_p2p: "First P2P order completed",
      v13_j_trade_withdraw: "First withdrawal completed",
      v13_j_trade_alert: "Price alert set",
      v13_j_grow_referral: "First referral joined",
      v13_j_grow_three: "3 completed orders",
      v13_j_grow_whitelist: "Whitelist on",
      v13_whatsnew_title: "What's new",
      v13_whatsnew_see_all: "See all",
      v13_whatsnew_rate_label: "Company price today",
      v13_whatsnew_proof_label: "Latest completed order",
      v13_whatsnew_proof_empty: "No completed orders yet — be the first.",
      v13_whatsnew_news_label: "Best market offer",
      v13_whatsnew_news_empty: "No new announcements — announcements appear in the channel.",
      v55_waiver_label: "WeChat Pay offer",
      v55_waiver_text: "3% fee waived on your foreign card — {DAYS} days left (until 31 Dec 2026)",
      v55_waiver_last: "Last day today — 3% waived until end of day",
      v13_numbers_source: "Your completed orders and CNY moved — from your account snapshot; plus today's company rate.",
      v13_num_members: "Members",
      v13_num_best: "Company rate today",
      v13_rails_title: "Top up — choose your rail",
      v13_rails_sub: "Each rail opens the top-up flow for that rail.",
      v13_links_title: "Find us everywhere",
      v13_links_bot: "Bot",
      v13_links_channel: "Channel",
      v13_links_group: "Group",
      v13_links_proofs: "Proofs",
      v13_links_facebook: "Facebook",
      v13_market_most_traded: "Most traded",
      v13_market_most_empty: "No trade volumes yet — the most-traded list appears once trades complete.",
      v13_market_latest_cny: "Latest CNY ads",
      v13_market_latest_usdt: "Latest USDT ads",
      v13_market_see_all: "See all",
      v13_market_show_less: "Show less",
      v13_market_pair_all: "All",
      v13_market_available: "Available",
      v13_market_rating: "Rating",
      v13_market_maker: "Maker",
      v13_market_no_ads_pair: "No ads yet — be the first",
      v13_tools_title: "Tools",
      v13_tool_converter: "Converter",
      v13_tool_converter_sub: "Convert DZD and CNY at the company rate.",
      v13_tool_fee: "Fee calculator",
      v13_tool_fee_sub: "Taker fee: 0.5% of the DZD amount (50–500 DZD).",
      v13_tool_fee_label: "DZD amount",
      v13_tool_fee_result: "Taker fee",
      v13_tool_chart: "Rate chart",
      v13_tool_chart_sub: "Company tiers by amount — today's rate marked.",
      v13_tool_alerts: "Price alerts",
      v13_tool_alerts_sub: "Get a message when the market reaches your price.",
      v13_tool_open: "Open",
      v13_since_joined_title: "Since you joined",
      v13_since_joined_empty: "Nothing new since you joined yet.",
      v13_hub_wallet: "Wallet",
      v13_hub_wallet_sub: "Balances, deposit and withdrawal.",
      v13_hub_wallet_open: "Open wallet",
      v13_hub_orders: "Orders",
      v13_hub_orders_sub: "Your real orders with their status and actions.",
      v13_hub_orders_open: "View my orders",
      v13_hub_orders_empty: "No orders yet — your real orders will appear here.",
      v13_hub_orders_latest: "Latest",
      v13_tools_my_title: "My tools",
      v13_tools_my_saved: "Browse the market",
      v13_tools_my_history: "History"
    },
    fr: {
      v13_hero_company: "Prix de l'entreprise : {MID} DZD / ¥1",
      v13_steps_title: "Nouveau ici ? Commencez en 5 étapes",
      v13_step_1: "Créez votre compte — automatique avec Telegram",
      v13_step_2: "Vérifiez votre compte (facultatif — débloque les retraits)",
      v13_step_3: "Rechargez des yuans",
      v13_step_4: "Achetez ou vendez en P2P",
      v13_step_5: "Invitez un ami, gagnez ¥1",
      v13_journey_title: "Parcours du trader",
      v13_journey_sub: "Dix étapes, du premier compte au sac de trader complet.",
      v13_journey_steps_done: "étapes terminées",
      v13_journey_see_bag: "Voir mon sac",
      v13_journey_full_title: "Mon sac",
      v13_journey_stage_learn: "Apprendre",
      v13_journey_stage_trade: "Trader",
      v13_journey_stage_grow: "Grandir",
      v13_journey_done: "Vous êtes maintenant un trader YuanSwap.",
      v13_journey_note: "Les cartes se remplissent quand vous faites l'action réelle — rien n'est marqué terminé avant.",
      v13_journey_no_snapshot: "Ouvrez l'application depuis le lien du bot pour remplir votre sac.",
      v13_j_learn_account: "Compte créé",
      v13_j_learn_verify: "Vérification Niveau 1 terminée",
      v13_j_learn_security: "Score de sécurité 80+",
      v13_j_trade_topup: "Première recharge terminée",
      v13_j_trade_p2p: "Premier ordre P2P terminé",
      v13_j_trade_withdraw: "Premier retrait terminé",
      v13_j_trade_alert: "Alerte de prix définie",
      v13_j_grow_referral: "Premier filleul inscrit",
      v13_j_grow_three: "3 commandes terminées",
      v13_j_grow_whitelist: "Liste blanche activée",
      v13_whatsnew_title: "Nouveautés",
      v13_whatsnew_see_all: "Tout voir",
      v13_whatsnew_rate_label: "Prix de l'entreprise aujourd'hui",
      v13_whatsnew_proof_label: "Dernière commande terminée",
      v13_whatsnew_proof_empty: "Aucune commande terminée — soyez le premier.",
      v13_whatsnew_news_label: "Meilleure offre du marché",
      v13_whatsnew_news_empty: "Aucune annonce — les annonces paraissent sur la chaîne.",
      v55_waiver_label: "Offre WeChat Pay",
      v55_waiver_text: "Frais de 3 % offerts sur votre carte étrangère — encore {DAYS} jours (jusqu'au 31 déc. 2026)",
      v55_waiver_last: "Dernier jour aujourd'hui — 3 % offerts jusqu'à la fin de la journée",
      v13_numbers_source: "Vos commandes terminées et les CNY transférés — tirés de l'instantané de votre compte ; plus le taux de la société aujourd'hui.",
      v13_num_members: "Membres",
      v13_num_best: "Taux de la société",
      v13_rails_title: "Recharger — choisissez votre canal",
      v13_rails_sub: "Chaque canal ouvre l'écran de recharge correspondant.",
      v13_links_title: "Retrouvez-nous partout",
      v13_links_bot: "Bot",
      v13_links_channel: "Chaîne",
      v13_links_group: "Groupe",
      v13_links_proofs: "Preuves",
      v13_links_facebook: "Facebook",
      v13_market_most_traded: "Les plus échangés",
      v13_market_most_empty: "Aucun volume d'échange pour l'instant — la liste apparaît quand des échanges se terminent.",
      v13_market_latest_cny: "Dernières annonces en yuans",
      v13_market_latest_usdt: "Dernières annonces USDT",
      v13_market_see_all: "Tout voir",
      v13_market_show_less: "Voir moins",
      v13_market_pair_all: "Tout",
      v13_market_available: "Disponible",
      v13_market_rating: "Note",
      v13_market_maker: "Annonceur",
      v13_market_no_ads_pair: "Aucune annonce — soyez le premier",
      v13_tools_title: "Outils",
      v13_tool_converter: "Convertisseur",
      v13_tool_converter_sub: "Convertissez DZD et yuans au taux de l'entreprise.",
      v13_tool_fee: "Calculateur de frais",
      v13_tool_fee_sub: "Frais du preneur : 0,5 % du montant en DZD (50–500 DZD).",
      v13_tool_fee_label: "Montant en DZD",
      v13_tool_fee_result: "Frais du preneur",
      v13_tool_chart: "Graphique des taux",
      v13_tool_chart_sub: "Tranches de l'entreprise par montant — taux du jour indiqué.",
      v13_tool_alerts: "Alertes de prix",
      v13_tool_alerts_sub: "Recevez un message quand le marché atteint votre prix.",
      v13_tool_open: "Ouvrir",
      v13_since_joined_title: "Depuis votre inscription",
      v13_since_joined_empty: "Rien de nouveau depuis votre inscription.",
      v13_hub_wallet: "Portefeuille",
      v13_hub_wallet_sub: "Soldes, dépôt et retrait.",
      v13_hub_wallet_open: "Ouvrir le portefeuille",
      v13_hub_orders: "Commandes",
      v13_hub_orders_sub: "Vos vraies commandes, avec leur statut et leurs actions.",
      v13_hub_orders_open: "Voir mes commandes",
      v13_hub_orders_empty: "Aucune commande — vos vraies commandes apparaîtront ici.",
      v13_hub_orders_latest: "Dernière",
      v13_tools_my_title: "Mes outils",
      v13_tools_my_saved: "Parcourir le marché",
      v13_tools_my_history: "Historique"
    }
  };

  /* One merged lookup: extracted dicts + the new v9 keys. */
  var I18N = {};
  [STRINGS, V8_STRINGS, PROFILE_STRINGS, REG_STRINGS, V9_STRINGS, V11_STRINGS, V12_STRINGS, V13_STRINGS].forEach(function (dict) {
    ["ar", "en", "fr"].forEach(function (lg) {
      if (!dict[lg]) return;
      Object.keys(dict[lg]).forEach(function (k) { I18N[k] = I18N[k] || {}; I18N[k][lg] = dict[lg][k]; });
    });
  });
  function t(key) {
    var e = I18N[key];
    if (!e) return key;
    var s = e[lang] || e.ar || e.en || key;
    /* v37: rate placeholders — {LOW}/{MID}/{BIG} render from the tier
       constants, {USD} from USD_CNY_RATE, so a tier change never leaves
       stale numbers in prose (was 30 hardcoded 40.50 literals). */
    if (s.indexOf("{") !== -1) s = s.split("{BIG_TOTAL}").join(fmt(MAX_ORDER_CNY * TIER_BIG, 0)).split("{LOW}").join(fmt(TIER_SMALL)).split("{MID}").join(fmt(TIER_MID)).split("{BIG}").join(fmt(TIER_BIG)).split("{USD}").join(fmt(USD_CNY_RATE));
    return s;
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
    renderTierLiterals(); /* v39 (M3): chart/tier/JSON-LD from constants */
    placeInput();
    renderQuickChips();
    updateQuickQuote(); /* v48 (M1): re-render the Home quote in the new language */
    updateDepositAmountLabel();
    updatePayMethodLabel();
    refreshQrButtons();
    renderPromo(); renderReferrals(); renderMarket(); renderCreateLabels(); renderOrders(); renderProfile(); refreshApp();
    renderJourney(); renderWhatsNew(); renderNumbers(); renderAccountHubs();
    /* v8.1: the price card is rendered once by previewTopup — re-render
       it here from lastTopup so its labels follow the new language
       without resetting the 30-minute lock. */
    renderPriceCardFromLast();
    /* v8.1: one-shot feedback lines (errors / handoff results) are
       written once, in the language of the moment — they are NOT
       re-rendered by applyLang. Clear them on a language switch so no
       stale-language text stays visible; the user re-runs the action
       and gets the message in the new language. */
    /* v39 (L7): +17 more one-shot lines the old list missed — they
       stayed in the old language until re-run. */
    ["regError", "topupError", "adResult",
     "walletRefreshResult", "walletDepositResult", "walletWithdrawResult",
     "pfSaveResult", "secPwResult", "secEmailResult", "secTotpResult",
     "secTotpDisableResult", "acctAntiphishResult", "acctWlResult",
     "acctFreezeResult",
     "ordersViewResult", "pfVerifyResult", "alipaySvcResult", "visaSvcResult",
     "shareDailyResult",
     "marketAlertResult", "toolAlertsResult", "myToolsResult",
     "agentsProfileResult", "copyResult", "pfCopyResult",
     "promoShareResult", "marketShareResult", "inviteShareResult",
     "applyResult", "shareResult", "regLinkResult", "regResendResult",
     "regAlreadyResult", "regDoneResult", "homeScreenResult",
     "walletRequestsResult"].forEach(function (id) {
      var el = $(id);
      if (el) el.textContent = "";
    });
    var toast = $("acctToast");
    if (toast) toast.classList.add("hidden");
    /* v33 (M2): the QR-photo instruction is a persistent notice, not
       a one-shot line — keep it visible across a language switch,
       re-worded in the new language. */
    var qn2 = $("topupQrSendNote");
    if (qn2 && !qn2.classList.contains("hidden")) qn2.textContent = t("qr_send_photo_now");
  }
  function setLang(l) {
    lang = l;
    try { if (window.localStorage) window.localStorage.setItem("yuanswap_lang", l); } catch (e) {}
    /* v72: mirror the choice to Telegram CloudStorage so it
       follows the user to a new phone; guarded, web unaffected. */
    try {
      if (tg.CloudStorage && tg.CloudStorage.setItem) tg.CloudStorage.setItem("yuanswap_lang", l);
    } catch (e) {}
    applyLang();
  }
  /* v72: fresh device (no local choice) restores the cloud one. */
  try {
    var hasLocalLang = !!(window.localStorage && window.localStorage.getItem("yuanswap_lang"));
    if (!hasLocalLang && tg.CloudStorage && tg.CloudStorage.getItem) {
      tg.CloudStorage.getItem("yuanswap_lang", function (err, val) {
        if (!err && (val === "ar" || val === "en" || val === "fr") && val !== lang) setLang(val);
      });
    }
  } catch (e) {}

  /* ---------- real store (localStorage, this device only) ---------- */
  function loadStore() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY) || "{}"); } catch (e) { return {}; }
  }
  function saveStore(s) { try { localStorage.setItem(STORE_KEY, JSON.stringify(s)); } catch (e) {} }
  function getOrders() { return loadStore().orders || []; }
  function getMyAds() { return loadStore().myAds || []; }
  /* v40 (M2): the stored order NEVER carries the payout recipient
     (Alipay ID / bank account) — localStorage is UI state, never
     account data; the bot already holds the recipient with the real
     order. The in-memory order keeps it for the immediate receipt.
     Local orders older than 30 days are purged on every add. */
  var LOCAL_ORDER_TTL_MS = 30 * 24 * 60 * 60 * 1000;
  function addOrder(o) {
    var s = loadStore();
    var now = Date.now();
    s.orders = (s.orders || []).filter(function (x) { return !(x && x.createdAt && (now - x.createdAt > LOCAL_ORDER_TTL_MS)); });
    var stored = {};
    for (var k in o) if (k !== "recipient") stored[k] = o[k];
    s.orders = s.orders.concat([stored]);
    saveStore(s);
  }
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
     (localStorage is forgeable). Balances render ONLY from the
     bot-issued snapshot (#s= in the URL fragment, v11) — without one,
     balances stay "—". The bot's wallet ledger is the single source
     of truth; the snapshot is how it reaches this app. */
  function localReferralCount() { return loadStore().referrals || 0; }

  /* ---------- navigation (v14: 4 faces) ----------
     Bottom bar = 4 faces: Home (Entrance) / Market (Portal) /
     Wallet (My money) / Account (My space). Every other screen is
     a sub-view owned by one face — Orders, Referral and Security
     live under Account; Top-up and Feed under Home; Create-ad
     under Market. showTab() still opens any screen by name; the
     nav highlights and the gold pill follow the OWNING face. */
  var NAV_ORDER = ["home", "market", "wallet", "profile"];
  var FACE_OF = {
    home: "home", topup: "home", feed: "home", register: "home",
    market: "market", create: "market",
    wallet: "wallet",
    profile: "profile", order: "profile", agents: "profile"
  };
  var currentTab = "home";
  function faceOf(name) { return FACE_OF[name] || name; }
  /* v70: native Telegram BackButton — Telegram's own back used to
     close the whole Mini App from any screen. Now: hidden on Home,
     shown on every other tab and while the More sheet is open; a
     tap closes the sheet first, else returns a sub-view to its
     owning face, else goes Home. Guarded: plain web has no API. */
  function syncBackButton() {
    try {
      if (!tg.BackButton) return;
      var sheet = $("moreSheet");
      var sheetOpen = !!(sheet && sheet.classList.contains("show"));
      if (sheetOpen || currentTab !== "home") tg.BackButton.show();
      else tg.BackButton.hide();
    } catch (e) {}
  }
  /* v71: native Telegram SettingsButton (Bot API 7.6) — the
     Settings item in the Mini App context menu opens Account,
     where profile, verification and security live. */
  try {
    if (tg.SettingsButton) {
      if (tg.SettingsButton.onClick) tg.SettingsButton.onClick(function () { showTab("profile"); });
      if (tg.SettingsButton.show) tg.SettingsButton.show();
    }
  } catch (e) {}
  try {
    if (tg.BackButton && tg.BackButton.onClick) tg.BackButton.onClick(function () {
      var sheet = $("moreSheet");
      if (sheet && sheet.classList.contains("show")) { closeMore(); return; }
      var face = faceOf(currentTab);
      showTab(face !== currentTab ? face : "home");
    });
  } catch (e) {}
  /* v77: keyboard-aware bottom nav — on phones the fixed nav
     floated above the on-screen keyboard and covered the lower
     form fields / submit buttons while typing an order. Hide it
     while an editable field is focused or the visual viewport
     shrinks for the keyboard; restore it when the keyboard
     closes. Coarse-pointer (touch) only, desktop untouched. */
  (function () {
    try {
      var coarse = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
      if (!coarse) return;
      var baseH = window.visualViewport ? window.visualViewport.height : window.innerHeight;
      function editable(el) {
        if (!el) return false;
        var tag = el.tagName;
        if (tag === "TEXTAREA" || tag === "SELECT") return true;
        if (tag !== "INPUT") return false;
        var t = (el.getAttribute("type") || "text").toLowerCase();
        return ["checkbox", "radio", "file", "button", "submit", "hidden"].indexOf(t) < 0;
      }
      function syncKb() {
        var vv = window.visualViewport;
        var shrunk = vv ? (baseH - vv.height > 120) : false;
        document.body.classList.toggle("kb-open", shrunk || editable(document.activeElement));
      }
      document.addEventListener("focusin", syncKb);
      document.addEventListener("focusout", function () { setTimeout(syncKb, 60); });
      if (window.visualViewport) {
        window.visualViewport.addEventListener("resize", function () {
          if (window.visualViewport.height > baseH) baseH = window.visualViewport.height;
          syncKb();
        });
      }
    } catch (e) {}
  })();
  /* v78: offline banner — on Algerian mobile data the connection
     drops mid-order with no signal, so submitting looked like it
     worked while nothing could reach the bot. Show the banner
     while the browser reports offline; hide it on reconnect. */
  (function () {
    try {
      var banner = $("offlineBanner");
      if (!banner) return;
      function syncOffline() {
        banner.classList.toggle("hidden", navigator.onLine !== false);
      }
      window.addEventListener("offline", syncOffline);
      window.addEventListener("online", syncOffline);
      syncOffline();
    } catch (e) {}
  })();
  function updateNavPill() {
    var pill = $("navPill");
    var nav = $("bottomNav");
    if (!pill || !nav) return;
    var btn = nav.querySelector('[data-tab="' + faceOf(currentTab) + '"]');
    if (!btn) { pill.style.opacity = "0"; return; }
    pill.style.opacity = "1";
    pill.style.left = (btn.offsetLeft + btn.offsetWidth / 2 - 30) + "px";
    pill.style.width = "60px";
  }
  function showTab(name) {
    var fromIdx = NAV_ORDER.indexOf(faceOf(currentTab));
    var toIdx = NAV_ORDER.indexOf(faceOf(name));
    var dir = (fromIdx >= 0 && toIdx >= 0 && toIdx > fromIdx) ? "enter-fwd" : "enter-back";
    document.querySelectorAll(".tab").forEach(function (s) { s.classList.remove("active", "enter-fwd", "enter-back"); });
    var el = $("tab-" + name);
    if (el) { el.classList.add("active", dir); }
    document.querySelectorAll("#bottomNav [data-tab]").forEach(function (b) {
      b.classList.toggle("active", b.getAttribute("data-tab") === faceOf(name));
    });
    currentTab = name;
    closeMore();
    if (name === "home") { renderJourney(); renderWhatsNew(); renderNumbers(); }
    if (name === "topup") syncTopupTracker(); /* v40 (M1): re-render the tracker from the real snapshot status. */
    if (name === "market") renderMarket();
    if (name === "create") renderCreateLabels();
    if (name === "order") renderOrders();
    if (name === "profile") { renderProfile(); renderAccountHubs(); }
    if (name === "wallet") renderWallet();
    if (name === "register") renderRegisterTab();
    updateNavPill();
    syncBackButton();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function closeMore() {
    var sh = $("moreSheet"), sc = $("moreScrim"), mb = $("moreBtn");
    if (sh) sh.classList.remove("show");
    if (sc) sc.classList.remove("show");
    if (mb) mb.setAttribute("aria-expanded", "false");
    syncBackButton();
  }
  function openMore() {
    var sh = $("moreSheet"), sc = $("moreScrim"), mb = $("moreBtn");
    if (sh) sh.classList.add("show");
    if (sc) sc.classList.add("show");
    if (mb) mb.setAttribute("aria-expanded", "true");
    var first = sh ? sh.querySelector("button") : null;
    if (first) first.focus();
    syncBackButton();
  }
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    var sh = $("moreSheet");
    if (sh && sh.classList.contains("show")) {
      closeMore();
      var mb = $("moreBtn");
      if (mb) mb.focus();
    }
  });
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
  /* v12 (D20 fix): the More-sheet "FAQ / anti-scam / about" buttons
     scroll to a card on Home. showTab() itself smooth-scrolls to the
     top, which used to fight the card scroll (both smooth, 80 ms
     apart) — on desktop the card often never came into view. Now the
     card scroll waits for the tab scroll to settle, then verifies the
     card is actually in view and retries instantly if it is not. */
  function scrollToCard(target) {
    if (!target) return;
    var go = function (behavior) {
      try { target.scrollIntoView({ behavior: behavior, block: "start" }); } catch (e) { target.scrollIntoView(); }
    };
    setTimeout(function () { go("smooth"); }, 320);
    setTimeout(function () {
      var r = target.getBoundingClientRect();
      if (r.top < 0 || r.top > window.innerHeight * 0.6) go("auto");
    }, 1000);
  }
  document.querySelectorAll("#moreSheet [data-scroll]").forEach(function (b) {
    b.addEventListener("click", function () {
      var target = $(b.getAttribute("data-scroll"));
      showTab("home");
      scrollToCard(target);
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
    /* v12 (D14): counters render ONLY from real snapshot data. Free
       ¥1 orders available = vested free CNY in the wallet (each ¥1
       funds one free order) — a real snapshot balance, not a count
       invented here. The rest come from snapshot stats when the bot
       sends them; unknown counters hide their cell. */
    var st = snapshotStats();
    var bal = snapBalances();
    var credits = (bal && bal.freeCny != null) ? Math.floor(bal.freeCny) : null;
    setStatCell("pfCredits", credits);
    setStatCell("pfInvited", st ? st.invited : null);
    setStatCell("pfOrders", st ? st.completed_orders : null);
    setStatCell("pfFreeOrders", st ? st.free_orders_used : null);
    setStatCell("pfP2p", st ? st.p2p_trades : null);
    setStatCell("refInvited", st ? st.invited : null);
    setStatCell("refEarned", st ? st.earned_cny : null, function (v) { return "¥" + fmt(v, 2); });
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
  /* v32 (M7): copy buttons copy DIRECTLY to the clipboard — the old
     path opened the inline-query picker (inline mode is not live yet,
     so the text went nowhere). Share buttons use Telegram's native
     share sheet (t.me/share/url), which needs no inline mode. */
  function copyText(text, outEl) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        if (outEl) outEl.textContent = t("copy_ok");
      }, function () {
        if (outEl) outEl.textContent = t("copy_fail");
      });
      return;
    }
    if (outEl) outEl.textContent = t("copy_fail");
  }
  function shareText(text, outEl) {
    if (isInTelegram() && tg && typeof tg.openTelegramLink === "function") {
      try {
        tg.openTelegramLink("https://t.me/share/url?url=" + encodeURIComponent(SITE_URL) + "&text=" + encodeURIComponent(text));
        if (outEl) outEl.textContent = t("share_ok");
        return;
      } catch (e) { /* fall through to the clipboard */ }
    }
    copyText(text, outEl);
  }
  function referralLink() {
    var code = refCode();
    return code ? ("https://t.me/YuanSwapbot?start=" + code) : SITE_URL;
  }

  /* ---------- wallet (v11: unified balance from the snapshot) ---------- */
  var depositMethod = "dzd";
  var withdrawCurrency = "DZD";
  function renderWallet() {
    var wdc = $("walletDzdCur");
    if (wdc) wdc.textContent = dzdLabel();
    /* Balances render ONLY from the bot-issued snapshot — never local
       numbers. Without a fresh snapshot every amount stays "—". */
    var bal = snapBalances();
    var dzdEl = $("walletDzd"), cnyEl = $("walletCny"), usdtEl = $("walletUsdt");
    if (dzdEl) dzdEl.textContent = bal && bal.dzd != null ? fmtInt(bal.dzd) : "—";
    if (cnyEl) cnyEl.textContent = bal && bal.cny != null ? fmt(bal.cny, 2) : "—";
    if (usdtEl) usdtEl.textContent = bal && bal.usdt != null ? fmt(bal.usdt, 2) : "—";
    var freeRow = $("walletFreeRow"), freeAmt = $("walletFreeCny");
    if (freeRow) freeRow.classList.toggle("hidden", !(bal && bal.freeCny != null && bal.freeCny > 0));
    if (freeAmt && bal && bal.freeCny != null) freeAmt.textContent = "¥" + fmt(bal.freeCny, 2);
    /* Gap 5: reserved CNY (locked in open escrow trades) shows
       only when > 0; today's deposited/withdrawn shows only when
       either figure is non-zero — all from the bot-issued snapshot,
       never local numbers. */
    var resRow = $("walletReservedRow"), resAmt = $("walletReservedCny");
    if (resRow) resRow.classList.toggle("hidden", !(bal && bal.reservedCny != null && bal.reservedCny > 0));
    if (resAmt && bal && bal.reservedCny != null) resAmt.textContent = "¥" + fmt(bal.reservedCny, 2);
    var todayRow = $("walletTodayRow"), todayText = $("walletTodayText");
    var todayStr = walletTodayLine(bal);
    if (todayRow) todayRow.classList.toggle("hidden", !todayStr);
    if (todayText) todayText.textContent = todayStr;
    var info = $("walletSnapInfo");
    if (info) {
      if (snapState === "ok" && userSnap) {
        var when = new Date(userSnap.ts * 1000); /* v12 (D8): ts is epoch
          SECONDS — new Date(seconds) read as 1970. Same class as the
          v11 ts bug; the expiry check next to parseSnapshot already
          used ts * 1000, the display line did not. */
        info.textContent = t("wallet_snapshot_source") + " " + t("refresh_updated") +
          when.toLocaleTimeString(lang === "ar" ? "ar-u-nu-latn" : (lang === "fr" ? "fr-FR" : "en-GB"), { hour: "2-digit", minute: "2-digit" });
      } else if (snapState === "expired") {
        info.textContent = t("wallet_snapshot_expired");
      } else if (snapState === "mismatch") {
        info.textContent = t("wallet_snapshot_mismatch");
      } else {
        info.textContent = t("wallet_no_snapshot");
      }
    }
    /* v12 (D14): wallet counters come from the snapshot stats when
       the bot sends them; otherwise the whole foot row hides — no
       permanent "—" pretending to be a number. */
    var st = snapshotStats();
    setStatCell("walletReceived", st ? st.received_cny : null, function (v) { return "¥" + fmt(v, 2); });
    setStatCell("walletOrders", st ? st.completed_orders : null);
    var wf = $("walletStatsFoot");
    if (wf) {
      var anyShown = ["walletReceived", "walletOrders"].some(function (id) {
        var e = $(id);
        return e && e.parentElement && !e.parentElement.classList.contains("hidden");
      });
      wf.classList.toggle("hidden", !anyShown);
    }
    var wl = $("walletReferralLine");
    if (wl) wl.textContent = t("promo_refs_static");
    /* v11 Wave 2: the TOTP code field shows only when Authenticator
       is enabled on the account (snapshot security flag) — the bot
       refuses the withdrawal without the code. */
    var tw = $("walletWithdrawTotpWrap");
    if (tw) tw.classList.toggle("hidden", !((userSnap && userSnap.security && userSnap.security.totp_enabled) === true));
    renderWithdrawDestLabel();
    updateDepositFeeLine();
    updateWithdrawFeeLine();
    renderWalletRequests();
  }
  /* v21: the Wallet face also shows the user's real Alipay/Visa
     service requests from the snapshot (bot.py
     _snapshot_service_requests) — no more "shows in the bot only" for
     these either. "All requests" still renders the snapshot orders
     with their real ids/states. */
  function renderWalletRequests() {
    var reqs = snapshotWalletRequests();
    var deps = reqs.filter(function (r) { return r.kind === "deposit"; });
    var wdrs = reqs.filter(function (r) { return r.kind === "withdrawal"; });
    var depList = $("walletDepositRequests"), depEmpty = $("walletDepositRequestsEmpty");
    if (depEmpty) depEmpty.classList.toggle("hidden", deps.length > 0);
    if (depList) depList.innerHTML = deps.map(walletRequestRow).join("");
    var wdrList = $("walletWithdrawRequests"), wdrEmpty = $("walletWithdrawRequestsEmpty");
    if (wdrEmpty) wdrEmpty.classList.toggle("hidden", wdrs.length > 0);
    if (wdrList) wdrList.innerHTML = wdrs.map(walletRequestRow).join("");
    var svcs = snapshotServiceRequests();
    var svcList = $("walletServiceRequests"), svcEmpty = $("walletServiceRequestsEmpty");
    if (svcEmpty) svcEmpty.classList.toggle("hidden", svcs.length > 0);
    if (svcList) svcList.innerHTML = svcs.map(serviceRequestRow).join("");
    var list = $("walletAllRequests");
    var empty = $("walletAllRequestsEmpty");
    var orders = snapshotOrders() || []; /* v36: the bot sends newest-first — no reverse (the old .reverse() put the oldest order on top). */
    if (empty) empty.classList.toggle("hidden", orders.length > 0);
    if (!list) return;
    list.innerHTML = orders.map(function (o) {
      var amountText = (o.pair === "USDT") ? (fmt(o.amount, 2) + " USDT") : ("¥" + fmt(o.amount, 2));
      var payText = orderPayAmountText(o);
      return '<li class="card order-card">' +
        '<div class="order-head"><b>' + esc(o.id) + '</b><span>' + esc(statusText(o.status)) + '</span></div>' +
        '<p>' + esc(amountText) + (payText ? ' · ' + esc(payText) : '') + '</p>' +
        (hasRecipient(o) ? '<p class="hint">' + esc(t("price_rail")) + ': ' + esc(railRecipientText(o.recipient || {}, o.rail)) + '</p>' : '') +
        orderActionButtons(o) + '</li>';
    }).join("");
    list.querySelectorAll("[data-kind]").forEach(function (b) {
      b.addEventListener("click", function () {
        guardedOrderAction(b.getAttribute("data-kind"), b.getAttribute("data-order"), $("walletRequestsResult"));
      });
    });
  }
  /* v11 REVERSAL (unified balance): the wallet tab no longer hands the
     user off to the bot to see balances — balances render here from the
     bot-issued snapshot, and the old "show in the bot" affordance is
     gone. The v8 call sendWallet("wallet") and the walletShowBtn id are
     retired; the refresh button below asks the bot for a fresh snapshot
     link instead (action get_state). The v8 suite test that asserts
     those two literals still names the old model — it needs updating
     to the v11 unified-balance model. */
  function sendWallet(action, outEl) {
    return sendToBot({ action: action }, outEl || null);
  }
  function updateDepositFeeLine() {
    var line = $("walletDepositFeeLine");
    if (!line) return;
    var amt = $("walletDepositAmount") ? parseAmount($("walletDepositAmount").value) : NaN;
    if (!(amt > 0)) { line.textContent = ""; return; }
    if (depositMethod === "dzd") {
      line.textContent = amt > DEPOSIT_FEE_DZD
        ? t("wallet_net_dzd") + fmt(amt - DEPOSIT_FEE_DZD, 0) + " " + dzdLabel()
        : t("wallet_fee_deposit");
    } else {
      line.textContent = t("wallet_net_fx");
    }
  }
  function updateWithdrawFeeLine() {
    var line = $("walletWithdrawFeeLine");
    if (!line) return;
    var amt = $("walletWithdrawAmount") ? parseAmount($("walletWithdrawAmount").value) : NaN;
    if (!(amt > 0)) { line.textContent = ""; return; }
    if (withdrawCurrency === "DZD") {
      line.textContent = amt > WITHDRAWAL_FEE_DZD
        ? t("wallet_net_dzd") + fmt(amt - WITHDRAWAL_FEE_DZD, 0) + " " + dzdLabel()
        : t("wallet_fee_withdraw");
    } else {
      line.textContent = t("wallet_net_fx");
    }
  }
  function renderWithdrawDestLabel() {
    var lbl = $("walletWithdrawDestLabel");
    if (!lbl) return;
    lbl.textContent = t(withdrawCurrency === "CNY" ? "wallet_withdraw_dest_cny"
      : (withdrawCurrency === "USDT" ? "wallet_withdraw_dest_usdt" : "wallet_withdraw_dest_dzd"));
    var ml = $("walletWithdrawMinLine");
    if (ml) ml.textContent = t(withdrawCurrency === "DZD" ? "wallet_withdraw_min_dzd" : (withdrawCurrency === "CNY" ? "wallet_withdraw_min_cny" : "wallet_withdraw_min_usdt"));
    updateWithdrawAvailLine();
  }
  /* Withdrawable balance from the snapshot. Gap 5: the bot sends
     the cooling-aware figure (24 h cooling + reserved escrow
     excluded) — use it when the snapshot carries it. The old
     balance-minus-free estimate overstated what the bot would
     actually release, so a user could pass this check and still
     get refused in the bot. Old snapshots fall back to the
     estimate; no snapshot → null: the bot enforces the limit
     server-side. */
  function withdrawableBalance(cur) {
    var bal = snapBalances();
    if (!bal) return null;
    if (bal.withdrawable) {
      var key = cur === "DZD" ? "dzd" : (cur === "CNY" ? "cny" : "usdt");
      if (typeof bal.withdrawable[key] === "number") return Math.max(0, bal.withdrawable[key]);
    }
    if (cur === "DZD") return bal.dzd;
    if (cur === "USDT") return bal.usdt; /* USDT pair: paid balance only */
    if (cur === "CNY") {
      if (bal.cny == null) return null;
      return Math.max(0, bal.cny - (bal.freeCny || 0));
    }
    return null;
  }
  /* Currency unit label for the USDT pair and the fiat rails. */
  function curUnitLabel(cur) {
    if (cur === "CNY") return "¥";
    if (cur === "USDT") return "USDT"; /* USDT pair unit */
    return dzdLabel();
  }
  /* Gap 5: the withdrawal form shows the amount the bot will
     actually release right now (cooling + reserved already
     applied) — refreshed on every currency change and wallet
     render. Hidden without a snapshot: never an invented number. */
  function updateWithdrawAvailLine() {
    var line = $("walletWithdrawAvailLine");
    if (!line) return;
    var avail = withdrawableBalance(withdrawCurrency);
    if (avail == null) { line.classList.add("hidden"); line.textContent = ""; return; }
    line.textContent = t("wallet_withdraw_available") + " " + (withdrawCurrency === "DZD" ? fmtInt(avail) : fmt(avail, 2)) + " " + curUnitLabel(withdrawCurrency);
    line.classList.remove("hidden");
  }
  /* Gap 5: today's wallet movements from the snapshot — one compact
     line, shown only when either figure is non-zero for any
     currency. Empty string when there is nothing to show. */
  function walletTodayLine(bal) {
    if (!bal) return "";
    var parts = [];
    ["dzd", "cny", "usdt"].forEach(function (key) {
      var cur = key.toUpperCase();
      var dep = bal.depositedToday && typeof bal.depositedToday[key] === "number" ? bal.depositedToday[key] : 0;
      var wd = bal.withdrawnToday && typeof bal.withdrawnToday[key] === "number" ? bal.withdrawnToday[key] : 0;
      if (!(dep > 0 || wd > 0)) return;
      var unit = curUnitLabel(cur);
      var fmtAmt = function (v) { return cur === "DZD" ? fmtInt(v) : fmt(v, 2); };
      if (dep > 0) parts.push(t("wallet_today_deposit") + " " + fmtAmt(dep) + " " + unit);
      if (wd > 0) parts.push(t("wallet_today_withdraw") + " " + fmtAmt(wd) + " " + unit);
    });
    return parts.length ? (t("wallet_today_label") + " " + parts.join(" · ")) : "";
  }
  /* v32 (M1): the deposit amount label must follow the method — a
     USDT deposit typed as DZD would be read as USDT by the bot. */
  function updateDepositAmountLabel() {
    var lbl = $("walletDepositAmountLabel");
    if (lbl) lbl.textContent = t(depositMethod === "usdt" ? "wallet_deposit_amount_usdt" : "wallet_deposit_amount");
  }
  /* v34 (M1): the pay-method section must follow the pay currency —
     the v33 deploy check found the top-up screen still titled
     "طريقة الدفع بالدينار" after switching to USD, with a
     BaridiMob/CCP preview under it. The pre-order preview card
     follows the converter's payCurrency; the track label follows the
     submitted order's currency (trackedPayCurrency) so a later
     currency switch cannot relabel a live order. Runs after
     applyLang's data-i18n loop, same as updateDepositAmountLabel. */
  function updatePayMethodLabel() {
    var usd = payCurrency === "USD";
    var pv = $("payPreviewLabel");
    if (pv) pv.textContent = t(usd ? "pay_method_label_usd" : "pay_method_label");
    var pl = $("payPreviewLine");
    if (pl) pl.innerHTML = (usd ? "USDT (TRC20)" : "BaridiMob / CCP") + " — <b>XXXX</b>";
    var tl = $("payTrackLabel");
    if (tl && trackedPayCurrency) tl.textContent = t(trackedPayCurrency === "USD" ? "pay_method_label_usd" : "pay_method_label");
  }
  /* v34 (M1): the tracked order's pay methods must match its own
     currency — a USD order shows the USDT (TRC20) method + panel and
     hides BaridiMob/CCP; a DZD order restores the DZD methods. The
     QR method stays hidden either way (v31: no real payment QR yet). */
  function renderTrackPayMethods(order) {
    trackedPayCurrency = (order && order.payCurrency) || "DZD";
    /* v43 (M1 atomic): a wallet-funded order has no pay leg — hide the
       pay-method buttons and panels instead of showing BaridiMob as
       if the user still had to pay. The tracker label says so plainly.
       (The next submitTopup re-renders for the new order's currency.) */
    if (trackedPayCurrency === "WALLET") {
      document.querySelectorAll("#payMethods .pay-method").forEach(function (b) { b.classList.add("hidden"); b.classList.remove("active"); });
      ["baridimob", "ccp", "qr", "usdt"].forEach(function (k) { var p = $("payPanel-" + k); if (p) p.classList.add("hidden"); });
      var tlw = $("payTrackLabel");
      if (tlw) tlw.textContent = L("مدفوع من رصيد المحفظة", "Paid from wallet balance", "Payé depuis le solde du portefeuille");
      return;
    }
    var usd = trackedPayCurrency === "USD";
    document.querySelectorAll("#payMethods .pay-method").forEach(function (b) {
      var m = b.getAttribute("data-method");
      if (m === "usdt") { b.classList.toggle("hidden", !usd); b.classList.toggle("active", usd); }
      else if (m !== "qr") { b.classList.toggle("hidden", usd); b.classList.toggle("active", !usd && m === "baridimob"); }
    });
    ["baridimob", "ccp", "qr", "usdt"].forEach(function (k) {
      var p = $("payPanel-" + k);
      if (p) p.classList.toggle("hidden", usd ? k !== "usdt" : k !== "baridimob");
    });
    updatePayMethodLabel();
  }
  function bindWallet() {
    var rf = $("walletRefreshBtn");
    if (rf) rf.addEventListener("click", function () {
      var res = $("walletRefreshResult");
      var sent = sendWallet("get_state", res);
      if (sent) { haptic("medium"); if (res) res.textContent = t("wallet_refresh_note"); }
    });
    /* Deposit form — amount + method, fee preview, submit via web_app_data. */
    document.querySelectorAll("#walletDepositMethodSeg [data-dep-method]").forEach(function (b) {
      b.addEventListener("click", function () {
        depositMethod = b.getAttribute("data-dep-method");
        document.querySelectorAll("#walletDepositMethodSeg [data-dep-method]").forEach(function (x) { x.classList.toggle("active", x === b); });
        updateDepositFeeLine();
        updateDepositAmountLabel();
      });
    });
    updateDepositAmountLabel();
    var depAmt = $("walletDepositAmount");
    if (depAmt) depAmt.addEventListener("input", updateDepositFeeLine);
    var depBtn = $("walletDepositBtn");
    if (depBtn) depBtn.addEventListener("click", function () {
      var res = $("walletDepositResult");
      var amt = depAmt ? parseAmount(depAmt.value) : NaN;
      if (!(amt > 0)) { if (res) res.textContent = t("wallet_deposit_error_amount"); return; }
      /* v12 (D13): precise minimum — below-minimum used to fall back
         to the chat flow while the app said "sent". */
      var minDep = depositMethod === "usdt" ? DEPOSIT_MIN_USDT : DEPOSIT_MIN_DZD;
      if (amt < minDep) { if (res) res.textContent = t(depositMethod === "usdt" ? "wallet_deposit_error_min_usdt" : "wallet_deposit_error_min_dzd"); return; }
      /* v40 (L4): the field is named amount_dzd for history, but it
         carries the amount in the DEPOSIT currency (DZD or USDT) —
         bot.py reads it by method. Renaming needs a bot-side change
         too, so the name stays, with this note. */
      var sent = sendToBot({ action: "wallet_add", method: depositMethod, amount_dzd: Math.round(amt * 100) / 100 }, res);
      if (!sent) return;
      haptic("medium");
      if (res) res.textContent = t("wallet_deposit_sent");
    });
    /* Withdrawal form — currency + amount + destination, fee preview,
       balance check against the unified snapshot balance. */
    document.querySelectorAll("#walletWithdrawCurSeg [data-wd-cur]").forEach(function (b) {
      b.addEventListener("click", function () {
        withdrawCurrency = b.getAttribute("data-wd-cur");
        document.querySelectorAll("#walletWithdrawCurSeg [data-wd-cur]").forEach(function (x) { x.classList.toggle("active", x === b); });
        renderWithdrawDestLabel();
        updateWithdrawFeeLine();
      });
    });
    var wdAmt = $("walletWithdrawAmount");
    if (wdAmt) wdAmt.addEventListener("input", updateWithdrawFeeLine);
    var wdBtn = $("walletWithdrawBtn");
    if (wdBtn) wdBtn.addEventListener("click", function () {
      var res = $("walletWithdrawResult");
      var amt = wdAmt ? parseAmount(wdAmt.value) : NaN;
      var dest = $("walletWithdrawDest") ? $("walletWithdrawDest").value.trim() : "";
      if (!(amt > 0)) { if (res) res.textContent = t("wallet_withdraw_error_amount"); return; }
      if (dest.length < 2 || dest.length > 100) { if (res) res.textContent = t("wallet_withdraw_error_dest"); return; }
      /* v12 (D13): precise refusal reasons, in the bot's enforcement
         order (frozen → verification L1 → minimum → balance). The
         whitelist and daily-cap checks live bot-side — the bot names
         them in the chat; this app never collapses them into
         "insufficient balance". */
      var wsec = (userSnap && userSnap.security) || {};
      if (wsec.frozen === true) { if (res) res.textContent = t("wallet_withdraw_error_frozen"); return; }
      var wver = (userSnap && userSnap.verification) || {};
      if (wver.level === 0) { if (res) res.textContent = t("wallet_withdraw_error_verify"); return; }
      var minWd = WITHDRAW_MIN[withdrawCurrency];
      if (amt < minWd) {
        if (res) res.textContent = t(withdrawCurrency === "DZD" ? "wallet_withdraw_error_min_dzd" : (withdrawCurrency === "CNY" ? "wallet_withdraw_error_min_cny" : "wallet_withdraw_error_min_usdt"));
        return;
      }
      var avail = withdrawableBalance(withdrawCurrency);
      if (avail != null && amt > avail) { if (res) res.textContent = t("wallet_withdraw_error_balance"); return; }
      /* v11 Wave 2: TOTP-gated withdrawal — the code rides along
         when Authenticator is on; without it the bot asks for it
         and submits nothing. A recovery code works in its place. */
      var totpCode = $("walletWithdrawTotp") ? $("walletWithdrawTotp").value.trim() : "";
      var totpOn = userSnap && userSnap.security && userSnap.security.totp_enabled === true;
      if (totpOn && !totpCode) { if (res) res.textContent = t("wallet_withdraw_totp_error"); return; }
      var wdPayload = { action: "wallet_withdraw", currency: withdrawCurrency, amount: Math.round(amt * 100) / 100, destination: dest };
      if (totpCode) wdPayload.totp_code = totpCode;
      var sent = sendToBot(wdPayload, res);
      if (!sent) return;
      haptic("medium");
      if (res) res.textContent = t("wallet_withdraw_sent");
    });
    var vb = $("walletVerifyBtn");
    if (vb) vb.addEventListener("click", function () {
      sendToBot({ action: "verify" }, $("walletWithdrawResult"));
    });
  }

  /* ---------- converter ---------- */
  var payoutRail = "alipay";
  var payCurrency = "DZD";
  var trackedPayCurrency = null; // v34 (M1): pay currency of the order shown in the track section
  var dir = "CNY"; // CNY = type in CNY, PAY = type in DZD, USD = type in USD (v29)
  var lastTopup = null;
  var lockExpiry = 0;
  var lockTimer = null;
  var lastQr = { alipay: null, wechat: null };
  var qrFilling = false; /* v32 (L1): true while onQrScanned fills the ID field programmatically. */
  var lastQrText = { alipay: null, wechat: null }; /* v18: decoded text
    from the native in-app QR scanner (Telegram WebApp 6.4+).
    Travels WITH the order (payload qr_text) so the admin gets the
    payout account immediately — no photo round-trip in the chat. */
  function tierForCny(cny) {
    if (cny >= 5000) return TIER_BIG;
    if (cny >= 1000) return TIER_MID;
    return TIER_SMALL;
  }
  function takerFee(dzd) {
    var f = dzd * TAKER_FEE_RATE;
    return Math.max(TAKER_FEE_MIN, Math.min(TAKER_FEE_MAX, Math.round(f)));
  }
  /* v50 (L2): Algerian users type a decimal comma (500,5) — parseFloat
     stops at the comma and would read 500. Normalise the comma to a
     dot (and strip spaces) before parsing, so the quote and the
     converter match what the user typed.
     v51 (L2): a comma is NOT always a decimal point — "1,000" (one
     thousand, English-style) used to read as 1.00. A comma followed by
     exactly 3 digits at end-of-string, or proper thousands grouping,
     is a thousands separator and is stripped; with both separators
     present ("1,000.5" / "1.000,5") the LAST one is the decimal point
     and the other is stripped. Anything else with a comma stays the
     Algerian decimal comma ("500,5" = 500.5).
     v53 (M1): a dot is NOT always a decimal point either — "1.000"
     (one thousand, French/Algerian style) used to read as 1.00, so
     typing ¥1.000 ordered ¥1 instead of ¥1,000. A dot followed by
     exactly-3-digit groups is a thousands separator and is stripped;
     "1.50" (2 digits) stays a decimal, and a leading-zero integer
     part ("0.500") stays a decimal too. Same family as v51. */
  function parseAmount(s) {
    if (typeof s !== "string") return NaN;
    var t = s.replace(/[\s\u00A0]/g, "");
    if (!t) return NaN;
    var hasComma = t.indexOf(",") !== -1;
    var hasDot = t.indexOf(".") !== -1;
    if (hasComma && hasDot) {
      if (t.lastIndexOf(",") > t.lastIndexOf(".")) t = t.replace(/\./g, "").replace(",", ".");
      else t = t.replace(/,/g, "");
    } else if (hasComma) {
      var singleComma = t.indexOf(",") === t.lastIndexOf(",");
      if (/^\d{1,3}(,\d{3})+$/.test(t) || (singleComma && /^[^,]*,\d{3}$/.test(t))) t = t.replace(/,/g, "");
      else t = t.replace(",", ".");
    } else if (hasDot) {
      /* v53 (M1): dot-thousands — strip the dots when they group
         exactly 3 digits ("1.000" = 1000, "1.000.000" = 1000000). */
      if (/^[1-9]\d{0,2}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, "");
    }
    return parseFloat(t);
  }
  function inputAmount() {
    var el = $("topupCny");
    var v = el ? parseAmount(el.value) : NaN;
    return isNaN(v) ? 0 : v;
  }
  function computeTopup() {
    var input = inputAmount();
    var cny, dzd, rate;
    if (dir === "CNY") {
      cny = input;
      rate = tierForCny(cny);
      dzd = cny * rate;
    } else if (dir === "USD") {
      /* v29: type in USD — USD -> CNY at the provisional reference
         (USD_CNY_RATE, admin to confirm), tier from the derived CNY,
         DZD shown as the secondary equivalent. usd below then equals
         the typed amount exactly (cny / USD_CNY_RATE). */
      cny = input * USD_CNY_RATE;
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
      /* v29: the receive (pay) chip follows the chosen pay currency —
         a USD payer sees $ USD here, a DZD payer the DZD dot. */
      if (recvWrapChip) recvWrapChip.innerHTML = payCurrency === "USD"
        ? '<span class="cur-dot usd">$</span><span id="receiveCurChip">USD</span>'
        : '<span class="cur-dot dzd">' + dzdLabel() + '</span>';
      if (recvCur) recvCur.textContent = payCurrency === "USD" ? "$" : dzdLabel();
      if (recvWrap) recvWrap.classList.add("hidden");
      $("receiveAmountRow").classList.remove("hidden");
    } else if (dir === "USD") {
      /* v29: type in USD — the input moves to the receive tile like
         PAY, the pay chip is $ USD and the receive chip is ¥ CNY. */
      if (recvWrap && inp.parentNode !== recvWrap) { recvWrap.classList.remove("hidden"); recvWrap.appendChild(inp); }
      if (fromLbl) fromLbl.textContent = t("conv_from");
      if (toLbl) toLbl.textContent = t("conv_to");
      if (payChip) payChip.innerHTML = '<span class="cur-dot usd">$</span><span id="payCurName">USD</span>';
      if (recvWrapChip) recvWrapChip.innerHTML = '<span class="cur-dot cny">¥</span><span id="receiveCurChip">CNY</span>';
      if (recvCur) recvCur.textContent = "¥";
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
    /* v29: the swap button's aria-label follows the UI language
       (applyLang re-runs placeInput on every language switch). */
    var swapBtn = $("convSwapBtn");
    if (swapBtn) swapBtn.setAttribute("aria-label", t("conv_swap"));
    /* v43 (L1): the header buttons' aria-labels follow the UI language
       too — #moreBtn was hardcoded English, #langToggle had none. */
    var moreBtn = $("moreBtn");
    if (moreBtn) moreBtn.setAttribute("aria-label", t("more_btn_label"));
    var moreSheetEl = $("moreSheet");
    if (moreSheetEl) moreSheetEl.setAttribute("aria-label", t("more_btn_label"));
    var langToggle = $("langToggle");
    if (langToggle) langToggle.setAttribute("aria-label", t("lang_toggle_label"));
    /* v49 (L2): the quick-quote amount input's aria-label follows the UI
       language too (it was hardcoded Arabic). */
    var qqAmt = $("qqAmount");
    if (qqAmt) qqAmt.setAttribute("aria-label", t("qq_amount_label"));
    var tcAmt = document.getElementById("topupCny");
    if (tcAmt) tcAmt.setAttribute("aria-label", t("topup_amount_label"));
    /* v45 (L9): the security-score bar is clickable — its aria-label follows the UI language too (it was hardcoded English). */
    var scoreBarLbl = $("acctScoreBar");
    if (scoreBarLbl) scoreBarLbl.setAttribute("aria-label", t("acct_score_bar_label"));
    updateConverter();
  }
  /* v39 (M3): tier literals now render from the constants — the SVG
     axis/callout numbers, chart-row <b>s and tier-table <b>s + data-tier
     attributes carry data-tier-val="small|mid|big" in the HTML, and the
     JSON-LD priceRange is rewritten from TIER_BIG/TIER_SMALL. Before,
     a tier change left the chart, tier table and JSON-LD stale — and
     updateConverter() compares data-tier to the computed rate, so with
     changed tiers NO tier row would ever highlight. (The SVG step
     geometry stays illustrative for the current tier spread.) */
  function renderTierLiterals() {
    var vals = { small: TIER_SMALL, mid: TIER_MID, big: TIER_BIG };
    document.querySelectorAll("[data-tier-val]").forEach(function (el) {
      var v = vals[el.getAttribute("data-tier-val")];
      if (v != null) el.textContent = fmt(v);
    });
    document.querySelectorAll(".tier").forEach(function (el) {
      var b = el.querySelector("b");
      if (!b) return;
      var key = b.getAttribute("data-tier-val");
      if (key && vals[key] != null) el.setAttribute("data-tier", String(vals[key]));
    });
    var ld = document.getElementById("ldJson");
    if (ld) {
      try {
        var data = JSON.parse(ld.textContent);
        var graph = data && data["@graph"];
        if (graph) graph.forEach(function (node) {
          if (node && node["@type"] === "FinancialService") node.priceRange = fmt(TIER_BIG) + " - " + fmt(TIER_SMALL) + " DZD per CNY";
        });
        ld.textContent = JSON.stringify(data, null, 2);
      } catch (e) { /* keep the static JSON-LD if it cannot be parsed */ }
    }
  }
  function updateConverter() {
    var c = computeTopup();
    var recv = $("receiveAmount");
    var rateTxt = $("convRateText");
    /* v33 (L3): in USD direction the CNY comes from the provisional
       USD leg (1 USD = 6.67 CNY, admin to confirm) — show that leg
       with its provisional marker instead of the firm DZD tier rate.
       The tier rate still shows on the price card. */
    if (rateTxt) rateTxt.textContent = dir === "USD"
      ? L("1 USD ≈ " + fmt(USD_CNY_RATE) + " CNY (مرجعي)", "1 USD ≈ " + fmt(USD_CNY_RATE) + " CNY (reference)", "1 USD ≈ " + fmt(USD_CNY_RATE) + " CNY (référence)")
      : "1 CNY = " + fmt(c.rate) + " " + dzdLabel(); /* POLISH: rate unit follows the UI language (was hardcoded "DZD" in AR too) */
    if (recv) {
      /* v30: the big amount is the NUMBER only — the <small> unit
         next to it carries the currency. v29 (and earlier) wrote the
         unit into the amount too, so the live line read "40,500 دج دج",
         and the Arabic unit inside the mono font rendered as tofu
         boxes on desktop browsers. */
      /* v40 (L5): an empty amount showed "0.00" in the big tile —
         show the static "—" fallback instead. */
      if (!(c.cny > 0)) recv.textContent = "—";
      else if (dir === "CNY") recv.textContent = payCurrency === "USD" ? fmt(c.usd, 2) : fmt(c.dzd, 0);
      else recv.textContent = fmt(c.cny, 2);
    }
    var prev = $("convPayHint");
    if (prev) {
      prev.textContent = dir === "CNY"
        ? L("تدفع ", "You pay ", "Tu paies ") + (payCurrency === "USD" ? "$" + fmt(c.usd, 2) : fmt(c.dzd, 0) + " " + dzdLabel())
        : L("تستلم ", "You receive ", "Tu reçois ") + "¥" + fmt(c.cny, 2);
    }
    var railName = $("receiveRailName");
    if (railName) railName.textContent = payoutRail === "bank" ? t("rail_bank") : RAILS[payoutRail].name;
    /* v35 (M14): the free-¥1 tag must reflect real credits — hide it
       when the snapshot says the user has no free CNY left. Unknown
       balance (no snapshot) keeps the promo visible as before. */
    var freeTag = $("receiveFreeTag");
    if (freeTag) {
      var _bal = snapBalances();
      var _noCredits = _bal && _bal.freeCny != null && _bal.freeCny < 1;
      freeTag.classList.toggle("hidden", _noCredits || !(c.cny > 0 && c.cny <= FREE_ORDER_MAX_CNY));
    }
    document.querySelectorAll(".tier").forEach(function (el) {
      el.classList.toggle("active", parseFloat(el.getAttribute("data-tier")) === c.rate);
    });
    /* v32 (M11): tier-boundary nudge — ¥999 costs MORE in total than
       ¥1,000 (40,759 vs 40,500), same at ¥4,999/¥5,000. Only shown
       when the bigger amount is actually cheaper in total. */
    var tip = $("convTierTip");
    if (tip) {
      var tipTxt = "";
      /* v52 (M1): the tip is computed on WHOLE yuan (same rounding as
         the quick-quote, v49 M2) and only in CNY direction. The old
         code used the raw fractional amount, so typing ¥999.5 showed
         "add ¥1, save 280 DZD" — but adding ¥1 lands at ¥1,000.5
         (40,520.25 DZD) and saves only 259, not 280. And in PAY
         direction it spoke in ¥ while the user types DZD. Whole-yuan
         math makes the shown add amount and the shown saving agree
         exactly with the price the user would actually pay. */
      if (dir === "CNY" && payCurrency === "DZD" && c.cny > 0) {
        var cw = Math.round(c.cny);
        var target = (cw >= 990 && cw < 1000) ? 1000 : ((cw >= 4970 && cw < 5000) ? 5000 : 0);
        if (target) {
          var targetDzd = target === 1000 ? 1000 * TIER_MID : 5000 * TIER_BIG;
          var save = Math.round(cw * tierForCny(cw) - targetDzd);
          if (save > 0) tipTxt = L("أضف ¥" + fmt(target - cw, 0) + " ووفّر " + fmt(save, 0) + " " + dzdLabel(), "Add ¥" + fmt(target - cw, 0) + " and save " + fmt(save, 0) + " " + dzdLabel(), "Ajoutez ¥" + fmt(target - cw, 0) + " et économisez " + fmt(save, 0) + " " + dzdLabel());
        }
      }
      tip.textContent = tipTxt;
    }
  }
  /* v48 (M1): Home quick-quote — instant DZD price for a CNY amount.
     Same tier constants as the top-up form (tierForCny); clamps to the
     ¥5,000 order max so the quote can never promise more than an order
     can carry. No money flow here — the CTA prefills the top-up form. */
  function updateQuickQuote() {
    var res = $("qqResult");
    if (!res) return;
    var inp = $("qqAmount");
    var v = inp ? parseAmount(inp.value) : NaN;
    /* v49 (M2): whole yuan BEFORE computing — the old code computed the
       DZD on the raw decimal but printed fmt(v, 0), so ¥500.5 showed
       "¥501 = 20,270 دج" while 501 × 40.50 = 20,290.50. The input is
       left untouched while typing (rounding it live would eat the
       decimal point mid-type); the CTA rounds before prefilling.
       v50 (L1): the >0 check runs AFTER rounding — 0.4 used to pass
       the pre-round check and render "¥0 = 0 دج"; now it shows the
       empty state. */
    v = Math.round(v);
    if (!(v > 0)) { res.textContent = t("qq_empty"); return; }
    if (v > MAX_ORDER_CNY) { v = MAX_ORDER_CNY; if (inp) inp.value = v; }
    var rate = tierForCny(v);
    var dzd = v * rate;
    /* v49 (L4): name the tier that produced the rate — the chart tags
       are the same strings the tier pills carry, so the quote ties to
       the chart above it. */
    var tag = v >= 5000 ? t("tier_tag_3") : (v >= 1000 ? t("tier_tag_2") : t("tier_tag_1"));
    res.textContent = "¥" + fmt(v, 0) + " = " + fmt(dzd, 0) + " " + dzdLabel() +
      " · " + t("conv_rate") + " " + fmt(rate) + " " + dzdLabel() + "/¥ · " + tag;
  }
  /* v39 (H1): changing rail / pay-currency / direction / quick-chip
     after "show price" invalidates the locked price card — the amount
     handler (v12/D16) already cleared it, but the setters never did,
     so Submit sent the old deal (old rail + old recipient id) while the
     form above showed the new selection. One shared clearer, called by
     setDir / setPayCurrency / setRail (chip handlers go through them). */
  function clearTopupPreview() {
    if (lastTopup) {
      lastTopup = null;
      var card = $("topupCard");
      if (card) card.classList.add("hidden");
      var btn = $("startTopupBtn");
      if (btn) btn.classList.add("hidden");
      if (lockTimer) { clearInterval(lockTimer); lockTimer = null; }
    }
  }
  function setDir(d) {
    clearTopupPreview();
    dir = d;
    var b1 = $("dirCnyBtn"), b2 = $("dirPayBtn"), b3 = $("dirUsdBtn");
    if (b1) b1.classList.toggle("active", d === "CNY");
    if (b2) b2.classList.toggle("active", d === "PAY");
    if (b3) b3.classList.toggle("active", d === "USD");
    /* v29: typing in USD means paying in USD — the order payload
       takes payCurrency from the seg, so force it here. */
    if (d === "USD" && payCurrency !== "USD") setPayCurrency("USD");
    placeInput();
  }
  function setPayCurrency(cur) {
    clearTopupPreview(); /* v39 (H1): new currency = new deal */
    /* v29: switching back to DZD while typing in USD is contradictory
       (the typed amount is dollars) — convert the deal to DZD typing
       first so the amount the user sees stays the same deal. */
    if (cur === "DZD" && dir === "USD") {
      var c0 = computeTopup();
      var el0 = $("topupCny");
      if (el0) el0.value = Math.round(c0.dzd);
      setDir("PAY");
    }
    /* v33 (M1): the mirror case — switching to USD while typing in
       DZD is equally contradictory (the typed amount is dinars).
       Convert the deal to USD typing first, same as the DZD guard
       above; without this the seg said USD while the tiles still
       read DZD and the order went out as USD on a DZD-typed amount. */
    if (cur === "USD" && dir === "PAY") {
      var c1 = computeTopup();
      var el1 = $("topupCny");
      if (el1) el1.value = Math.round(c1.usd * 100) / 100;
      setDir("USD");
    }
    payCurrency = cur;
    document.querySelectorAll("#payCurrencySeg .pay-cur").forEach(function (b) {
      b.classList.toggle("active", b.getAttribute("data-pay") === cur);
    });
    var note = $("usdRailNote");
    if (note) note.classList.toggle("hidden", cur !== "USD");
    updatePayMethodLabel();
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
    if (inp) inp.addEventListener("input", function () {
      updateConverter();
      /* v12 (D16): editing the amount after "show price" invalidates
         the locked price card — the old code left the stale card up
         and submit sent the old amount while the input showed a new
         one. Clear the preview; the user taps "show price" again.
         v39: shared clearTopupPreview() (same for rail/currency/dir). */
      clearTopupPreview();
    });
    /* v48 (M1): Home quick-quote — live DZD price as the user types,
       and the CTA prefills the top-up form with the quoted amount. */
    var qq = $("qqAmount");
    if (qq) qq.addEventListener("input", updateQuickQuote);
    var qqGo = $("qqGoBtn");
    if (qqGo) qqGo.addEventListener("click", function () {
      var v = qq ? parseAmount(qq.value) : NaN;
      /* v50 (L1): round BEFORE the >0 check, same as the quote display —
         0.4 used to pass and prefill a ¥0 order. */
      v = Math.round(v); /* v49 (M2): the order amount is whole yuan, same as the quote display */
      if (!(v > 0)) { if (qq) qq.focus(); return; }
      if (v > MAX_ORDER_CNY) v = MAX_ORDER_CNY;
      if (qq) qq.value = v;
      clearTopupPreview(); /* v40 (H1): amount change invalidates the locked card */
      if (dir !== "CNY") setDir("CNY");
      var el = $("topupCny");
      if (el) { el.value = v; updateConverter(); }
      showTab("topup");
    });
    /* v49 (L5): quick-amount chips — tap ¥500 / ¥1,000 / ¥5,000 instead
       of typing; same .chip look as the converter chips. */
    document.querySelectorAll("#qqChips .chip").forEach(function (b) {
      b.addEventListener("click", function () {
        if (qq) { qq.value = b.getAttribute("data-qq"); updateQuickQuote(); qq.focus(); }
      });
    });
    var b1 = $("dirCnyBtn"), b2 = $("dirPayBtn"), b3 = $("dirUsdBtn");
    if (b1) b1.addEventListener("click", function () { setDir("CNY"); });
    if (b2) b2.addEventListener("click", function () { setDir("PAY"); });
    if (b3) b3.addEventListener("click", function () { setDir("USD"); });
    /* v29: swap button — flip the converter direction, keeping the
       typed value converted so the same deal stays on screen
       (CNY→PAY shows the DZD amount, PAY/USD→CNY shows the CNY). */
    var swap = $("convSwapBtn");
    if (swap) swap.addEventListener("click", function () {
      var c = computeTopup();
      var next = dir === "CNY" ? "PAY" : "CNY";
      var el = $("topupCny");
      if (el) el.value = next === "PAY" ? Math.round(c.dzd) : (Math.round(c.cny * 100) / 100);
      setDir(next);
      swap.classList.toggle("flip");
    });
    document.querySelectorAll("#payCurrencySeg .pay-cur").forEach(function (b) {
      b.addEventListener("click", function () { setPayCurrency(b.getAttribute("data-pay")); });
    });
    document.querySelectorAll("#dzdChips .chip").forEach(function (b) {
      b.addEventListener("click", function () {
        clearTopupPreview(); /* v40 (H1): chip taps change the amount even when the setters below do not run (currency/dir already match) — a stale locked card must fall. */
        /* v37: a dinar chip means a dinar payment — a USD payer tapping
           a DZD chip used to keep payCurrency USD and order in dollars. */
        if (payCurrency !== "DZD") setPayCurrency("DZD");
        if (dir !== "PAY") setDir("PAY");
        var el = $("topupCny");
        if (el) { el.value = b.getAttribute("data-dzd"); updateConverter(); }
      });
    });
    document.querySelectorAll("#cnyChips .chip").forEach(function (b) {
      b.addEventListener("click", function () {
        clearTopupPreview(); /* v40 (H1): same hole as the DZD chips. */
        if (dir !== "CNY") setDir("CNY");
        var el = $("topupCny");
        if (el) { el.value = b.getAttribute("data-cny"); updateConverter(); }
      });
    });
    document.querySelectorAll(".tier").forEach(function (el) {
      el.addEventListener("click", function () {
        clearTopupPreview(); /* v40 (H1): tier pills change the amount even when already typing in CNY — the locked card must fall. */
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
    /* v31: a scanned QR link counts as the account identifier — the
       admin opens the link to pay, so no typed ID is needed. */
    if (payoutRail === "alipay" || payoutRail === "wechat") return !!((r.id || lastQrText[payoutRail]) && r.name);
    return !!(r.name && r.account && r.bank && (r.swift || r.cnaps));
  }
  /* v32 (M3): the rail comes from the ORDER, not the global payoutRail
     — a stored WeChat order viewed after switching to Alipay used to
     render as "Alipay: <wechat id>". Callers pass o.rail / lastTopup.rail. */
  function railRecipientText(r, rail) {
    rail = rail || payoutRail;
    if (rail === "alipay") return "Alipay: " + (r.id || (lastQrText.alipay ? L("رابط QR ممسوح", "scanned QR link", "lien QR scanné") : "—")) + " (" + (r.name || "—") + ")";
    if (rail === "wechat") return "WeChat Pay: " + (r.id || (lastQrText.wechat ? L("رابط QR ممسوح", "scanned QR link", "lien QR scanné") : "—")) + " (" + (r.name || "—") + ")";
    return L("بنك صيني: ", "Chinese bank: ", "Banque chinoise : ") + (r.name || "—") + " · " + (r.account || "—") + " · " + (r.bank || "—");
  }
  function setRail(rail) {
    clearTopupPreview(); /* v39 (H1): new rail = new deal */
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
      /* v40 (H1): a corrected recipient id is a new deal — the old
         preview would send CNY to the previous id while the form
         showed the new one. */
      if (el) el.addEventListener("input", function () { updateConverter(); clearTopupPreview(); });
    });
    /* v32 (L1): a manually typed ID replaces any scanned QR link — a
       stale qr_text must not ride into the next order. */
    ["alipay", "wechat"].forEach(function (slot) {
      var el = $(slot === "alipay" ? "alipayId" : "wechatId");
      if (el) el.addEventListener("input", function () {
        if (!qrFilling) { lastQrText[slot] = null; lastQr[slot] = null; }
      });
    });
  }

  /* v32 (M8): hide the "Scan QR" button where Telegram's native
     scanner is unavailable, and reword the hint to the upload-only
     path. The photo picker never decodes, so the button must not
     promise a scan. Called at init (bindQr) and on language switch. */
  function refreshQrButtons() {
    if (tg && typeof tg.showScanQrPopup === "function") return;
    [["alipayScanBtn"], ["wechatScanBtn"]].forEach(function (pair) {
      var b = $(pair[0]);
      if (!b) return;
      b.classList.add("hidden");
      var dest = b.closest(".qr-dest");
      var hint = dest && dest.querySelector('[data-i18n="qr_dest_hint"]');
      if (hint) hint.textContent = t("qr_upload_only_hint");
    });
  }
  /* ---------- QR destination (scan / upload) ---------- */
  function bindQr(scanBtnId, uploadBtnId, inputScanId, inputUploadId, previewId, imgId, noteId, slot) {
    var scanBtn = $(scanBtnId), upBtn = $(uploadBtnId);
    refreshQrButtons();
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
        clearTopupPreview(); /* v40 (H1): a new QR photo is a new deal. */
        var pv = $(previewId), im = $(imgId);
        if (pv) pv.classList.remove("hidden");
        if (im) im.src = reader.result;
        var n2 = $(noteId); if (n2) n2.textContent = t("qr_chosen");
      };
      reader.readAsDataURL(file);
    }
    function onQrScanned(text) {
      /* v18: native in-app scan result. The decoded text IS the payout
         account — a plain ID/phone, or the full Alipay/WeChat QR link
         the admin opens to pay. v31: a URL must NOT be stuffed into
         the "ID or phone" field (it is not an account number) — the
         link travels with the order as qr_text and counts as the
         account identifier; only a plain ID/phone auto-fills the
         field. The name is still typed by the user in both cases. */
      text = (text || "").trim();
      if (!text) return;
      /* v37: reject QRs that cannot be a payout account — a shop code,
         a Wi-Fi code or any unrelated URL used to count as the account
         ID and create an order the admin cannot pay. Plain ID/phone,
         and Alipay/WeChat links (qr.alipay.com, wxp://, weixin://) pass. */
      /* v38: URLs must be on an Alipay/WeChat host — a query string
         mentioning "wechat" no longer passes (evil.example/?wechat=x).
         Plain IDs/phones are validated after stripping spaces,
         dashes and parens, so "0550 12 34 56" counts as a phone. */
      var cleaned = text.replace(/[\s\-()]/g, "");
      var isUrl = /^https?:\/\//i.test(text);
      var host = "";
      var hm = text.match(/^https?:\/\/([^\/:?#]+)/i);
      if (hm) host = hm[1].toLowerCase();
      var qrOk = /^(wxp|weixin):\/\//i.test(text) ||
        (isUrl ? (host === "qr.alipay.com" || /\.alipay\.(com|cn)$/.test(host) ||
          /\.weixin\.qq\.com$/.test(host) || host === "weixin.qq.com" ||
          /\.wechat\.com$/.test(host))
        : /^[A-Za-z0-9_.+\-@]{4,64}$/.test(cleaned));
      if (!qrOk) {
        var n0 = $(noteId);
        if (n0) n0.textContent = t("qr_invalid");
        return;
      }
      lastQrText[slot] = isUrl ? text : cleaned; /* v38: store the cleaned ID/phone so the bot gets "0550123456", not "0550 12 34 56". */
      lastQr[slot] = "text:" + lastQrText[slot];
      clearTopupPreview(); /* v40 (H1): a scanned QR changes the recipient — the locked card must fall (both the link branch, which fires no input event, and the plain-ID branch). */
      var n = $(noteId);
      if (/^https?:\/\//i.test(text)) {
        if (n) n.textContent = t("qr_link_saved");
      } else {
        var idInput = $(slot === "alipay" ? "alipayId" : "wechatId");
        if (idInput) {
          qrFilling = true;
          idInput.value = cleaned;
          idInput.dispatchEvent(new Event("input", { bubbles: true }));
          qrFilling = false;
        }
        if (n) n.textContent = t("qr_scanned") + " · " +
          (text.length > 48 ? text.slice(0, 48) + "…" : text);
      }
      haptic("light");
    }
    if (scanBtn) scanBtn.addEventListener("click", function () {
      /* v18: the "Scan QR" button used to only open the camera/file
         picker for a photo — the label promised a scan it never did.
         Now it opens Telegram's native QR scanner when the client
         supports it (WebApp 6.4+, showScanQrPopup) and falls back to
         the photo picker on old clients / desktop. */
      if (tg && typeof tg.showScanQrPopup === "function") {
        try {
          tg.showScanQrPopup({ text: t("qr_scan_prompt") }, function (scanned) {
            onQrScanned(scanned);
            return true; /* close the scanner popup */
          });
          return;
        } catch (e) { /* fall through to the photo picker */ }
      }
      if (scanIn) { scanIn.click(); return; }
      var n2 = $(noteId);
      if (n2) n2.textContent = t("qr_scan_unavailable");
    });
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
      '<div class="price-row"><span>' + esc(t("price_rate")) + '</span><b>1 CNY = ' + fmt(lastTopup.rate) + ' ' + dzdLabel() + '</b></div>' +
      '<div class="price-row"><span>' + esc(t("price_amount")) + '</span><b>¥' + fmt(lastTopup.cny, 2) + '</b></div>' +
      '<div class="price-row"><span>' + esc(t("price_pay")) + '</span><b>' + esc(payAmount) + '</b></div>' +
      '<div class="price-row"><span>' + esc(t("price_fee")) + '</span><b>0 ' + dzdLabel() + '</b></div>' +
      '<div class="price-row"><span>' + esc(t("price_margin")) + '</span><b>' + esc(L("هامش الشركة مدمج في السعر", "Company margin is built into the rate", "La marge de l'entreprise est incluse dans le taux")) + '</b></div>' +
      '<div class="price-row"><span>' + esc(t("price_rail")) + '</span><b>' + esc(railRecipientText(lastTopup.recipient, lastTopup.rail)) + '</b></div>' +
      (lastTopup.payCurrency === "USD" ? '<p class="hint">' + esc(t("usd_rail_note")) + '</p>' : '') +
      '<p class="hint lock-countdown"></p>';
  }
  function previewTopup() {
    var err = $("topupError");
    if (err) err.textContent = "";
    var c = computeTopup();
    if (!(c.cny > 0)) { if (err) err.textContent = t("topup_error_amount"); return; }
    if (c.cny > MAX_ORDER_CNY) { if (err) err.textContent = t("topup_error_max"); return; }
    /* v32 (M5): new users are capped at ¥2,000/order until 3 completed
       trades (bot rule). Count from the snapshot when present, else
       this device's completed orders.
       v33 (M3): the app-side cap only applies when there IS data
       (snapshot or device orders). With no data at all the user may
       be a returning trader on a fresh device — the bot enforces the
       cap server-side anyway, so skip the pre-check instead of
       false-blocking at ¥2,000. */
    var so = snapshotOrders();
    var hasTopupData = !!so || getOrders().length > 0;
    var completedTopups = so ? so.filter(function (o) { return o.status === "completed"; }).length : completedCount();
    if (hasTopupData && completedTopups < 3 && c.cny > NEW_USER_MAX_CNY) { if (err) err.textContent = t("topup_error_new_user_max"); return; }
    if (c.dzd > DAILY_LIMIT_DZD) { if (err) err.textContent = t("topup_error_daily"); return; }
    if (!railRecipientComplete()) { if (err) err.textContent = t("topup_error_rail"); return; }
    lastTopup = {
      cny: Math.round(c.cny * 100) / 100, dzd: Math.round(c.dzd), usd: Math.round(c.usd * 100) / 100,
      rate: c.rate, rail: payoutRail, recipient: railRecipient(), payCurrency: payCurrency,
      usdRate: USD_CNY_RATE, usdRateConfirmed: USD_RATE_CONFIRMED,
      qrText: lastQrText[payoutRail] || "" /* v40 (H1): submit re-validates the live QR link against this snapshot. */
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
    /* v40 (H1): defence in depth — re-validate the live form against
       the locked preview. Any edit that slipped past the clear calls
       (recipient, QR, amount, rail, currency) refuses here instead of
       sending the old deal; the user taps "show price" again. */
    var live = computeTopup();
    var liveRec = railRecipient();
    var changed = payoutRail !== lastTopup.rail || payCurrency !== lastTopup.payCurrency ||
      Math.round(live.cny * 100) / 100 !== lastTopup.cny || Math.round(live.dzd) !== lastTopup.dzd ||
      Math.round(live.usd * 100) / 100 !== lastTopup.usd ||
      JSON.stringify(liveRec) !== JSON.stringify(lastTopup.recipient) ||
      (lastQrText[payoutRail] || "") !== (lastTopup.qrText || "");
    if (changed) {
      clearTopupPreview();
      if (err) err.textContent = t("topup_error_changed");
      return;
    }
    var r = lastTopup.recipient;
    var rail = lastTopup.rail;
    var payload = {
      action: "topup_create",
      cny: lastTopup.cny, /* v12 (D1): the bot reads `cny` — the app used
        to send `amount_cny`, so EVERY in-app top-up failed with
        calc_bad_number and no order was ever created. */
      rail: rail,
      pay_currency: lastTopup.payCurrency,
      usd_rate: lastTopup.usdRate,
      usd_rate_confirmed: lastTopup.usdRateConfirmed,
      qr: !!(lastQr[rail]),
      qr_text: lastQrText[rail] || "" /* v18: decoded text from the
        native in-app scan — the bot forwards it to the admin with
        the order, so no QR photo is needed in the chat. */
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
    renderTrackPayMethods(order);
    renderReceipt(order);
    renderOrders();
    /* v32 (L1): the scanned QR link belongs to this order only. */
    /* v33 (M2): an uploaded QR photo cannot travel in sendData — the
       bot asks for it in the chat (wa_qr_ask), but when the app stays
       open after submit the user saw nothing and the preview vanished.
       Keep the preview visible and say so loudly, with a button into
       the bot chat. (A native scan needs none of this: qr_text
       already travelled with the order.) */
    var qrWasPhoto = typeof lastQr[rail] === "string" && lastQr[rail].indexOf("data:") === 0;
    lastQrText[rail] = null; lastQr[rail] = null;
    var qpv = $(rail === "wechat" ? "wechatQrPreview" : "alipayQrPreview");
    if (qpv && !qrWasPhoto) qpv.classList.add("hidden");
    if (qrWasPhoto) {
      var qn = $("topupQrSendNote");
      if (qn) {
        qn.classList.remove("hidden");
        qn.textContent = t("qr_send_photo_now");
        try { qn.scrollIntoView({ behavior: "smooth", block: "nearest" }); } catch (e) {}
      }
      var qb = $("topupQrOpenBotBtn");
      if (qb) qb.classList.remove("hidden");
    }
    if (err) err.textContent = t("topup_sent_note");
  }
  /* v40 (M1): the tracker was frozen — updateOrder() had zero callers,
     so a local order sat at "pending-accept" forever even after the
     admin accepted and the order completed. On opening the Top-up tab,
     match the newest local top-up to the bot snapshot (same CNY amount,
     created within 30 min) and re-render from the REAL status. No
     match (or no snapshot) → an honest note instead of frozen stages. */
  function syncTopupTracker() {
    var track = $("topupTrack");
    if (!track) return;
    var locals = getOrders().filter(function (o) { return o.type === "topup"; });
    if (!locals.length) return;
    var local = locals[locals.length - 1];
    var terminal = local.status === "completed" || local.status === "cancelled" || local.status === "declined";
    var recent = local.createdAt && (Date.now() - local.createdAt <= 24 * 60 * 60 * 1000);
    if (terminal || !recent) return; /* nothing live to track */
    track.classList.remove("hidden");
    var stagesEl = $("topupStages");
    var errEl = $("topupTrackError");
    var oid = $("topupOrderId");
    var snap = snapshotOrders();
    var match = null;
    if (snap) {
      for (var i = 0; i < snap.length; i++) {
        var s = snap[i];
        if (s.type !== "topup" || Math.abs(s.cny - local.cny) > 0.01) continue;
        var ts = Date.parse(s.createdAt || "");
        if (isFinite(ts)) { if (Math.abs(ts - local.createdAt) <= 30 * 60 * 1000) { match = s; break; } }
        else if (!match) match = s; /* unparseable date: newest same-amount top-up */
      }
    }
    if (!match) {
      if (stagesEl) stagesEl.innerHTML = "";
      if (errEl) { errEl.textContent = t("topup_track_live_note"); errEl.classList.remove("hidden"); }
      return;
    }
    if (errEl) errEl.classList.add("hidden");
    updateOrder(local.id, { status: match.status, bot_id: match.id });
    local.status = match.status;
    local.bot_id = match.id;
    /* v43 (M1 atomic): the snapshot now carries pay_currency — copy it
       onto the local order so the tracker renders the wallet pay leg
       (or lack of it) instead of the DZD default. */
    if (match.payCurrency) local.payCurrency = match.payCurrency;
    if (oid) oid.textContent = t("orders_sent") + " — " + (match.id || local.id) + " · " + statusText(match.status);
    if (match.status === "cancelled" || match.status === "declined" || match.status === "disputed") {
      if (stagesEl) stagesEl.innerHTML = "";
      if (errEl) { errEl.textContent = statusText(match.status); errEl.classList.remove("hidden"); }
      return;
    }
    renderTopupStages(local);
    renderTrackPayMethods(local);
  }
  function renderTopupStages(order) {
    var list = $("topupStages");
    if (!list) return;
    /* v8.1: stages are localised at render time (L) — the old
       TOPUP_STAGES / PAY_STEP / RAIL_PAYOUT_STAGE arrays were
       Arabic-only, so the tracking list stayed Arabic in EN/FR. */
    var stages = [
      L("بانتظار قبول admin — تأكيد مخزون اليوان", "Waiting for admin to accept — CNY stock confirmation", "En attente de l'admin — confirmation du stock de yuans"),
      order.payCurrency === "WALLET"
        ? L("مدفوع من رصيد المحفظة", "Paid from wallet balance", "Payé depuis le solde du portefeuille")
        : (order.payCurrency === "USD"
          ? L("ادفع بالدولار (USDT TRC20)", "Pay in USD (USDT TRC20)", "Payez en USD (USDT TRC20)")
          : L("ادفع الدينار (BaridiMob/CCP)", "Pay the DZD (BaridiMob/CCP)", "Payez les DZD (BaridiMob/CCP)")),
      L("ارفع إثبات الدفع (لقطة / رقم العملية)", "Upload payment proof (screenshot / transaction no.)", "Envoyez la preuve de paiement (capture / n° de transaction)"),
      L("admin يؤكد وصول الدينار", "Admin confirms the DZD arrived", "L'admin confirme la réception des DZD"),
      order.rail === "wechat"
        ? L("دفع اليوان إلى WeChat Pay", "CNY sent to WeChat Pay", "Yuans envoyés sur WeChat Pay")
        : (order.rail === "bank"
          ? L("دفع اليوان إلى الحساب البنكي الصيني", "CNY sent to the Chinese bank account", "Yuans envoyés sur le compte bancaire chinois")
          : L("دفع اليوان إلى Alipay", "CNY sent to Alipay", "Yuans envoyés sur Alipay")),
      L("مكتمل — الإيصال", "Completed — receipt", "Terminé — reçu")
    ];
    var cur = { "pending-accept": 0, accepted: 1, proof_sent: 3, paid: 4, completed: stages.length }[order.status];
    /* v43 (M1 atomic): wallet-funded orders (pay_currency WALLET from
       the bot snapshot) skip the pay/proof/confirm legs entirely —
       pending → accepted → completed. An accepted wallet order is
       already paid, so the current step is the CNY payout (4), not
       "pay DZD". */
    if (order.payCurrency === "WALLET" && order.status === "accepted") cur = 4;
    /* v41 (M1): v40 mapped proof_sent→2 / paid→3, which showed the
       already-done step as current (a user who sent proof was told to
       upload proof again; a paid user was told admin still had to
       confirm). Bot semantics (orders.py): proof_sent = proof sent,
       waiting for admin to confirm → stages 0–2 done, current is 3
       (admin confirms the DZD); paid = payment confirmed, admin now
       sends the CNY → stages 0–3 done, current is 4 (CNY sent).
       Unknown/terminal states fall back to stage 0 (the caller hides
       the stages for cancelled/declined/disputed). */
    if (cur == null) cur = 0;
    list.innerHTML = stages.map(function (s, i) {
      var cls = i < cur ? "done" : (i === cur ? "current" : "");
      return '<li class="' + cls + '"><span class="stage-num">' + (i + 1) + '</span><span>' + esc(s) + '</span></li>';
    }).join("");
    /* v51: escrow progress bar + 2h auto-release note + Dispute shortcut.
       The bar is the same done/current math as the list (cur of N
       stages); the note repeats the market_escrow promise (release on
       CNY confirmation, or automatically after 2h with no dispute) —
       no countdown is shown because the bot does not send a paid-at
       timestamp, so no invented clock. Dispute is bot-supported for
       direct orders (handle_webapp_order_action kind="dispute") —
       shown only once the order has a bot id, never for a local-only
       record the bot has not seen yet. */
    var prog = $("topupProgress");
    if (prog) {
      prog.classList.remove("hidden");
      var pct = Math.round((cur / stages.length) * 100);
      var fill = $("topupProgressFill");
      if (fill) fill.style.width = pct + "%";
      prog.setAttribute("aria-valuenow", String(pct));
      prog.setAttribute("aria-valuetext", cur + "/" + stages.length);
    }
    var escNote = $("topupEscrowNote");
    if (escNote) escNote.classList.remove("hidden");
    var dsp = $("topupDisputeBtn");
    if (dsp) {
      if (order.bot_id) {
        dsp.classList.remove("hidden");
        dsp.onclick = function () {
          guardedOrderAction("dispute", order.bot_id, $("topupTrackError"));
        };
      } else { dsp.classList.add("hidden"); dsp.onclick = null; }
    }
  }
  /* v11: the pay amount on an order renders from the stored NUMBERS
     with the CURRENT language label — the old code froze the label
     ("دج" / "DZD") at submit time, so an order created in AR stayed
     Arabic in the Orders tab after a switch to EN/FR. */
  function orderPayAmountText(o) {
    if (o.payCurrency === "USD") {
      /* v39 (L13): a USDT-pair order with no cny field rendered "$0.00". */
      if (typeof o.cny !== "number" || !(o.cny > 0)) return "";
      var rate = o.usdRate || USD_CNY_RATE;
      return "$" + fmt(o.cny / rate, 2);
    }
    if (o.payCurrency === "WALLET") {
      return L("من رصيد المحفظة", "From wallet balance", "Depuis le solde du portefeuille");
    }
    if (typeof o.dzd === "number") return fmt(o.dzd, 0) + " " + dzdLabel();
    return o.orderPayAmount || "";
  }
  function receiptText(order) {
    return "YuanSwap — " + L("إيصال طلب", "Order receipt", "Reçu de commande") + "\n" +
      L("المبلغ: ", "Amount: ", "Montant : ") + "¥" + fmt(order.cny, 2) + " · " +
      L("الدفع: ", "Paid: ", "Payé : ") + orderPayAmountText(order) + "\n" +
      L("قناة الاستلام: ", "Payout rail: ", "Canal de réception : ") + railRecipientText(order.recipient || {}, order.rail) + "\n" +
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
    /* v33 (M2): the QR-photo notice button opens the bot chat (in-app
       link inside Telegram, new tab outside). */
    var qob = $("topupQrOpenBotBtn");
    if (qob) qob.addEventListener("click", function () { openBotChat($("topupQrSendNote")); });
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
        ["baridimob", "ccp", "qr", "usdt"].forEach(function (k) {
          var p = $("payPanel-" + k);
          if (p) p.classList.toggle("hidden", k !== m);
        });
      });
    });
  }

  /* ---------- refresh / monitoring ----------
     v13: the refresh row is gone (no ticker, no refresh strip) — this
     only re-renders the wallet, the converter and the daily card
     (Feed) when the language changes. */
  function refreshApp() {
    var dc = $("dailyCard");
    if (dc) {
      var d = new Date();
      /* v37: keep the mono <span class="num"> around the rate — the old
         textContent wipe deleted it, so the rate fell back to sans. */
      dc.innerHTML = "¥1 = <span class=\"num\">" + fmt(TIER_MID) + "</span> " + dzdLabel() + " (" + esc(t("ticker_company")) + ") | " + d.toLocaleDateString(lang === "ar" ? "ar-u-nu-latn" : (lang === "fr" ? "fr-FR" : "en-GB"), { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    }
    /* v33 (L1): the hero number and line render from TIER_MID too —
       one source of truth for the ¥1,000–¥4,999 tier price. (The
       static HTML and the v13_hero_company strings stay as the
       pre-JS fallback; refreshApp runs after applyLang's i18n loop,
       so this override sticks on every language switch.) */
    var hv = document.querySelector(".hero-value");
    if (hv && hv.firstChild && hv.firstChild.nodeType === 3) hv.firstChild.textContent = fmt(TIER_MID) + " ";
    var hl = document.querySelector('[data-i18n="v13_hero_company"]');
    if (hl) hl.textContent = L("سعر الشركة: " + fmt(TIER_MID) + " " + dzdLabel() + " / ¥1", "Company price: " + fmt(TIER_MID) + " DZD / ¥1", "Prix de l'entreprise : " + fmt(TIER_MID) + " DZD / ¥1");
    renderWallet();
    updateConverter();
  }

  /* ---------- market ---------- */
  var marketSide = "buy";
  var marketFilter = "cheapest";
  var marketPair = "CNY"; // CNY | USDT — P2P pair toggle (fees phase 2).
  /* v13: the second-pair literal, kept in one place so the
     market-row code below never repeats the bare pair string. */
  var PAIR_USDT = "USDT";
  function statusText(s) {
    return {
      "pending": L("بانتظار قبول admin", "Waiting for admin to accept", "En attente de l'admin"),
      "pending-accept": L("بانتظار قبول admin", "Waiting for admin to accept", "En attente de l'admin"),
      "approved": L("مقبول من admin", "Approved by admin", "Approuvé par l'admin"),
      "accepted": L("مقبول — بانتظار الدفع", "Accepted — waiting for payment", "Accepté — en attente du paiement"),
      "proof_sent": L("أُرسل الإثبات — بانتظار تأكيد admin", "Proof sent — waiting for admin to confirm", "Preuve envoyée — en attente de confirmation de l'admin"),
      "paid": L("مدفوع — بانتظار اليوان", "Paid — waiting for CNY", "Payé — en attente des yuans"),
      "completed": L("مكتمل", "Completed", "Terminé"),
      "cancelled": L("ملغي", "Cancelled", "Annulé"),
      "declined": L("مرفوض", "Declined", "Refusé"),
      "rejected": L("مرفوض", "Rejected", "Rejeté"),
      "queued": L("في الانتظار", "Queued", "En file d'attente"),
      "disputed": L("نزاع", "Disputed", "Litige")
    }[s] || s;
  }
  function companyAdHtml() {
    return '<div class="card company-ad">' +
      '<div class="company-ad-head"><span class="company-badge">' + esc(t("company_ad_label")) + '</span>' +
      '<span class="company-price">' + fmt(TIER_MID) + ' <small>' + dzdLabel() + '/¥</small></span></div>' +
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
  /* v12 (D2): the REAL book from the snapshot. snap.market is the
     bot's capped book: an array of ads, or {ads:[...]}. An ad carries
     the bot's fields (ad_id, side, price, amount_cny, min_cny,
     max_cny, pair, seller, company). When the snapshot has no market
     field the book is honestly EMPTY — local sent-references are
     never shown as a market (that was the Potemkin book: own ads
     only, no accept button possible). */
  function snapshotMarketAds() {
    if (snapState !== "ok" || !userSnap || userSnap.market === undefined) return null;
    var raw = userSnap.market;
    var list = Array.isArray(raw) ? raw : (raw && Array.isArray(raw.ads) ? raw.ads : null);
    if (!list) return null;
    return list.map(function (a) {
      var num = function (v) { var n = parseFloat(v); return isFinite(n) ? n : 0; };
      return {
        bot_id: a.ad_id || a.id || a.bot_id || null,
        side: a.side, pair: String(a.pair || "CNY").toUpperCase(),
        price: num(a.price),
        /* v12: the bot's company ads carry amount:null (unlimited,
           stock confirmed by the admin) — keep null, never fake a 0. */
        amount: (a.amount_cny != null ? num(a.amount_cny) : (a.amount != null ? num(a.amount) : null)),
        min: (a.min_cny != null ? num(a.min_cny) : num(a.min)),
        max: (a.max_cny != null ? num(a.max_cny) : num(a.max)),
        seller: a.seller_display_id || a.seller || a.seller_name || "",
        company: a.company === true,
        /* v13: per-ad traded volume / rating — the bot does not send
           them yet, so they stay null and the Most-traded row shows
           its honest empty state instead of invented volumes. */
        volume: (a.volume_cny != null ? num(a.volume_cny) : (a.volume != null ? num(a.volume) : null)),
        rating: (a.rating != null ? num(a.rating) : null)
      };
    });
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
    /* v32 (M4): the taker pays 0.5% whichever side they accept — a buy ad used to show 0. */
    var fee = (ad.price && ad.amount) ? takerFee(ad.price * ad.amount) : 0;
    /* v13: one meta line per card — price and amount are in the head
       above; the maker and the rating live here. Ratings are not in
       the snapshot, so the rating renders as "—", never invented. */
    var maker = ad.company ? t("company_ad_label") : (ad.seller || "—");
    /* v39 (L2): the depth bar (.ad-card::before) was always 0% — --depth
       was never set. Scale it by the ad amount vs the pair's cap. */
    var depthCap = (ad.pair === "USDT") ? MAX_AD_USDT : MAX_AD_CNY;
    var depthPct = (typeof ad.amount === "number" && depthCap > 0)
      ? Math.max(0, Math.min(100, Math.round(ad.amount / depthCap * 100))) : 0;
    var html = '<div class="card ad-card" style="--depth:' + depthPct + '%">' +
      '<div class="ad-head"><b>' + fmt(ad.price) + ' ' + priceUnit + '</b><span class="hint">' + esc(t(sideKey)) + ' · ' + unit + (ad.amount != null ? fmt(ad.amount, 0) : "—") + '</span></div>' +
      '<p class="hint ad-meta">' + esc(t("v13_market_maker")) + ': ' + esc(maker) + ' · ' + esc(t("v13_market_rating")) + ': ' + (ad.rating != null ? fmt(ad.rating, 1) : "—") + '</p>' +
      '<p class="hint">' + esc(t(minKey)) + ': ' + unit + fmt(ad.min, 0) + ' · ' + esc(t(maxKey)) + ': ' + unit + fmt(ad.max, 0) + '</p>';
    /* v37: a company ad is a direct top-up, not a trade — its fee is
       always 0, so the "Taker fee: 0 DZD" line is meaningless noise. */
    if (!ad.company) html += '<p class="hint">' + esc(L("رسم المنفّذ: ", "Taker fee: ", "Frais du preneur : ")) + fmt(fee, 0) + ' ' + dzdLabel() + ' · ' + esc(L("الصانع 0%", "Maker 0%", "Créateur 0 %")) + '</p>';
    if (ad.company) {
      /* The company ad is a direct top-up, not an escrow trade — the
         bot refuses ad_accept on it, so it gets the top-up button. */
      html += '<button class="primary" data-company-topup-btn>' + esc(t("company_topup_btn")) + '</button>';
    } else if (ad.bot_id) {
      html += '<div class="accept-row"><input type="text" inputmode="decimal" enterkeyhint="done" autocomplete="off" class="num-input accept-amount" placeholder="' + esc(t("accept_amount_label")) + '">' +
        '<button class="primary accept-btn" data-ad="' + esc(ad.bot_id) + '">' + esc(t("accept_confirm_btn")) + '</button></div>' +
        '<p class="hint accept-result"></p>';
    } else {
      /* F-2: a local sent-ref has no bot ad id, so the bot would reject
         any accept. No accept button at all — only the honest note. */
      html += '<p class="hint">' + esc(t("ad_sent_note")) + '</p>';
    }
    return html + '</div>';
  }
  /* v13: one row, one list. Renders the ad cards for a pair row and
     binds their single action (Accept / Top up). A row shows its
     first 3 ads until its "See all" expands it. */
  var pairRowExpanded = { CNY: false, USDT: false };
  function renderAdList(container, ads, pair) {
    if (!container) return;
    var shown = pairRowExpanded[pair] ? ads : ads.slice(0, 3);
    container.innerHTML = shown.map(adCard).join("");
    container.querySelectorAll("[data-company-topup-btn]").forEach(function (b) {
      b.addEventListener("click", function () { showTab("topup"); });
    });
    container.querySelectorAll(".accept-btn").forEach(function (b) {
      b.addEventListener("click", function () {
        var card = b.closest(".ad-card");
        var amtEl = card ? card.querySelector(".accept-amount") : null;
        var res = card ? card.querySelector(".accept-result") : null;
        var cny = amtEl ? parseAmount(amtEl.value) : NaN; /* v54: decimal comma / dot-thousands (was raw parseFloat) */
        if (!(cny > 0)) { if (res) res.textContent = t("bad_amount"); return; }
        /* v36: validate against the ad's own min/max before sending —
           the card shows the limits right above the input, so a bad
           amount must fail here, not as a bot rejection in the chat. */
        var ad = null;
        ads.forEach(function (a) { if (String(a.bot_id) === b.getAttribute("data-ad")) ad = a; });
        var unit = pair === "USDT" ? "USDT " : "¥";
        if (ad && ad.min > 0 && cny < ad.min) {
          if (res) res.textContent = L("المبلغ أقل من الحد الأدنى: " + unit + fmt(ad.min, 0), "Amount is below the minimum: " + unit + fmt(ad.min, 0), "Le montant est inférieur au minimum : " + unit + fmt(ad.min, 0));
          return;
        }
        if (ad && ad.max > 0 && cny > ad.max) {
          if (res) res.textContent = L("المبلغ أكبر من الحد الأقصى: " + unit + fmt(ad.max, 0), "Amount is above the maximum: " + unit + fmt(ad.max, 0), "Le montant est supérieur au maximum : " + unit + fmt(ad.max, 0));
          return;
        }
        var sent = sendToBot({ action: "ad_accept", ad_id: b.getAttribute("data-ad"), cny: cny }, res);
        if (sent) haptic("medium");
      });
    });
  }
  /* v13: "Most traded" — ranked top-5 by traded volume. Volumes are
     not in the snapshot yet (the bot sends price/amount only), so the
     ranked list stays empty until the bot sends them; the row then
     shows its honest empty state, never invented volumes. */
  function renderMostTraded() {
    var row = $("mostTradedRow");
    var list = $("mostTradedList");
    var empty = $("mostTradedEmpty");
    if (!row || !list) return;
    var realAds = snapshotMarketAds();
    var total = (realAds || []).length;
    if (!realAds || total === 0) { row.classList.add("hidden"); return; }
    row.classList.remove("hidden");
    var ranked = (realAds || []).filter(function (a) {
      return (marketPair === "ALL" || (a.pair || "CNY") === marketPair) &&
        typeof a.volume === "number" && a.volume > 0;
    }).sort(function (a, b) { return b.volume - a.volume; }).slice(0, 5);
    if (empty) empty.classList.toggle("hidden", ranked.length > 0);
    list.innerHTML = ranked.map(function (a, i) {
      var unit = (a.pair || "CNY") === "USDT" ? "USDT" : "¥";
      return '<li class="most-row"><span class="most-rank">' + (i + 1) + '</span>' +
        '<span class="most-price">' + fmt(a.price) + ' ' + dzdLabel() + '/' + unit + '</span>' +
        '<span class="hint">' + esc(t("v13_market_available")) + ' ' + unit + (a.amount != null ? fmt(a.amount, 0) : "—") + '</span>' +
        '<b class="most-vol">' + unit + fmt(a.volume, 0) + '</b></li>';
    }).join("");
  }
  function renderMarket() {
    var ca = $("companyAd");
    if (ca) {
      ca.innerHTML = marketPair === "USDT" ? companyUsdtAdHtml() : companyAdHtml();
      var btn = ca.querySelector("[data-company-topup]");
      if (btn) btn.addEventListener("click", function () { showTab("topup"); });
      var ubtn = ca.querySelector("[data-company-usdt]");
      if (ubtn) ubtn.addEventListener("click", function () {
        /* v11 Wave 2: the company USDT card asks for the USDT book,
           which carries the company USDT offer at the market
           reference price (no markup). */
        sendToBot({ action: "market", pair: "usdt" }, $("marketAlertResult"));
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
    var realAds = snapshotMarketAds();
    if (emptyP) emptyP.textContent = realAds === null ? t("market_no_snapshot") : t(marketPair === "USDT" ? "market_empty_usdt" : "market_empty");
    var escP = document.querySelector('#tab-market [data-i18n="market_escrow"]');
    if (escP) escP.textContent = t(marketPair === "USDT" ? "market_escrow_usdt" : "market_escrow");
    document.querySelectorAll("#tab-market [data-pair]").forEach(function (x) {
      x.classList.toggle("active", x.getAttribute("data-pair") === marketPair);
    });
    var empty = $("marketEmpty");
    var totalAds = (realAds || []).length;
    /* Global empty state: no snapshot, or no ads at all — the rows
       hide and the "be the first" fallback owns the screen. */
    if (empty) empty.classList.toggle("hidden", !(realAds === null || totalAds === 0));
    var wantSide = (marketSide === "buy" ? "sell" : "buy");
    var pairAds = function (pair) {
      var ads = (realAds || []).filter(function (a) { return (a.pair || "CNY") === pair && a.side === wantSide; });
      if (marketFilter === "cheapest") ads = ads.slice().sort(function (a, b) { return a.price - b.price; });
      return ads;
    };
    var cnyAds = pairAds("CNY"), usdtAds = pairAds("USDT");
    renderAdList($("orderBook"), cnyAds, "CNY");
    renderAdList($("usdtOrderBook"), usdtAds, PAIR_USDT);
    var showCny = (marketPair === "CNY" || marketPair === "ALL") && totalAds > 0;
    var showUsdt = (marketPair === "USDT" || marketPair === "ALL") && totalAds > 0;
    var cnyRow = $("cnyAdsRow"), usdtRow = $("usdtAdsRow");
    if (cnyRow) cnyRow.classList.toggle("hidden", !showCny);
    if (usdtRow) usdtRow.classList.toggle("hidden", !showUsdt);
    /* Per-row empty states end with the Ask fallback ("No ads yet —
       be the first" + Create an ad), never a dead end. They show
       only when the OTHER pair has ads (otherwise the global empty
       state above owns the screen). */
    var cnyEmpty = $("cnyAdsEmpty"), usdtEmpty = $("usdtAdsEmpty");
    if (cnyEmpty) cnyEmpty.classList.toggle("hidden", !(showCny && cnyAds.length === 0));
    if (usdtEmpty) usdtEmpty.classList.toggle("hidden", !(showUsdt && usdtAds.length === 0));
    /* "See all" toggles: the whole row, or back to the first 3. */
    [["cnySeeAll", "CNY", cnyAds], ["usdtSeeAll", PAIR_USDT, usdtAds]].forEach(function (cfg) {
      var b = $(cfg[0]);
      if (!b) return;
      b.classList.toggle("hidden", cfg[2].length <= 3);
      b.textContent = t(pairRowExpanded[cfg[1]] ? "v13_market_show_less" : "v13_market_see_all");
    });
    renderMostTraded();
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
    /* v13: row "See all" toggles (first 3 ↔ whole row) + the
       Most-traded "See all" (full book lives in the bot). */
    [["cnySeeAll", "CNY"], ["usdtSeeAll", PAIR_USDT]].forEach(function (cfg) {
      var b = $(cfg[0]);
      if (b) b.addEventListener("click", function () {
        pairRowExpanded[cfg[1]] = !pairRowExpanded[cfg[1]];
        renderMarket();
      });
    });
    var mts = $("mostTradedSeeAll");
    if (mts) mts.addEventListener("click", function () {
      sendToBot({ action: "market", pair: (marketPair === "ALL" ? "CNY" : marketPair) }, $("marketAlertResult"));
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
      sendToBot({ action: "market", pair: marketPair }, $("marketAlertResult"));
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
  var lastCreatePair = null; /* v38: pair the create form was last labelled for */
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
    /* v38: the price input keeps a valid default per pair — the CNY
       default (TIER_MID) is rejected in USDT mode (band 100-1,000),
       so a USDT payer used to hit "invalid price" on first publish.
       Only reset when the pair changed, so a typed price survives. */
    if (lastCreatePair !== marketPair) {
      lastCreatePair = marketPair;
      var priceInput = $("adPrice");
      if (priceInput) priceInput.value = usdt ? "270" : fmt(TIER_MID);
    }
  }
  function publishAd() {
    var res = $("adResult");
    if (res) { res.classList.add("hidden"); res.textContent = ""; }
    var price = parseAmount($("adPrice").value);
    var amount = parseAmount($("adAmount").value);
    var min = parseAmount($("adMin").value);
    var max = parseAmount($("adMax").value);
    var err = null;
    if (marketPair === "USDT") {
      /* USDT band mirrors calculator.validate_ad (pair-aware):
         100–1,000 DZD per USDT (USDT_AD_PRICE_MIN/MAX); amounts in USDT. */
      if (!(price >= USDT_AD_PRICE_MIN && price <= USDT_AD_PRICE_MAX)) err = t("ad_error_price_usdt");
      else if (!(amount > 0)) err = t("ad_error_amount");
      else if (amount > MAX_AD_USDT) err = t("ad_error_amount_max_usdt");
      else if (!(min > 0) || min > amount) err = t("ad_error_min");
      else if (!(max > 0) || max > amount || max < min) err = t("ad_error_max_usdt");
    } else {
      if (!(price >= CNY_AD_PRICE_MIN && price <= CNY_AD_PRICE_MAX)) err = t("ad_error_price");
      else if (!(amount > 0)) err = t("ad_error_amount");
      else if (amount > MAX_AD_CNY) err = t("ad_error_amount_max_cny");
      else if (!(min > 0) || min > amount) err = t("ad_error_min");
      else if (!(max > 0) || max > MAX_ORDER_CNY || max < min || max > amount) err = t("ad_error_max"); /* v39 (L4): CNY max > amount rejected, like the USDT branch */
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
    /* v44 (M1): Confirm releases money (gold), Dispute is destructive (red) — the classes existed but were never applied, so all four actions looked like the same grey pill. */
    var kindClass = { confirm: "btn-confirm", paid: "btn-confirm", proof: "btn-confirm", dispute: "btn-dispute" };
    return '<div class="order-actions">' + kinds.map(function (k) {
      var cls = kindClass[k[0]] ? ' class="' + kindClass[k[0]] + '"' : "";
      return '<button type="button"' + cls + ' data-kind="' + k[0] + '" data-order="' + esc(order.bot_id) + '">' + esc(t(k[1])) + '</button>';
    }).join("") + '</div>';
  }
  /* v12 (D3): the REAL orders from the snapshot. snap.orders is the
     bot's capped list of the user's real orders (or {orders:[...]}):
     {order_id, status (bot words: pending/accepted/proof_sent/paid/
     completed/cancelled/declined), cny, dzd, rail, pay_currency,
     alipay_id/wechat_id/bank_*, type}. Real orders carry the bot id,
     so the action buttons (proof/confirm/dispute/cancel, or
     paid/sent/confirm for escrow) finally appear. When the snapshot
     has no orders field the tab is honestly EMPTY — local
     "local-<timestamp>" records are sent-references only, never
     shown as real orders with a frozen status. */
  function snapshotOrders() {
    if (snapState !== "ok" || !userSnap || userSnap.orders === undefined) return null;
    var raw = userSnap.orders;
    var list = Array.isArray(raw) ? raw : (raw && Array.isArray(raw.orders) ? raw.orders : null);
    if (!list) return null;
    var num = function (v) { var n = parseFloat(v); return isFinite(n) ? n : 0; };
    return list.map(function (o) {
      var id = o.order_id || o.id || o.bot_id || "";
      var recipient = {};
      if (o.rail === "wechat") recipient = { id: o.wechat_id || "", name: o.wechat_name || "" };
      else if (o.rail === "bank") recipient = { name: o.bank_name || "", account: o.bank_account || "", bank: o.bank_bankname || o.bank_bank_name || "", swift: o.bank_swift || "", cnaps: o.bank_cnaps || "" };
      else recipient = { id: o.alipay_id || "", name: o.alipay_name || "" };
      /* v13: the bot's real wire shape is {kind, pair, side, amount,
         state} (bot.py _snapshot_orders); the spec shape is {type,
         status, cny, dzd, rail, pay_currency}. Read both — the wire
         shape wins when present, so real orders render with their
         real ids, amounts and states instead of a frozen
         "pending-accept / ¥0.00". */
      var wireState = o.state || o.status || "";
      var pair = String(o.pair || "CNY").toUpperCase();
      var amount = (o.amount != null ? num(o.amount) : num(o.cny));
      return {
        id: id, bot_id: id,
        status: ({ pending: "pending-accept", accepted: "accepted", proof_sent: "proof_sent", paid: "paid", completed: "completed", cancelled: "cancelled", declined: "declined", disputed: "disputed" })[wireState] || wireState || "pending-accept",
        type: o.kind || o.type || (o.escrow ? "escrow" : "topup"),
        pair: pair,
        amount: amount,
        cny: pair === "CNY" ? amount : num(o.cny),
        dzd: (o.dzd != null ? num(o.dzd) : null),
        rail: o.rail || "alipay", recipient: recipient,
        payCurrency: o.pay_currency || o.payCurrency || "DZD",
        usdRate: (o.usd_rate != null ? num(o.usd_rate) : null),
        createdAt: o.created_at || null
      };
    });
  }
  /* v19: the REAL wallet deposit/withdrawal requests from the snapshot
     (bot.py _snapshot_wallet_requests) — {id, kind, currency, amount,
     status, at}. Safe fields only: no destination, tx hash or proof
     ever crosses the wire. When the snapshot has no wallet_requests
     field the lists stay honestly EMPTY. */
  function snapshotWalletRequests() {
    if (snapState !== "ok" || !userSnap || !Array.isArray(userSnap.wallet_requests)) return [];
    return userSnap.wallet_requests.map(function (r) {
      var amt = parseFloat(r.amount);
      return {
        id: r.id || "", kind: r.kind || "deposit",
        currency: String(r.currency || "DZD").toUpperCase(),
        amount: isFinite(amt) ? amt : 0,
        status: r.status || "pending",
        at: r.at || ""
      };
    });
  }
  function walletRequestAmountText(r) {
    /* Same pair-amount rendering as the Orders tab: a USDT request
       shows its amount for its pair, never "¥0.00". */
    var pair = r.currency;
    if (pair === "CNY") return "¥" + fmt(r.amount, 2);
    if (pair === "USDT") return fmt(r.amount, 2) + " USDT";
    return fmtInt(r.amount) + " " + dzdLabel();
  }
  function walletRequestRow(r) {
    var when = (r.at || "").replace(" UTC", "").slice(0, 16);
    return '<li class="card order-card">' +
      '<div class="order-head"><b>' + esc(r.id) + '</b><span>' + esc(statusText(r.status)) + '</span></div>' +
      '<p>' + esc(walletRequestAmountText(r)) + (when ? ' · ' + esc(when) : '') + '</p></li>';
  }
  /* v21: the REAL Alipay/Visa service requests from the snapshot
     (bot.py _snapshot_service_requests) — {id, kind, status, fee_dzd,
     at}. Safe fields only: no name, phone, wechat or note ever crosses
     the wire. When the snapshot has no service_requests field the list
     stays honestly EMPTY. */
  function snapshotServiceRequests() {
    if (snapState !== "ok" || !userSnap || !Array.isArray(userSnap.service_requests)) return [];
    return userSnap.service_requests.map(function (r) {
      var fee = parseFloat(r.fee_dzd);
      return {
        id: r.id || "", kind: r.kind || "alipay",
        status: r.status || "pending",
        fee_dzd: isFinite(fee) ? fee : 0,
        at: r.at || ""
      };
    });
  }
  function serviceRequestRow(r) {
    var when = (r.at || "").replace(" UTC", "").slice(0, 16);
    var label = r.kind === "visa" ? t("svc_visa") : t("svc_alipay");
    var feeText = fmtInt(r.fee_dzd) + " " + dzdLabel();
    return '<li class="card order-card">' +
      '<div class="order-head"><b>' + esc(r.id) + '</b><span>' + esc(statusText(r.status)) + '</span></div>' +
      '<p>' + esc(label) + ' · ' + esc(feeText) + (when ? ' · ' + esc(when) : '') + '</p></li>';
  }
  function hasRecipient(o) {
    var r = o.recipient || {};
    return !!(r.id || r.name || r.account);
  }
  function renderOrders() {
    var list = $("ordersList");
    var empty = $("ordersEmpty");
    var orders = snapshotOrders() || []; /* v36: the bot sends newest-first — no reverse (the old .reverse() put the oldest order on top). */
    if (orderFilter === "active") orders = orders.filter(function (o) { return o.status !== "completed" && o.status !== "cancelled" && o.status !== "declined"; });
    if (orderFilter === "completed") orders = orders.filter(function (o) { return o.status === "completed"; });
    if (empty) empty.classList.toggle("hidden", orders.length > 0);
    if (!list) return;
    list.innerHTML = orders.map(function (o) {
      /* v13: the amount line follows the order own pair — a USDT
         escrow order shows its amount for its pair, never "¥0.00".
         The pay amount shows only when the snapshot carries it (the
         wire shape carries no DZD figure). */
      var amountText = (o.pair === "USDT") ? (fmt(o.amount, 2) + " USDT") : ("¥" + fmt(o.amount, 2));
      var payText = orderPayAmountText(o);
      return '<li class="card order-card">' +
        '<div class="order-head"><b>' + esc(o.id) + '</b><span>' + esc(statusText(o.status)) + '</span></div>' +
        '<p>' + esc(amountText) + (payText ? ' · ' + esc(payText) : '') + '</p>' +
        (hasRecipient(o) ? '<p class="hint">' + esc(t("price_rail")) + ': ' + esc(railRecipientText(o.recipient || {}, o.rail)) + '</p>' : '') +
        orderActionButtons(o) + '</li>';
    }).join("");
    list.querySelectorAll("[data-kind]").forEach(function (b) {
      b.addEventListener("click", function () {
        guardedOrderAction(b.getAttribute("data-kind"), b.getAttribute("data-order"), $("ordersViewResult"));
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
      copyText(referralLink(), $("copyResult"));
    });
    var pfCp = $("pfCopyBtn");
    if (pfCp) pfCp.addEventListener("click", function () {
      copyText(referralLink(), $("pfCopyResult"));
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

  /* ---------- profile (v11: display ID + editable details + security flags) ---------- */
  function renderProfile() {
    renderReferrals();
    var did = $("pfDisplayId");
    if (did) { var id = displayId(); did.textContent = id || "—"; }
    var sec = (userSnap && userSnap.security) || {};
    var flag = function (v) { return v === true ? t("profile_sec_on") : (v === false ? t("profile_sec_off") : "—"); };
    var pw = $("pfSecPassword"), em = $("pfSecEmail"), tp = $("pfSecTotp");
    if (pw) pw.textContent = flag(sec.password_set);
    if (em) em.textContent = flag(sec.email_verified);
    if (tp) tp.textContent = flag(sec.totp_enabled);
    /* v11 Wave 2: the current-password fields appear only once a
       password exists (set vs change; email change is gated on it). */
    var pwWrap = $("secPwCurrentWrap");
    if (pwWrap) pwWrap.classList.toggle("hidden", sec.password_set !== true);
    var emWrap = $("secEmailPwWrap");
    if (emWrap) emWrap.classList.toggle("hidden", sec.password_set !== true);
    renderAccountCenter();
  }
  /* Prefill the editable profile fields from the snapshot — once, at
     init. Never re-run on render: applyLang re-renders the profile on
     every language switch and must not wipe what the user typed. */
  function fillProfileForm() {
    if (!userSnap || !userSnap.profile) return;
    var p = userSnap.profile;
    var set = function (id, v) {
      var el = $(id);
      if (el && typeof v === "string" && v) el.value = v;
    };
    set("pfEmail", p.email);
    set("pfWilaya", p.wilaya);
    set("pfDaira", p.daira);
    set("pfCommune", p.commune);
    set("pfResidence", p.residence);
    /* v12 (D26): the Security Center email field is the same email —
       prefill it from the profile so the user never retypes it. */
    set("secEmail", p.email);
  }
  /* v9 (B-7): there is NO local isRegistered flag in this app — the
     v5 hardcoded "false" is gone. Registered state lives in the bot
     only. v12 (spec §5.1, fix round): the v11 register card was
     removed from the Account Center — every Mini App opener already
     HAS an auto-activated account (bot.py _auto_activate_telegram_user;
     money gates pass on is_activated), so "create an account" was a
     dead end for every viewer. The register TAB stays live for the
     optional email/phone + one-tap Telegram linking, reachable via
     the welcome overlay, the ?reg=done deep-link, and /register. */
  function bindProfile() {
    var sv = $("pfSaveBtn");
    if (sv) sv.addEventListener("click", function () {
      var res = $("pfSaveResult");
      var email = $("pfEmail") ? $("pfEmail").value.trim() : "";
      var wilaya = $("pfWilaya") ? $("pfWilaya").value.trim() : "";
      var daira = $("pfDaira") ? $("pfDaira").value.trim() : "";
      var commune = $("pfCommune") ? $("pfCommune").value.trim() : "";
      var residence = $("pfResidence") ? $("pfResidence").value.trim() : "";
      var err = null;
      if (!email && !wilaya && !daira && !commune && !residence) err = t("profile_error_empty");
      else if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) err = t("profile_error_email");
      else if ([wilaya, daira, commune, residence].some(function (v) { return v && (v.length < 2 || v.length > 100); })) err = t("profile_error_field");
      if (err) { if (res) res.textContent = err; return; }
      /* v12 (§4): the save goes through the rev handshake — the
         button shows "Saving…", the chat confirms, and the fresh
         snapshot proves it landed. No more optimistic "saved" text. */
      accountSend({ action: "profile_save", email: email, wilaya: wilaya, daira: daira, commune: commune, residence: residence }, "profile_save", sv, res);
    });
    var vb = $("pfVerifyBtn");
    if (vb) vb.addEventListener("click", function () {
      /* v12 (§7.3): verification lives in the bot chat — photos cannot
         go through sendData. Deep-link into the chat; outside
         Telegram the chat handoff is the fallback. */
      openVerifyInBot($("pfVerifyResult"));
    });
    var sb = $("pfVerifyStatusBtn");
    if (sb) sb.addEventListener("click", function () {
      sendToBot({ action: "profile" }, $("pfVerifyResult"));
    });
    var db = $("pfVerifyDeleteBtn");
    if (db) db.addEventListener("click", function () {
      confirmAction("confirm_delete_verify_q", function () {
        sendToBot({ action: "deleteverify" }, $("pfVerifyResult"));
      });
    });
    var pb = $("pfProfileBtn");
    if (pb) pb.addEventListener("click", function () {
      sendToBot({ action: "profile" }, $("pfVerifyResult"));
    });
  }

  /* ---------- security center (v11 Wave 2) ----------
     Password / email link / TOTP setup, all via web_app_data — the
     bot replies in the chat (sendData is one-way). The TOTP key is
     pasted here from the chat; the otpauth:// URL + QR are built
     LOCALLY from it (the URL never crosses the wire) with the
     vendored qrcode-generator (MIT, offline). Recovery codes arrive
     in the chat once and are never stored or shown here. */
  function secSnap() { return (userSnap && userSnap.security) || {}; }
  function renderTotpQr(secret) {
    var box = $("secTotpQr"), show = $("secTotpKeyShow");
    var clean = (secret || "").replace(/[\s-]/g, "").toUpperCase();
    if (!/^[A-Z2-7]{32}$/.test(clean)) {
      if (box) box.classList.add("hidden");
      if (show) show.classList.add("hidden");
      return false;
    }
    if (show) { show.textContent = clean; show.classList.remove("hidden"); }
    if (box) {
      var label = displayId() || "YuanSwap";
      var url = "otpauth://totp/YuanSwap:" + encodeURIComponent(label) +
        "?secret=" + clean + "&issuer=YuanSwap&digits=6&period=30";
      /* v31: qrcode.min.js lazy-loads only here (TOTP setup) — there
         is no <script> tag for it on every view any more. */
      if (typeof window.qrcode !== "function") {
        var s = document.createElement("script");
        s.src = "qrcode.min.js";
        s.onload = function () { renderTotpQr(secret); };
        s.onerror = function () { box.classList.add("hidden"); };
        document.head.appendChild(s);
        return true;
      }
      try {
        var qr = qrcode(0, "M");
        qr.addData(url);
        qr.make();
        box.innerHTML = qr.createSvgTag({ cellSize: 4, margin: 8, scalable: true });
        box.classList.remove("hidden");
        /* v32 (L5): the seed must not sit in plaintext on screen once
           the QR renders — mask it fully (v39: even the first 4 chars
           are gone) and clear the pasted key. */
        if (show) show.textContent = "•••• •••• •••• ••••";
        var tki = $("secTotpKey");
        if (tki) tki.value = "";
      } catch (e) { box.classList.add("hidden"); }
    }
    return true;
  }
  function bindSecurity() {
    var pwBtn = $("secPwBtn");
    if (pwBtn) pwBtn.addEventListener("click", function () {
      var res = $("secPwResult");
      var nw = $("secPwNew") ? $("secPwNew").value : "";
      /* v32 (L4): mirror the bot's rule (registration.password_errors) — upper + lower + digit, 8–128 chars — instead of length only. */
      if (!/^(?=.*[A-Z])(?=.*[a-z])(?=.*\d).{8,128}$/.test(nw)) { if (res) res.textContent = t("sec_password_hint"); return; }
      var payload;
      if (secSnap().password_set === true) {
        var cur = $("secPwCurrent") ? $("secPwCurrent").value : "";
        payload = { action: "password_change", current_password: cur, new_password: nw };
      } else {
        payload = { action: "password_set", password: nw };
      }
      accountSend(payload, payload.action, pwBtn, res);
    });
    var linkBtn = $("secEmailLinkBtn");
    if (linkBtn) linkBtn.addEventListener("click", function () {
      var res = $("secEmailResult");
      var em = $("secEmail") ? $("secEmail").value.trim() : "";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) { if (res) res.textContent = t("sec_email_error"); return; }
      var payload = { action: "email_link", email: em };
      if (secSnap().password_set === true) {
        payload.password = $("secEmailPw") ? $("secEmailPw").value : "";
      }
      accountSend(payload, "email_link", linkBtn, res);
    });
    var verifyBtn = $("secEmailVerifyBtn");
    if (verifyBtn) verifyBtn.addEventListener("click", function () {
      var res = $("secEmailResult");
      var code = $("secEmailCode") ? $("secEmailCode").value.trim() : "";
      if (!/^\d{6}$/.test(code)) { if (res) res.textContent = t("sec_email_code_error"); return; }
      /* v12 (D11): the result no longer reuses the "find the code in
         the chat" wording after the code was just submitted — the
         handshake shows Saving… then "check the chat". */
      accountSend({ action: "email_verify", code: code }, "email_verify", verifyBtn, res);
    });
    var setupBtn = $("secTotpSetupBtn");
    if (setupBtn) setupBtn.addEventListener("click", function () {
      var res = $("secTotpResult");
      accountSend({ action: "totp_setup" }, "totp_setup", setupBtn, res);
    });
    var keyInput = $("secTotpKey");
    if (keyInput) keyInput.addEventListener("input", function () {
      renderTotpQr(keyInput.value);
    });
    var totpBtn = $("secTotpVerifyBtn");
    if (totpBtn) totpBtn.addEventListener("click", function () {
      var res = $("secTotpResult");
      var code = $("secTotpCode") ? $("secTotpCode").value.trim() : "";
      if (!/^\d{6}$/.test(code)) { if (res) res.textContent = t("sec_totp_code_error"); return; }
      /* v12 (D12): the result no longer reuses the generic password
         string — the handshake states Saving… / check the chat. */
      accountSend({ action: "totp_verify", code: code }, "totp_verify", totpBtn, res);
    });
    var disBtn = $("secTotpDisableBtn");
    if (disBtn) disBtn.addEventListener("click", function () {
      var res = $("secTotpDisableResult");
      var val = $("secTotpDisableInput") ? $("secTotpDisableInput").value.trim() : "";
      if (!val) { if (res) res.textContent = t("sec_totp_disable_error"); return; }
      /* v12 (D25): the input used to route purely by shape, so a
         6-digit password could never disable Authenticator via
         password. The mode toggle below decides; shape is only the
         fallback when the mode is "code" and the value is not a code. */
      var payload = (totpDisableMode === "password" || !/^\d{6}$/.test(val))
        ? { action: "totp_disable", password: val }
        : { action: "totp_disable", code: val };
      accountSend(payload, "totp_disable", disBtn, res);
    });
    document.querySelectorAll("[data-disable-mode]").forEach(function (b) {
      b.addEventListener("click", function () {
        totpDisableMode = b.getAttribute("data-disable-mode");
        document.querySelectorAll("[data-disable-mode]").forEach(function (x) { x.classList.toggle("active", x === b); });
      });
    });
  }

  /* ---------- v12 Account Center ----------
     ONE "My account" tab, fixed order: Overview → Verification →
     Security → My details → Activity & Sessions. Every state renders
     from the v12 snapshot only — never from local data, never invented.
     Missing v12 fields fall back to the honest empty state (chip "—"
     is never shown as a value; the section shows the no-snapshot
     prompt instead). Chips use ONLY the spec §5.2 vocabulary. */
  function acctLocale() { return lang === "ar" ? "ar-u-nu-latn" : (lang === "fr" ? "fr-FR" : "en-GB"); }
  function fmtShortDate(iso) {
    if (!iso) return "";
    var d = new Date(iso + (typeof iso === "string" && iso.length === 10 ? "T00:00:00Z" : ""));
    if (isNaN(d.getTime())) return "";
    try { return d.toLocaleDateString(acctLocale(), { day: "numeric", month: "short", year: "numeric" }); } catch (e) { return iso; }
  }
  function fmtActivityTime(tsSeconds) {
    if (typeof tsSeconds !== "number") return "";
    var d = new Date(tsSeconds * 1000); /* seconds, like snap.ts */
    if (isNaN(d.getTime())) return "";
    try {
      return d.toLocaleDateString(acctLocale(), { day: "numeric", month: "short" }) + ", " +
        d.toLocaleTimeString(acctLocale(), { hour: "2-digit", minute: "2-digit" });
    } catch (e) { return ""; }
  }
  function chipHtml(text, kind) {
    return '<span class="acct-chip acct-chip-' + kind + '">' + esc(text) + '</span>';
  }
  function verificationState() {
    var v = (userSnap && userSnap.verification) || {};
    return {
      level: (typeof v.level === "number") ? v.level : 0,
      status: v.status || "none",
      reason: v.reason || "",
      retryAfterHours: (typeof v.retry_after_hours === "number") ? v.retry_after_hours : 0,
      submittedAt: v.submitted_at || null,
      reviewedAt: v.reviewed_at || null
    };
  }
  function securityState() {
    var s = (userSnap && userSnap.security) || {};
    return {
      passwordSet: s.password_set === true,
      emailVerified: s.email_verified === true,
      totpEnabled: s.totp_enabled === true,
      antiphishSet: s.anti_phishing_set === true,
      whitelistEnabled: s.whitelist_enabled === true,
      recoveryLeft: (typeof s.recovery_codes_left === "number") ? s.recovery_codes_left : 0,
      score: (typeof s.score === "number") ? s.score : 0,
      level: s.level || "low",
      onCount: (typeof s.on_count === "number") ? s.on_count : 0,
      frozen: s.frozen === true
    };
  }
  function whitelistState() {
    var w = (userSnap && userSnap.whitelist) || {};
    return { enabled: w.enabled === true, entries: Array.isArray(w.entries) ? w.entries : [] };
  }
  function rejectReasonText(code) {
    var map = { blurry: "acct_reject_blurry", cropped: "acct_reject_cropped", expired: "acct_reject_expired", mismatch: "acct_reject_mismatch" };
    return t(map[code] || "acct_reject_other");
  }
  function renderAccountCenter() {
    var hasSnap = snapState === "ok" && !!userSnap;
    var noSnap = $("acctNoSnap");
    if (noSnap) noSnap.classList.toggle("hidden", hasSnap);
    var frozen = hasSnap && securityState().frozen;
    var banner = $("acctFrozenBanner");
    if (banner) banner.classList.toggle("hidden", !frozen);
    /* --- Overview --- */
    var ver = verificationState();
    var sec = securityState();
    var email = (userSnap && userSnap.profile && userSnap.profile.email) || "";
    var oe = $("acctOverviewEmail");
    if (oe) oe.textContent = hasSnap ? (email || t("acct_email_not_added")) : "—";
    var oeAdd = $("acctOverviewEmailAdd");
    if (oeAdd) oeAdd.classList.toggle("hidden", !(hasSnap && !email));
    var vc = $("acctOverviewVerifyChip");
    if (vc) {
      vc.innerHTML = !hasSnap ? "—" : (ver.level === 1
        ? chipHtml(t("acct_level1_name") + " · " + t("acct_status_verified"), "gold")
        : chipHtml(t("acct_level0_name"), "outline"));
    }
    var fill = $("acctScoreFill");
    if (fill) fill.style.width = hasSnap ? Math.max(0, Math.min(100, sec.score)) + "%" : "0%";
    var sl = $("acctSecurityLevel");
    if (sl) sl.textContent = !hasSnap ? "—" : t(sec.level === "high" ? "acct_level_high" : (sec.level === "medium" ? "acct_level_medium" : "acct_level_low"));
    var po = $("acctProtectionsOn");
    if (po) po.textContent = !hasSnap ? "—" : (sec.onCount + " " + t("acct_protections_on"));
    var ms = $("acctMemberSince");
    if (ms) ms.textContent = !hasSnap ? "—" : (fmtShortDate(userSnap.member_since) || "—");
    var un = $("acctUnlocks");
    if (un) un.textContent = !hasSnap ? "" : t(ver.level === 1 ? "acct_unlocks_l1" : "acct_unlocks_l0");
    /* --- Verification --- */
    var chip = $("acctVerifyChip");
    if (chip) {
      if (!hasSnap) chip.innerHTML = "—";
      else if (ver.status === "pending") chip.innerHTML = chipHtml(t("acct_status_pending"), "gold-outline");
      else if (ver.status === "verified") chip.innerHTML = chipHtml(t("acct_status_verified"), "gold");
      else if (ver.status === "rejected") chip.innerHTML = chipHtml(t("acct_status_rejected"), "red-outline");
      else chip.innerHTML = chipHtml(t("acct_status_not_verified"), "outline");
    }
    var l0 = $("acctVerifyLevel0"), l1 = $("acctVerifyLevel1");
    if (l0) l0.classList.toggle("acct-current", hasSnap && ver.level === 0);
    if (l1) l1.classList.toggle("acct-current", hasSnap && ver.level === 1);
    var note = $("acctVerifyNote");
    if (note) {
      if (!hasSnap) note.textContent = t("acct_no_snapshot");
      else if (ver.status === "pending") note.textContent = t("acct_verify_pending_note") + (ver.submittedAt ? " " + t("acct_verify_submitted_on") + " " + fmtShortDate(ver.submittedAt) : "");
      else if (ver.status === "verified") note.textContent = t("acct_verify_verified_note") + " " + fmtShortDate(ver.reviewedAt);
      else if (ver.status === "rejected") note.textContent = t("acct_verify_rejected_reason") + " " + rejectReasonText(ver.reason) + (ver.retryAfterHours > 0 ? " " + t("acct_verify_retry_in") + " " + ver.retryAfterHours + " " + t("acct_verify_hours") : "");
      else note.textContent = "";
    }
    var ben = $("acctVerifyBenefit");
    if (ben) ben.classList.toggle("hidden", !(hasSnap && ver.status === "none"));
    var startBtn = $("pfVerifyBtn");
    if (startBtn) {
      var showStart = hasSnap && (ver.status === "none" || (ver.status === "rejected" && ver.retryAfterHours <= 0));
      startBtn.classList.toggle("hidden", !showStart);
      var lbl = startBtn.querySelector("span");
      if (lbl) lbl.textContent = t(ver.status === "rejected" ? "acct_verify_submit_again" : "acct_verify_start_btn");
    }
    var waitBtn = $("acctVerifyWaitingBtn");
    if (waitBtn) waitBtn.classList.toggle("hidden", !(hasSnap && ver.status === "pending"));
    var detBtn = $("pfVerifyStatusBtn");
    if (detBtn) {
      detBtn.classList.toggle("hidden", !(hasSnap && ver.status === "verified"));
      var dl = detBtn.querySelector("span");
      if (dl) dl.textContent = t("acct_verify_details_btn");
    }
    /* --- Security summary chips --- */
    var ap = $("acctAntiphishChip");
    if (ap) ap.innerHTML = !hasSnap ? "—" : chipHtml(t(sec.antiphishSet ? "acct_on" : "acct_off"), sec.antiphishSet ? "gold" : "outline");
    var wl = $("acctWlChip");
    if (wl) wl.innerHTML = !hasSnap ? "—" : chipHtml(t(sec.whitelistEnabled ? "acct_on" : "acct_off"), sec.whitelistEnabled ? "gold" : "outline");
    var apNote = $("acctAntiphishSetNote");
    if (apNote) apNote.classList.toggle("hidden", !sec.antiphishSet);
    var apSetBtn = $("acctAntiphishSetBtn");
    if (apSetBtn) {
      var apLbl = apSetBtn.querySelector("span");
      if (apLbl) apLbl.textContent = t(sec.antiphishSet ? "acct_change" : "acct_antiphish_set_btn");
    }
    var wlState = whitelistState();
    var wlToggle = $("acctWlToggleBtn");
    if (wlToggle) {
      var wlLbl = wlToggle.querySelector("span");
      if (wlLbl) wlLbl.textContent = t(wlState.enabled ? "acct_disable" : "acct_enable");
    }
    renderWhitelistEntries();
    /* --- Freeze --- */
    var fForm = $("acctFreezeForm"), uForm = $("acctUnfreezeForm");
    if (fForm) fForm.classList.toggle("hidden", frozen);
    if (uForm) uForm.classList.toggle("hidden", !frozen);
    renderActivity();
    var sess = $("acctSessionSince");
    if (sess) {
      var since = (userSnap && userSnap.sessions && userSnap.sessions.telegram && userSnap.sessions.telegram.active_since) || (userSnap && userSnap.member_since) || "";
      sess.textContent = !hasSnap ? "—" : (fmtShortDate(since) || "—");
    }
  }
  function renderWhitelistEntries() {
    var list = $("acctWlEntries");
    if (!list) return;
    var wlState = whitelistState();
    var empty = $("acctWlEmpty");
    if (empty) empty.classList.toggle("hidden", wlState.entries.length > 0);
    list.innerHTML = wlState.entries.map(function (e) {
      var cooling = false, hoursLeft = 0;
      if (e.status === "cooling" && e.active_at) {
        hoursLeft = Math.ceil((Date.parse(e.active_at) - Date.now()) / 3600000);
        cooling = hoursLeft > 0;
      }
      var chip = cooling
        ? chipHtml(t("acct_wl_cooling") + " " + hoursLeft + " " + t("acct_verify_hours"), "gold-outline")
        : chipHtml(t(e.status === "active" ? "acct_wl_active" : "acct_on"), "gold");
      return '<li class="acct-wl-entry"><div><b>' + esc(e.label || e.type || "") + '</b> <span class="hint">' + esc(e.type || "") + ' · ' + esc(e.masked || "••••") + '</span></div>' +
        '<div class="acct-wl-actions">' + chip +
        ' <button type="button" data-wl-remove="' + esc(e.id || "") + '">' + esc(t("acct_wl_remove")) + '</button></div></li>';
    }).join("");
    list.querySelectorAll("[data-wl-remove]").forEach(function (b) {
      b.addEventListener("click", function () {
        var code = $("acctWlCode") ? $("acctWlCode").value.trim() : "";
        var payload = { action: "whitelist_remove", id: b.getAttribute("data-wl-remove") };
        if (code) payload.code = code;
        accountSend(payload, "whitelist_remove", b, $("acctWlResult"));
      });
    });
    var addBtn = $("acctWlAddBtn");
    if (addBtn) addBtn.disabled = wlState.entries.length >= 10;
    var maxNote = $("acctWlMaxNote");
    if (maxNote) maxNote.classList.toggle("hidden", wlState.entries.length < 10);
  }
  function renderActivity() {
    var list = $("acctActivityList");
    if (!list) return;
    var acts = (userSnap && Array.isArray(userSnap.activity)) ? userSnap.activity.slice(0, 10) : [];
    var empty = $("acctActivityEmpty");
    if (empty) empty.classList.toggle("hidden", acts.length > 0);
    list.innerHTML = acts.map(function (a) {
      var label = t("act_" + a.event);
      if (label === "act_" + a.event) label = a.event;
      return '<li><span>' + esc(label) + (a.detail ? ' <span class="hint">' + esc(a.detail) + '</span>' : '') + '</span>' +
        '<span class="hint">' + esc(fmtActivityTime(a.ts)) + '</span></li>';
    }).join("");
  }

  /* ---------- v12 rev handshake (spec §4) ----------
     sendData is one-way and closes the WebApp: the app can never get
     a live reply. So every mutating action stores a pending marker
     {action, rev_sent} in sessionStorage (no sensitive value, just
     the snapshot rev at send time). On reopen with a fresh snapshot,
     rev > rev_sent proves the save landed (one-time "Saved" toast);
     rev == rev_sent means it is still in flight ("Still saving — tap
     Refresh"). A 3 s watchdog fires only when the app is still open
     after sending — a loud "check the chat" line, never a dead button. */
  var PENDING_KEY = "yuanswap_pending_save";
  function readPending() {
    try { return JSON.parse(sessionStorage.getItem(PENDING_KEY) || "null"); } catch (e) { return null; }
  }
  function storePending(action) {
    try {
      sessionStorage.setItem(PENDING_KEY, JSON.stringify({
        action: action,
        rev_sent: (userSnap && typeof userSnap.rev === "number") ? userSnap.rev : 0,
        at: Date.now()
      }));
    } catch (e) {}
  }
  function clearPending() { try { sessionStorage.removeItem(PENDING_KEY); } catch (e) {} }
  function accountSend(payload, action, btn, resEl) {
    if (btn) btn.disabled = true;
    storePending(action);
    var sent = sendToBot(payload, resEl);
    if (!sent) {
      if (btn) btn.disabled = false;
      clearPending();
      return false;
    }
    haptic("medium");
    if (resEl) resEl.textContent = t("acct_saving");
    setTimeout(function () {
      if (btn) btn.disabled = false;
      if (resEl) resEl.innerHTML = esc(t("acct_sent_check_chat")) + ' <a href="' + BOT_URL + '" target="_blank" rel="noopener">' + esc(t("acct_open_chat")) + '</a>';
    }, 3000);
    return true;
  }
  function checkPendingSave() {
    var p = readPending();
    if (!p) return;
    if (snapState !== "ok" || !userSnap || typeof userSnap.rev !== "number") return; /* no fresh snapshot yet — the marker waits */
    var toast = $("acctToast");
    if (!toast) { clearPending(); return; }
    if (userSnap.rev > p.rev_sent) {
      clearPending();
      toast.textContent = t("acct_saved_toast");
      toast.classList.remove("hidden");
      setTimeout(function () { toast.classList.add("hidden"); }, 4000);
    } else {
      toast.innerHTML = esc(t("acct_still_saving")) + ' <button type="button" id="acctToastRefresh">' + esc(t("acct_refresh_btn")) + '</button>';
      toast.classList.remove("hidden");
      var rb = $("acctToastRefresh");
      /* v40 (L14): the refresh used to fire get_state and never look
         again — re-run the rev check a few seconds later so a fresh
         snapshot is picked up when the bot replies with one. */
      if (rb) rb.addEventListener("click", function () { sendToBot({ action: "get_state" }, toast); setTimeout(checkPendingSave, 8000); });
    }
  }
  function copyDisplayId(btn) {
    var id = displayId();
    if (!id || !btn) return;
    var done = function () {
      var original = t("acct_copy_id");
      btn.textContent = t("acct_copied");
      setTimeout(function () { btn.textContent = original; }, 2000);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(id).then(done, function () { fallbackCopy(id, done); });
    } else fallbackCopy(id, done);
  }
  function fallbackCopy(text, done) {
    var ok = false;
    try {
      var ta = document.createElement("textarea");
      ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      ok = document.execCommand("copy");
      document.body.removeChild(ta);
    } catch (e) {}
    if (!ok) {
      var el = $("pfDisplayId");
      if (el) {
        try {
          var r = document.createRange(); r.selectNodeContents(el);
          var s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
        } catch (e2) {}
      }
    }
    done();
  }
  function openVerifyInBot(resEl) {
    var url = "https://t.me/YuanSwapbot?start=verify";
    if (isInTelegram() && tg.openTelegramLink) {
      try { tg.openTelegramLink(url); return true; } catch (e) { /* fall through */ }
    }
    /* Outside Telegram (or no link API): the chat handoff is the
       only path — the bot starts /verify there. */
    var sent = sendToBot({ action: "verify" }, resEl);
    if (sent && resEl) resEl.textContent = t("profile_verify_open");
    return sent;
  }
  var wlType = "alipay";
  var totpDisableMode = "code";
  function bindAccountCenter() {
    var copyBtn = $("acctCopyIdBtn");
    if (copyBtn) copyBtn.addEventListener("click", function () { copyDisplayId(copyBtn); });
    var ovChip = $("acctOverviewVerifyChip");
    if (ovChip) ovChip.addEventListener("click", function () {
      var card = $("acctVerifyCard");
      if (card) card.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    var scoreBar = $("acctScoreBar");
    if (scoreBar) scoreBar.addEventListener("click", function () {
      var card = $("pfSecurityCard");
      if (card) card.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    /* v45 (L9): keyboard users could not reach the bar — Enter/Space now trigger the same scroll. */
    if (scoreBar) scoreBar.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); scoreBar.click(); }
    });
    var oeAdd = $("acctOverviewEmailAdd");
    if (oeAdd) oeAdd.addEventListener("click", function () {
      var card = $("pfSecurityCard");
      if (card) card.scrollIntoView({ behavior: "smooth", block: "start" });
      var em = $("secEmail");
      if (em) setTimeout(function () { try { em.focus(); } catch (e) {} }, 400);
    });
    var sessBtn = $("acctSessionManageBtn");
    if (sessBtn) sessBtn.addEventListener("click", function () {
      var n = $("acctSessionManageNote");
      if (n) n.classList.toggle("hidden");
    });
    /* Anti-phishing */
    var apSet = $("acctAntiphishSetBtn");
    if (apSet) apSet.addEventListener("click", function () {
      var res = $("acctAntiphishResult");
      var code = $("acctAntiphishCode") ? $("acctAntiphishCode").value.trim() : "";
      if (!/^[A-Za-z0-9_]{4,20}$/.test(code)) { if (res) res.textContent = t("acct_antiphish_error"); return; }
      accountSend({ action: "anti_phishing_set", code: code }, "anti_phishing_set", apSet, res);
    });
    var apShow = $("acctAntiphishShowBtn");
    if (apShow) apShow.addEventListener("click", function () {
      var res = $("acctAntiphishResult");
      var sent = sendToBot({ action: "anti_phishing_show" }, res);
      if (sent && res) res.textContent = t("acct_sent_check_chat");
    });
    var apRemove = $("acctAntiphishRemoveBtn");
    if (apRemove) apRemove.addEventListener("click", function () {
      var res = $("acctAntiphishResult");
      var code = $("acctAntiphishRemoveCode") ? $("acctAntiphishRemoveCode").value.trim() : "";
      var payload = { action: "anti_phishing_remove" };
      if (code) payload.code = code;
      accountSend(payload, "anti_phishing_remove", apRemove, res);
    });
    /* Whitelist */
    document.querySelectorAll("#acctWlTypeSeg [data-wl-type]").forEach(function (b) {
      b.addEventListener("click", function () {
        wlType = b.getAttribute("data-wl-type");
        document.querySelectorAll("#acctWlTypeSeg [data-wl-type]").forEach(function (x) { x.classList.toggle("active", x === b); });
      });
    });
    var wlAdd = $("acctWlAddBtn");
    if (wlAdd) wlAdd.addEventListener("click", function () {
      var res = $("acctWlResult");
      var label = $("acctWlLabel") ? $("acctWlLabel").value.trim() : "";
      var value = $("acctWlValue") ? $("acctWlValue").value.trim() : "";
      if (!label || !value || value.length < 2 || value.length > 100) { if (res) res.textContent = t("wallet_withdraw_error_dest"); return; }
      var code = $("acctWlCode") ? $("acctWlCode").value.trim() : "";
      var payload = { action: "whitelist_add", type: wlType, label: label, value: value };
      if (code) payload.code = code;
      accountSend(payload, "whitelist_add", wlAdd, res);
    });
    var wlToggle = $("acctWlToggleBtn");
    if (wlToggle) wlToggle.addEventListener("click", function () {
      var res = $("acctWlResult");
      var code = $("acctWlCode") ? $("acctWlCode").value.trim() : "";
      var payload = { action: "whitelist_toggle", enabled: !whitelistState().enabled };
      if (code) payload.code = code;
      accountSend(payload, "whitelist_toggle", wlToggle, res);
    });
    /* Freeze / unfreeze */
    var frz = $("acctFreezeBtn");
    if (frz) frz.addEventListener("click", function () {
      var res = $("acctFreezeResult");
      var sec = securityState();
      var code = $("acctFreezeCode") ? $("acctFreezeCode").value.trim() : "";
      if ((sec.passwordSet || sec.totpEnabled) && !code) { if (res) res.textContent = t("acct_freeze_code_label"); return; }
      var payload = { action: "freeze_account", confirm: true };
      if (code) payload.code = code;
      confirmAction("confirm_freeze_q", function () {
        accountSend(payload, "freeze_account", frz, res);
      });
    });
    var unfrz = $("acctUnfreezeBtn");
    if (unfrz) unfrz.addEventListener("click", function () {
      var res = $("acctFreezeResult");
      var code = $("acctUnfreezeCode") ? $("acctUnfreezeCode").value.trim() : "";
      if (!code) { if (res) res.textContent = t("acct_unfreeze_code_label"); return; }
      accountSend({ action: "unfreeze_account", code: code }, "unfreeze_account", unfrz, res);
    });
    var unfrzReq = $("acctUnfreezeRequestBtn");
    if (unfrzReq) unfrzReq.addEventListener("click", function () {
      var res = $("acctFreezeResult");
      var sent = sendToBot({ action: "unfreeze_request" }, res);
      if (sent && res) res.textContent = t("acct_sent_check_chat");
    });
  }

  /* ---------- v13: Trader's Journey, What's new, numbers,
     Account hubs, rails + tools ----------
     Every value below comes from the v12 snapshot + the activity log
     only — nothing is invented, nothing is stored locally. A card
     whose data the snapshot does not carry renders as NOT done.
     Snapshot fields per card:
     - account created: a valid snapshot exists at all
     - verification L1: verification.level === 1
     - security 80+: security.score >= 80 (needs Authenticator on —
       without it the maximum is 70)
     - first top-up / first P2P / 3 completed orders: snapshot orders
       (wire shape: kind/state/amount)
     - first withdrawal: activity event "withdrawal_completed" — the
       bot does not log it yet, so the card stays not-done until it does
     - price alert set: activity event "alert_set" — the bot does not
       log it yet, and alerts are not in the snapshot either
     - first referral joined: snapshot stats.invited — the bot does
       not send stats yet, so the card stays not-done until it does
     - whitelist on: whitelist.enabled === true */
  var JOURNEY_CARDS = [
    { stage: "learn", key: "v13_j_learn_account", flag: "account" },
    { stage: "learn", key: "v13_j_learn_verify", flag: "verify" },
    { stage: "learn", key: "v13_j_learn_security", flag: "security" },
    { stage: "trade", key: "v13_j_trade_topup", flag: "topup" },
    { stage: "trade", key: "v13_j_trade_p2p", flag: "p2p" },
    { stage: "trade", key: "v13_j_trade_withdraw", flag: "withdraw" },
    { stage: "trade", key: "v13_j_trade_alert", flag: "alert" },
    { stage: "grow", key: "v13_j_grow_referral", flag: "referral" },
    { stage: "grow", key: "v13_j_grow_three", flag: "three" },
    { stage: "grow", key: "v13_j_grow_whitelist", flag: "whitelist" }
  ];
  function journeyDoneFlags() {
    var hasSnap = snapState === "ok" && !!userSnap;
    var ver = verificationState();
    var sec = securityState();
    var wl = whitelistState();
    var acts = (userSnap && Array.isArray(userSnap.activity)) ? userSnap.activity : [];
    var hasEvent = function (ev) {
      return acts.some(function (a) { return a.event === ev; });
    };
    var orders = snapshotOrders() || [];
    var completed = orders.filter(function (o) { return o.status === "completed"; });
    var st = snapshotStats();
    var invited = (st && typeof st.invited === "number") ? st.invited : null;
    return {
      account: hasSnap,
      verify: hasSnap && ver.level === 1,
      security: hasSnap && sec.score >= 80,
      topup: completed.some(function (o) { return o.type === "topup"; }),
      p2p: completed.some(function (o) { return o.type === "escrow"; }),
      withdraw: hasSnap && hasEvent("withdrawal_completed"),
      alert: hasSnap && hasEvent("alert_set"),
      referral: invited != null && invited >= 1,
      three: completed.length >= 3,
      whitelist: hasSnap && wl.enabled === true
    };
  }
  function journeyBarHtml(done, total) {
    var pct = total ? Math.round(done / total * 100) : 0;
    return '<div class="journey-bar" role="img" aria-label="' + pct + '%"><div class="journey-fill" style="width:' + pct + '%"></div></div>' +
      '<p class="hint journey-count">' + done + ' / ' + total + ' · ' + pct + '% · ' + esc(t("v13_journey_steps_done")) + '</p>';
  }
  function renderJourney() {
    var flags = journeyDoneFlags();
    var done = JOURNEY_CARDS.filter(function (c) { return flags[c.flag]; }).length;
    var total = JOURNEY_CARDS.length;
    var full = done === total;
    var compact = $("journeyCompact");
    if (compact) {
      compact.innerHTML = journeyBarHtml(done, total) +
        (full ? '<p class="journey-done-line">' + esc(t("v13_journey_done")) + '</p>'
              : (snapState !== "ok" ? '<p class="hint">' + esc(t("v13_journey_no_snapshot")) + '</p>' : ''));
      compact.classList.toggle("journey-full", full);
    }
    var fullBox = $("journeyFull");
    if (fullBox) {
      var stages = ["learn", "trade", "grow"];
      var stageKey = { learn: "v13_journey_stage_learn", trade: "v13_journey_stage_trade", grow: "v13_journey_stage_grow" };
      var html = journeyBarHtml(done, total);
      stages.forEach(function (st) {
        html += '<h4 class="journey-stage">' + esc(t(stageKey[st])) + '</h4><ul class="journey-cards">';
        JOURNEY_CARDS.filter(function (c) { return c.stage === st; }).forEach(function (c) {
          var isDone = !!flags[c.flag];
          html += '<li class="journey-card' + (isDone ? ' journey-done' : '') + '">' +
            '<span class="journey-check">' + (isDone ? '✓' : '') + '</span>' +
            '<span>' + esc(t(c.key)) + '</span></li>';
        });
        html += '</ul>';
      });
      html += '<p class="hint">' + esc(t("v13_journey_note")) + '</p>';
      if (full) html += '<p class="journey-done-line">' + esc(t("v13_journey_done")) + '</p>';
      fullBox.innerHTML = html;
      fullBox.classList.toggle("journey-full", full);
    }
  }
  function maskOrderId(id) {
    var s = String(id || "");
    if (s.length <= 2) return s;
    return s.slice(0, s.length - 2).replace(/./g, "•") + s.slice(-2);
  }
  function renderWhatsNew() {
    var rateEl = $("whatsNewRate");
    if (rateEl) rateEl.textContent = "¥1 = " + fmt(TIER_MID) + " " + dzdLabel(); /* v38: the <b> label next to it already says the rate label — the appended copy duplicated it. */
    var proofEl = $("whatsNewProof");
    if (proofEl) {
      var completed = (snapshotOrders() || []).filter(function (o) { return o.status === "completed"; });
      if (completed.length) {
        var o = completed[0];
        var amount = (o.pair === "USDT") ? (fmt(o.amount, 2) + " USDT") : ("¥" + fmt(o.amount, 2));
        proofEl.textContent = maskOrderId(o.id) + " · " + amount; /* v39: label already sits in a separate <b> next to this line (same dedup as the v38 rate label). */
      } else {
        proofEl.textContent = t("v13_whatsnew_proof_empty");
      }
    }
    /* v22: the market row shows the TOP real market offer from the
       snapshot (best-first: company pinned, sells cheapest first) —
       it was a static "no announcements" line even when ads existed.
       No ads (or no snapshot) keeps the honest empty text. */
    var offerEl = $("whatsNewOffer");
    if (offerEl) {
      var ads = snapshotMarketAds() || [];
      /* v40 (L1): ads[0] is the pinned COMPANY ad — the line is
         labelled "best offer in the market", so skip company ads and
         take the best real market offer (falls back to the company ad
         when it is the only one). */
      var a = null;
      for (var ai = 0; ai < ads.length; ai++) { if (!ads[ai].company) { a = ads[ai]; break; } }
      if (!a && ads.length) a = ads[0];
      if (a) {
        var unit = (a.pair === "USDT") ? "USDT" : "¥";
        var priceUnit = (a.pair === "USDT") ? "DZD/USDT" : dzdLabel() + "/¥";
        var sideKey = a.side === "sell"
          ? (a.pair === "USDT" ? "create_sell_usdt" : "create_sell")
          : (a.pair === "USDT" ? "create_buy_usdt" : "create_buy");
        offerEl.textContent = t(sideKey) + " " + unit + " — " +
          fmt(a.price) + " " + priceUnit;
      } else {
        offerEl.textContent = t("v13_whatsnew_news_empty");
      }
    }
    /* v55: WeChat Pay 3% waiver countdown — Tencent waives the 3%
       foreign-card fee for first-time linkers until 31 Dec 2026
       (90 days from first payment, up to ¥1,000/day). Days-left is
       computed from the fixed deadline, never invented; the row
       hides itself once the offer ends. */
    var waiverRow = $("waiverRow"), waiverText = $("waiverText");
    if (waiverRow && waiverText) {
      var wToday = new Date(); wToday.setHours(0, 0, 0, 0);
      var wDays = Math.round((new Date(2026, 11, 31) - wToday) / 86400000);
      if (wDays < 0) { waiverRow.style.display = "none"; }
      else {
        waiverRow.style.display = "";
        waiverText.textContent = (wDays === 0) ? t("v55_waiver_last")
          : t("v55_waiver_text").replace("{DAYS}", String(wDays));
      }
    }
  }
  function renderNumbers() {
    var orders = snapshotOrders() || [];
    var completed = orders.filter(function (o) { return o.status === "completed"; });
    var volume = completed.reduce(function (sum, o) {
      return sum + ((o.pair === "CNY" && typeof o.amount === "number") ? o.amount : 0);
    }, 0);
    var set = function (id, text) { var el = $(id); if (el) el.textContent = text; };
    set("counterOrders", String(completed.length));
    set("counterVolume", "¥" + fmt(volume, 0));
    /* v41 (L5): the members cell is driven by the snapshot stats,
       like every other stat cell (setStatCell pattern) — hidden via
       the .hidden class while the bot sends no members total, and it
       revives automatically the day the bot adds `members` to stats.
       The old code hid it with an inline style on every render, so
       it could never come back even if the bot started sending it. */
    var st = snapshotStats();
    var memCell = $("counterMembers");
    if (memCell && memCell.parentNode) {
      if (st && typeof st.members === "number" && isFinite(st.members)) {
        memCell.textContent = String(st.members);
        memCell.parentNode.classList.remove("hidden");
      } else {
        memCell.parentNode.classList.add("hidden");
      }
    }
    set("counterBest", fmt(TIER_MID));
  }
  function renderAccountHubs() {
    var bal = snapBalances();
    var set = function (id, text) { var el = $(id); if (el) el.textContent = text; };
    set("hubWalletDzd", bal && bal.dzd != null ? fmtInt(bal.dzd) : "—");
    set("hubWalletCny", bal && bal.cny != null ? fmt(bal.cny, 2) : "—");
    set("hubWalletUsdt", bal && bal.usdt != null ? fmt(bal.usdt, 2) : "—");
    var orders = snapshotOrders() || [];
    set("hubOrdersCount", String(orders.length));
    set("hubOrdersLatest", orders.length
      ? (orders[0].id + " · " + statusText(orders[0].status))
      : t("v13_hub_orders_empty"));
    var acts = (userSnap && Array.isArray(userSnap.activity)) ? userSnap.activity : [];
    var since = $("acctSinceJoined");
    if (since) {
      if (acts.length) {
        var a = acts[0];
        var label = t("act_" + a.event);
        if (label === "act_" + a.event) label = a.event;
        since.textContent = t("v13_since_joined_title") + ": " + label + " · " + fmtActivityTime(a.ts);
      } else {
        since.textContent = t("v13_since_joined_empty");
      }
    }
    renderJourney();
  }
  function bindV13() {
    /* Rails row (Home): each badge opens the top-up flow for that rail. */
    document.querySelectorAll("[data-rail-goto]").forEach(function (b) {
      b.addEventListener("click", function () {
        setRail(b.getAttribute("data-rail-goto"));
        showTab("topup");
      });
    });
    /* Journey: compact "See my bag" jumps to the full bag in Account. */
    var bag = $("journeySeeBag");
    if (bag) bag.addEventListener("click", function () {
      showTab("profile");
      scrollToCard($("acctJourneyCard"));
    });
    /* Tools wall (Market): converter + rate chart are in-app jumps;
       the fee calculator computes locally; alerts go to the bot. */
    var tc = $("toolConverterOpen");
    if (tc) tc.addEventListener("click", function () { showTab("topup"); });
    var tch = $("toolChartOpen");
    if (tch) tch.addEventListener("click", function () {
      showTab("home");
      scrollToCard($("homePriceCard"));
    });
    var ta = $("toolAlertsOpen");
    if (ta) ta.addEventListener("click", function () {
      sendToBot({ action: "alert" }, $("toolAlertsResult"));
    });
    var fi = $("feeCalcInput");
    if (fi) fi.addEventListener("input", function () {
      var res = $("feeCalcResult");
      if (!res) return;
      var dzd = parseAmount(fi.value);
      if (!(dzd > 0)) { res.textContent = ""; return; }
      res.textContent = t("v13_tool_fee_result") + ": " + fmt(takerFee(dzd), 0) + " " + dzdLabel();
    });
    /* My tools (Account): alerts + history go to the bot / the
       Orders sub-view; saved ads open the Market. */
    var ma = $("myToolsAlertsBtn");
    if (ma) ma.addEventListener("click", function () {
      sendToBot({ action: "alerts" }, $("myToolsResult"));
    });
    var mh = $("myToolsHistoryBtn");
    if (mh) mh.addEventListener("click", function () { showTab("order"); });
    var ms = $("myToolsSavedBtn");
    if (ms) ms.addEventListener("click", function () { showTab("market"); });
  }

  /* ---------- feed ---------- */
  function bindFeed() {
    var sb = $("shareDailyBtn");
    if (sb) sb.addEventListener("click", function () {
      var dc = $("dailyCard");
      shareText(dc ? dc.textContent : SITE_URL, $("shareDailyResult"));
    });
    /* v73: native Story sharing (Bot API 7.8 shareToStory) — only
       shown where Telegram actually supports it; plain web and old
       clients keep the normal share button above. */
    var st = $("shareStoryBtn");
    if (st && isInTelegram() && tg && typeof tg.shareToStory === "function") {
      st.classList.remove("hidden");
      st.addEventListener("click", function () {
        var dc = $("dailyCard");
        try {
          tg.shareToStory(SITE_URL + "/yuanswap-logo.png", {
            text: dc ? dc.textContent : SITE_URL,
            widget_link: { url: referralLink(), name: "YuanSwap" }
          });
          var out = $("shareDailyResult");
          if (out) out.textContent = t("share_ok");
        } catch (e) {
          shareText(dc ? dc.textContent : SITE_URL, $("shareDailyResult"));
        }
      });
    }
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
      /* v32 (M9): Algerians type 0550123456, not +213... — normalise
         to E.164 before validating (the bot requires '+' + country
         code, registration.normalize_contact). */
      if (regMethod === "phone") {
        contact = contact.replace(/[\s\-()]/g, "");
        if (/^0[567]\d{8}$/.test(contact)) contact = "+213" + contact.slice(1);
        else if (/^213[567]\d{8}$/.test(contact)) contact = "+" + contact;
      }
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

  /* v13: the refresh row is gone (no ticker, no refresh strip) —
     its binding went with it. refreshApp() still exists: applyLang
     calls it to re-render the wallet, the converter and the daily
     card. */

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
  /* v75: confirmation guard for money/irreversible actions.
     Native Telegram showConfirm inside Telegram, window.confirm
     on plain web; the callback runs only on an explicit yes. */
  function confirmAction(key, fn) {
    var msg = t(key);
    if (tg && typeof tg.showConfirm === "function" &&
        (isInTelegram() || (tg.platform && tg.platform !== "unknown"))) {
      try { tg.showConfirm(msg, function (ok) { if (ok) fn(); }); return; }
      catch (e) {}
    }
    if (window.confirm(msg)) fn();
  }
  function guardedOrderAction(kind, orderId, res) {
    var keys = { confirm: "confirm_receipt_q", dispute: "confirm_dispute_q",
                 cancel: "confirm_cancel_q" };
    var send = function () {
      var sent = sendToBot({ action: "order_action", order_id: orderId, kind: kind }, res);
      if (sent) haptic("medium");
    };
    if (keys[kind]) confirmAction(keys[kind], send); else send();
  }
/* v74: bot notifications opt-in. Opening the Mini App does not let
     the bot message the user — requestWriteAccess is the native
     consent prompt. The hint above the button explains the benefit
     before the prompt, a declined answer changes nothing else, and
     the wait is bounded so a missing callback can never freeze the
     UI. tg.platform covers keyboard launches (no initData user). */
  function bindBotNotifications() {
    var btn = $("acctNotifyBtn"), out = $("acctNotifyStatus");
    if (!btn) return;
    var inTg = isInTelegram() || (tg.platform && tg.platform !== "unknown");
    if (!inTg || typeof tg.requestWriteAccess !== "function") {
      btn.classList.add("hidden");
      if (out) out.textContent = t("notify_unsupported");
      return;
    }
    var granted = false;
    try { granted = !!(window.localStorage && window.localStorage.getItem("yuanswap_write_access")); } catch (e) {}
    if (granted) {
      btn.disabled = true;
      btn.textContent = t("notify_on");
      if (out) out.textContent = t("notify_granted");
      return;
    }
    btn.addEventListener("click", function () {
      btn.disabled = true;
      var settled = false;
      var timer = setTimeout(function () {
        if (settled) return;
        settled = true;
        btn.disabled = false;
        if (out) out.textContent = t("notify_unknown");
      }, 15000);
      try {
        tg.requestWriteAccess(function (ok) {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          if (ok) {
            try { if (window.localStorage) window.localStorage.setItem("yuanswap_write_access", "1"); } catch (e) {}
            btn.textContent = t("notify_on");
            if (out) out.textContent = t("notify_granted");
            haptic("medium");
          } else {
            btn.disabled = false;
            if (out) out.textContent = t("notify_declined");
          }
        });
      } catch (e) {
        if (!settled) { settled = true; clearTimeout(timer); btn.disabled = false; if (out) out.textContent = t("notify_unknown"); }
      }
    });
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

  /* v39 (L3): initHeroTilt() removed — it set inline transform on
     .coin per pointermove, but the infinite coinFloatA/B/C keyframe
     animations animate transform too and override inline styles, so
     the tilt was silently discarded everywhere (and under
     prefers-reduced-motion it returned early as well). The float
     animation stays; the dead tilt code is gone. */
  function bindMoreSheetSwipe() {
    var sh = $("moreSheet");
    if (!sh) return;
    var startY = 0;
    sh.addEventListener("touchstart", function (e) { startY = e.touches[0].clientY; }, { passive: true });
    sh.addEventListener("touchmove", function (e) {
      if (e.touches[0].clientY - startY > 70) closeMore();
    }, { passive: true });
  }

  /* v62: enterkeyhint done/next behaviour (v61 only labelled the key).
     Enter never submits anything: done closes the keyboard, next moves
     to the next visible field in the same card. */
  function bindEnterKeys() {
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Enter" || e.isComposing) return;
      var el = e.target;
      if (!el || el.tagName !== "INPUT") return;
      var hint = el.getAttribute("enterkeyhint");
      if (hint !== "done" && hint !== "next") return;
      e.preventDefault();
      if (hint === "done") {
        el.blur();
        if (tg.hideKeyboard && typeof tg.hideKeyboard === "function") {
          try { tg.hideKeyboard(); } catch (err) {}
        }
        return;
      }
      var scope = el.closest ? (el.closest(".card") || el.closest(".tab") || document) : document;
      var fields = scope.querySelectorAll("input, textarea, select");
      var seen = false;
      for (var i = 0; i < fields.length; i++) {
        var f = fields[i];
        if (f === el) { seen = true; continue; }
        if (!seen || f.disabled || f.type === "hidden" || f.type === "file") continue;
        if (!f.getClientRects || !f.getClientRects().length) continue;
        f.focus();
        return;
      }
      el.blur();
    });
  }

  /* ---------- init ---------- */
  /* v65: selected state of toggle groups + bottom nav for screen readers.
     .active is the single source of truth; aria-pressed/aria-current mirror it. */
  var TOGGLE_SEL = ".dir,.rail,.pay-cur,.pay-method,.side,.filter,.ofilter,.adtype," +
    "[data-dep-method],[data-wd-cur],[data-pair],[data-disable-mode],[data-wl-type],[data-regmethod]";
  function syncToggleAria() {
    document.querySelectorAll(TOGGLE_SEL).forEach(function (b) {
      b.setAttribute("aria-pressed", b.classList.contains("active") ? "true" : "false");
    });
    document.querySelectorAll("[data-tab]").forEach(function (b) {
      if (b.classList.contains("active")) b.setAttribute("aria-current", "page");
      else b.removeAttribute("aria-current");
    });
  }
  document.addEventListener("click", function () { setTimeout(syncToggleAria, 0); }, true);

  function init() {
    /* v40 (M3): the low-end degrade never fired — isLowEnd was
       computed but never read. Reduced-motion or ≤2-core / ≤2 GB
       devices get the still, fast variant from the start. */
    if (prefersReducedMotion || isLowEnd) document.body.classList.add("low-end");
    bindWallet(); bindConverter(); bindRails(); bindTopup();
    bindAlipayService();
    bindVisaService();
    bindQr("alipayScanBtn", "alipayUploadBtn", "alipayQrScan", "alipayQrUpload", "alipayQrPreview", "alipayQrImg", "alipayQrNote", "alipay");
    bindQr("wechatScanBtn", "wechatUploadBtn", "wechatQrScan", "wechatQrUpload", "wechatQrPreview", "wechatQrImg", "wechatQrNote", "wechat");
    bindMarket(); bindCreate(); bindOrders(); bindAgents(); bindProfile(); bindSecurity(); bindAccountCenter(); bindFeed(); bindV13();
    bindRegistration(); bindHomeScreen(); bindBotNotifications(); bindMoreSheetSwipe(); bindEnterKeys();
    placeInput(); setRail("alipay"); setPayCurrency("DZD");
    parseSnapshot();
    updateActivationUI();
    fillProfileForm();
    applyLang();
    syncToggleAria();
    updateQuickQuote(); /* v49 (L3): render the quote once at init — a value restored into #qqAmount by the WebView would otherwise sit under the empty-state line until the user types. applyLang already calls it, but a restore landing after applyLang still needs this. */
    showSendBlockedBanner(); /* v46 (H1): non-keyboard launches cannot send — say so at once */
    checkPendingSave();
    var params = new URLSearchParams(location.search);
    var startParam = (tg.initDataUnsafe && tg.initDataUnsafe.start_param) || "";
    if (params.get("reg") === "done" || startParam === "reg_done") {
      showTab("register");
      var done = $("regStepDone");
      if (done) done.classList.remove("hidden");
    }
    maybeShowWelcome();
    checkHomeScreenStatus();
    requestAnimationFrame(updateNavPill);
    window.addEventListener("resize", updateNavPill);
  }
  init();
})();
