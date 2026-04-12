import 'dart:typed_data';

class LetterRequest {
  final String taxpayerName;
  final String referenceNumber;
  final String authority;
  final String reason;

  const LetterRequest({
    required this.taxpayerName,
    required this.referenceNumber,
    required this.authority,
    required this.reason,
  });
}

abstract class LetterService {
  Future<Uint8List> generateObjectionLetter({
    required LetterRequest request,
  });
}
