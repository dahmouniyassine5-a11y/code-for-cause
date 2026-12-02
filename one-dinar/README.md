# ONE DINAR. A BIGGER FUTURE. (hackathon prototype)
Thank-you site for SOS Villages d'Enfants Tunisie donors. **Not the official SOS site. Never collects payments.**

## Architecture (for the jury)
- **Vanilla HTML/CSS/JS (ES modules)**, no build step. `js/app.js` = nav + route protection, `auth.js` = register/login/reset, `ocr.js` = Tesseract.js + parser, `progress.js` = DEMO allocation and thank-you tiers, `dashboard.js` = upload, save, history, bars.
- **OCR**: runs in the browser; searches the "Don volontaire SOS" line (same line, then next), never "largest number". Failure -> manual entry. The image is never uploaded or stored.
- **Data**: `users/{uid}/donations/{id} = {amount, createdAt, source, status}` and `users/{uid}/profile/main`. No global collection or totals; progress is computed client-side from the user's own donations.
- **Security**: `firestore.rules` restricts everything to the owner, validates amount (0 to 1000), fields, status, server timestamp; donations are immutable.
- **Honesty**: amounts are user-confirmed; OCR does not prove a receipt is authentic. Targets (1000/500/10000 DT) and split (40/30/30) are DEMO, editable in `js/progress.js`.
- **Not included yet**: the official SOS logo (add it unchanged in the header, `assets/`), the optional chatbot, Arabic.

## Setup
1. console.firebase.google.com: create a project; enable **Authentication > Email/Password**; create **Firestore** (production mode).
2. Add a Web app and paste its config into `js/firebase.js`.
3. Run locally (ES modules need http): `npx serve .` and open the printed URL.
4. Deploy: `npm i -g firebase-tools && firebase login && firebase use --add && firebase deploy` (hosting + rules). Netlify also works for the site; publish `firestore.rules` from the Firebase console.
5. Test the parser: `node tests/ocr.test.mjs`

## Test checklist
- [ ] Register A, upload receipt, confirm -> thank-you, history and 3 bars updated
- [ ] Register B (incognito), other amount, sees only own data
- [ ] Logout/login A -> data and bars restored
- [ ] GIF/PDF rejected; blurry photo -> manual entry; wrong OCR amount corrected
- [ ] Wrong password message; dashboard.html logged out -> redirect to login
- [ ] Rules Playground: B reading /users/A/donations/x denied; update/delete denied
