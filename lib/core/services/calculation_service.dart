import 'package:supabase_flutter/supabase_flutter.dart';

class CalculationService {
  final SupabaseClient _supabase = Supabase.instance.client;

  /// Fetches active tax rules for a specific key (e.g., 'pit_brackets')
  /// valid at a given date.
  Future<Map<String, dynamic>?> getActiveRule(String ruleKey, DateTime validAt) async {
    final response = await _supabase
        .from('tax_rules')
        .select()
        .eq('rule_key', ruleKey)
        .eq('is_active', true)
        .lte('effective_from', validAt.toIso8601String())
        .or('effective_to.is.null,effective_to.gte.${validAt.toIso8601String()}')
        .maybeSingle();

    return response;
  }

  /// Calculates Personal Income Tax (PIT) based on income and tax year.
  Future<double> calculatePIT(double annualTaxableIncome, int taxYear) async {
    final ruleKey = 'pit_brackets_$taxYear';
    final rule = await getActiveRule(ruleKey, DateTime(taxYear, 2, 28));

    if (rule == null) {
      throw Exception('Tax rules for $taxYear not found.');
    }

    final List<dynamic> brackets = rule['rule_data']['brackets'];
    double tax = 0;

    for (var bracket in brackets) {
      final double min = (bracket['min'] as num).toDouble();
      final double? max = bracket['max'] != null ? (bracket['max'] as num).toDouble() : null;
      final double rate = (bracket['rate'] as num).toDouble();
      final double baseAmount = (bracket['base_amount'] as num).toDouble();

      if (annualTaxableIncome > min && (max == null || annualTaxableIncome <= max)) {
        tax = baseAmount + ((annualTaxableIncome - min) * rate);
        break;
      }
    }

    return tax;
  }

  /// Calculates property rates for a specific municipality.
  Future<double> calculatePropertyRates({
    required String municipality,
    required double propertyValue,
    required String propertyType,
    required DateTime date,
  }) async {
    final rule = await _supabase
        .from('municipal_rules')
        .select()
        .eq('municipality', municipality)
        .eq('charge_type', 'Property Rates')
        .eq('is_active', true)
        .lte('effective_from', date.toIso8601String())
        .or('effective_to.is.null,effective_to.gte.${date.toIso8601String()}')
        .maybeSingle();

    if (rule == null) {
      throw Exception('Property rate rules for $municipality not found.');
    }

    final config = rule['formula_config'];
    final double rate = (config['rates'][propertyType] as num).toDouble();
    final double rebate = (config['rebates'][propertyType] ?? 0.0) as double;
    final double threshold = (config['thresholds'][propertyType] ?? 0.0) as double;

    double taxableValue = propertyValue - threshold;
    if (taxableValue < 0) taxableValue = 0;

    return (taxableValue * rate) - rebate;
  }

  /// Logs a calculation for audit purposes.
  Future<void> logCalculation({
    required String userId,
    required String calcType,
    required Map<String, dynamic> inputData,
    required Map<String, dynamic> resultData,
    required List<String> ruleIds,
  }) async {
    await _supabase.from('calculations').insert({
      'user_id': userId,
      'calc_type': calcType,
      'input_data': inputData,
      'result_data': resultData,
      'rules_applied_ids': ruleIds,
    });
  }
}
