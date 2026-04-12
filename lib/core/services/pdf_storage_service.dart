import 'dart:typed_data';

import 'package:supabase_flutter/supabase_flutter.dart';

class PdfStorageService {
  final SupabaseClient _client = Supabase.instance.client;

  Future<String> uploadPdf({
    required String bucket,
    required String path,
    required Uint8List bytes,
  }) async {
    await _client.storage.from(bucket).uploadBinary(path, bytes);
    return _client.storage.from(bucket).getPublicUrl(path);
  }
}
