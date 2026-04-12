# TaxEase

TaxEase is a Flutter + Supabase mobile app for SARS/Municipal tax workflows in South Africa.

## What is included
- Supabase-ready schema and RLS policies under `supabase/`
- Flutter app scaffolding with routing, auth, and feature placeholders
- Service interfaces for OCR, RAG chatbot, and PDF letter generation
- RevenueCat subscription wiring placeholders
- Push notifications + deadlines scaffolding
- Biometric MFA + secure storage wrappers
- POPIA compliance notes and security checklist
- Deployment notes for App Store + Google Play

## Bootstrap
This repo is scaffolded without platform folders. Run the following to generate iOS/Android/Web/MacOS/Windows/Linux as needed:

```
flutter create .
```

Then fetch deps:

```
flutter pub get
```

## Configuration
Set your Supabase and RevenueCat keys in `lib/config/env.dart` or pass them via `--dart-define`.

## Supabase
Apply the SQL in `supabase/schema.sql` and `supabase/policies.sql`.

## Next steps
- Configure Firebase (FCM) + APNs
- Configure RevenueCat StoreKit + Play Billing
- Add OCR provider implementation (Textract/Google/Azure)
- Add RAG embedding pipeline (pgvector or external vector DB)

---

## Web Demo

The `web/` directory contains a standalone HTML/CSS/JS demo of the TaxEase interface.

### How to run locally

```bash
cd web
python3 -m http.server 8080
# Or with Node.js:
npx serve -p 8080
```

Then open http://localhost:8080 in your browser.

### How to deploy to Surge

```bash
./deploy.sh surge www.taxease.surge.sh
```

Or manually:
```bash
npx -y surge --project ./web --domain www.taxease.surge.sh
```

### Known Limitations

- **No backend**: Chat uses local rule-based responses with SARS tax data
- **localStorage only**: Documents and settings are stored in browser localStorage
- **Demo data**: Municipal rates are sample estimates, not live tariffs
- **No encryption**: Despite previous UI claims, data is NOT encrypted at rest

