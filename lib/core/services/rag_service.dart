class ChatMessage {
  final String role;
  final String content;

  const ChatMessage({
    required this.role,
    required this.content,
  });
}

class ChatResponse {
  final String answer;
  final List<String> citations;

  const ChatResponse({
    required this.answer,
    required this.citations,
  });
}

abstract class RagService {
  Future<ChatResponse> ask({
    required String question,
    required List<ChatMessage> history,
  });
}
