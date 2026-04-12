import 'dart:typed_data';

class OcrResult {
  final String documentId;
  final Map<String, dynamic> fields;

  const OcrResult({
    required this.documentId,
    required this.fields,
  });
}

abstract class OcrService {
  Future<OcrResult> parsePdf({
    required Uint8List bytes,
    required String filename,
  });
}
