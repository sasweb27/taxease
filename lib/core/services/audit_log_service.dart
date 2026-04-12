import 'package:supabase_flutter/supabase_flutter.dart';

class AuditLogService {
  final SupabaseClient _client = Supabase.instance.client;

  Future<void> logEvent({
    required String action,
    String? metadata,
  }) async {
    final String? userId = _client.auth.currentUser?.id;
    if (userId == null) {
      return;
    }

    await _client.from('audit_logs').insert({
      'user_id': userId,
      'action': action,
      'metadata': metadata,
    });
  }
}
