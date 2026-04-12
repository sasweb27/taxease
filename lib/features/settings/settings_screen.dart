import 'package:flutter/material.dart';

class SettingsScreen extends StatelessWidget {
  const SettingsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Settings & Security')),
      body: ListView(
        padding: const EdgeInsets.all(20),
        children: const [
          ListTile(
            title: Text('Biometric MFA'),
            subtitle: Text('Enable Face ID / Touch ID / Biometrics'),
          ),
          ListTile(
            title: Text('Subscription'),
            subtitle: Text('Manage RevenueCat plan'),
          ),
          ListTile(
            title: Text('POPIA Data Controls'),
            subtitle: Text('Export or delete your data'),
          ),
        ],
      ),
    );
  }
}
