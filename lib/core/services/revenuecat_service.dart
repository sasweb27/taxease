import 'package:purchases_flutter/purchases_flutter.dart';

class RevenueCatService {
  Future<void> configure({required String apiKey}) {
    final PurchasesConfiguration configuration = PurchasesConfiguration(apiKey);
    return Purchases.configure(configuration);
  }

  Future<CustomerInfo> fetchCustomerInfo() {
    return Purchases.getCustomerInfo();
  }

  Future<LogInResult> logIn({required String appUserId}) {
    return Purchases.logIn(appUserId);
  }

  Future<void> logOut() {
    return Purchases.logOut();
  }
}
