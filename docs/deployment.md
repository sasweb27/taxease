# Deployment

## iOS (App Store)
- Run `flutter create .` to generate iOS project files
- Configure bundle ID, signing, and provisioning profiles
- Set up APNs and Firebase Messaging
- Configure RevenueCat StoreKit
- Build: `flutter build ipa`

## Android (Google Play)
- Run `flutter create .` to generate Android project files
- Set applicationId, keystore, and signing config
- Configure FCM
- Configure RevenueCat Play Billing
- Build: `flutter build appbundle`

## Supabase
- Apply SQL from `supabase/schema.sql`
- Apply RLS policies from `supabase/policies.sql`
- Configure Storage buckets: `documents`, `letters`
- Deploy Edge Functions for OCR, RAG, and letter generator
