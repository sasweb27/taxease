# TaxEase Progress

## Status
- Repo scaffolded with Flutter app structure and Supabase schema/policies.

## Implemented
- App bootstrap + routing + auth flow placeholders.
- Feature screens: dashboard, chatbot, letters, deadlines, settings.
- Service interfaces: OCR, RAG, letter generator.
- Integrations: Supabase client, RevenueCat wrapper, notifications scaffold, biometrics, secure storage.
- Supabase schema + RLS policies.
- Docs: architecture, POPIA/security, deployment, BetterTender readiness.

## Pending
- Install Flutter SDK and run `flutter create .` to generate platform folders.
- Run `flutter pub get`.
- Configure Supabase project + storage buckets.
- Implement OCR provider + Edge Function pipeline.
- Implement RAG ingestion + query flow.
- Implement PDF generation service + Edge Function.
- Configure RevenueCat apps and FCM/APNs.
- Complete App Store / Google Play setup.

## Paths
- App code: `lib/`
- Supabase SQL: `supabase/`
- Docs: `docs/`
