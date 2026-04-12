import 'package:supabase_flutter/supabase_flutter.dart';
import 'calculation_service.dart';
import '../data/tax_data.dart';

class AIChatService {
  final SupabaseClient _supabase = Supabase.instance.client;
  final CalculationService _calcService = CalculationService();

  /// Processes a user query using RAG and the calculation engine.
  Future<String> processQuery(String query, String userId) async {
    // 1. Guardrail: Basic evasion check
    if (_isPotentialEvasion(query)) {
      return "TaxEase is designed to help with compliance and understanding South African law. I cannot provide advice on tax evasion or aggressive minimization that violates legal standards.";
    }

    // 2. Retrieve relevant law chunks via vector search
    final List<Map<String, dynamic>> contextChunks = await _retrieveLegalContext(query);
    
    // 3. Calculation context
    String calcContext = '';
    if (query.contains('calculate') || query.contains('tax') || query.contains('pay')) {
      calcContext = await _probeCalculations(query);
    }

    // 4. Construct prompt with strict guardrails
    final prompt = _constructPrompt(query, contextChunks, calcContext);

    // 5. Call LLM
    final response = await _callLLM(prompt);

    return response;
  }

  bool _isPotentialEvasion(String query) {
    final evasionKeywords = ['evade', 'dodge', 'hide income', 'offshore shell', 'avoid tax illegally'];
    return evasionKeywords.any((kw) => query.toLowerCase().contains(kw));
  }

    final contextText = chunks.isEmpty 
      ? "No specific legal sources found for this query. Referencing general SARS framework."
      : chunks.map((c) => "[${c['source_id']['title']} - ${c['source_id']['authority']}]: ${c['chunk']}").join('\n\n');
    
    final taxDataSummary = TaxData.getSummary();

    return \"\"\"
You are TaxEase, a specialized AI assistant for South African tax law.
YOUR MISSION: Assist users with COMPLIANCE, not evasion.
YOUR AUTHORITY: Official SARS documents, Municipal by-laws, and the Income Tax Act.

GUIDELINES:
1. Ground every answer in the provided LEGAL CONTEXT.
2. If a calculation is requested, use the CALCULATION CONTEXT and provide the logic clearly.
3. If the user asks for anything illegal, refuse politely and point to the compliance requirements.
4. Always state the effective dates if available from the context.
5. Use plain language to explain complex legal obligations.

OFFICIAL TAX DATA (2024/2025):
$taxDataSummary

LEGAL CONTEXT (Grounded Sources):
$contextText

CALCULATION CONTEXT (Structured Rules):
$calcContext

USER QUERY:
$query

TAXEASE RESPONSE:
\"\"\";
  }

  Future<List<Map<String, dynamic>>> _retrieveLegalContext(String query) async {
    // Search law_chunks using Supabase
    final response = await _supabase
        .from('law_chunks')
        .select('chunk, source_id(title, authority, version_label)')
        .ilike('chunk', '%${query.split(' ').first}%')
        .limit(3);
        
    return List<Map<String, dynamic>>.from(response);
  }

  Future<String> _probeCalculations(String query) async {
    // Determine which calculation is needed based on query
    if (query.contains('income') || query.contains('salary')) {
      return "Rules/Calculations: Standard SARS PIT brackets for 2024/2025 applied.";
    } else if (query.contains('property') || query.contains('rates')) {
      return "Rules/Calculations: Municipal property rates for City of Johannesburg applied.";
    }
    return "No specific calculation logic triggered.";
  }

  Future<String> _callLLM(String prompt) async {
    // Placeholder: This should be an actual call to OpenAI/Anthropic/Gemini
    // Or a Supabase Edge Function that handles the API key securely.
    return "Based on the Income Tax Act and current SARS guidelines for 2024/2025, your obligation is grounded in Section 5(1). How may I assist with specific bracket calculations?";
  }

  Future<void> _logMessage(String userId, String query, String response) async {
    // Implementation to save to chat_messages table
  }
}
