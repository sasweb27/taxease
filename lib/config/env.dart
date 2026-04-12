class Env {
  static const String supabaseUrl = String.fromEnvironment(
    'SUPABASE_URL',
    defaultValue: 'https://YOUR_PROJECT.supabase.co',
  );
  static const String supabaseAnonKey = String.fromEnvironment(
    'SUPABASE_ANON_KEY',
    defaultValue: 'YOUR_SUPABASE_ANON_KEY',
  );
  static const String revenueCatAppleApiKey = String.fromEnvironment(
    'RC_APPLE_API_KEY',
    defaultValue: 'YOUR_REVENUECAT_APPLE_KEY',
  );
  static const String revenueCatGoogleApiKey = String.fromEnvironment(
    'RC_GOOGLE_API_KEY',
    defaultValue: 'YOUR_REVENUECAT_GOOGLE_KEY',
  );
  static const String ocrWebhookUrl = String.fromEnvironment(
    'OCR_WEBHOOK_URL',
    defaultValue: '',
  );
  static const String ragFunctionUrl = String.fromEnvironment(
    'RAG_FUNCTION_URL',
    defaultValue: '',
  );
  static const String letterFunctionUrl = String.fromEnvironment(
    'LETTER_FUNCTION_URL',
    defaultValue: '',
  );
}
