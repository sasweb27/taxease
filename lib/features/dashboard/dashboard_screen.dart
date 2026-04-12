import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../auth/auth_controller.dart';

class DashboardScreen extends StatelessWidget {
  const DashboardScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final String userEmail = AuthController.currentUser?.email ?? 'Unknown user';

    return Scaffold(
      appBar: AppBar(
        title: const Text('TaxEase Dashboard'),
        actions: [
          IconButton(
            onPressed: () async {
              await AuthController.signOut();
              if (context.mounted) {
                context.go('/auth');
              }
            },
            icon: const Icon(Icons.logout),
          ),
        ],
      ),
      body: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Text('Welcome, $userEmail'),
            const SizedBox(height: 16),
            _NavCard(
              title: 'AI Tax Chatbot',
              subtitle: 'Ask questions based on your filings and SA tax law.',
              onTap: () => context.go('/chat'),
            ),
            _NavCard(
              title: 'Generate Objection Letter',
              subtitle: 'Auto-generate SARS/Municipal dispute letters.',
              onTap: () => context.go('/letters'),
            ),
            _NavCard(
              title: 'Deadlines & Notifications',
              subtitle: 'Track SARS/Municipal deadlines with alerts.',
              onTap: () => context.go('/deadlines'),
            ),
            _NavCard(
              title: 'Settings & Security',
              subtitle: 'Biometrics, subscriptions, and data controls.',
              onTap: () => context.go('/settings'),
            ),
          ],
        ),
      ),
    );
  }
}

class _NavCard extends StatelessWidget {
  final String title;
  final String subtitle;
  final VoidCallback onTap;

  const _NavCard({
    required this.title,
    required this.subtitle,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return Card(
      margin: const EdgeInsets.only(bottom: 12),
      child: ListTile(
        title: Text(title),
        subtitle: Text(subtitle),
        trailing: const Icon(Icons.chevron_right),
        onTap: onTap,
      ),
    );
  }
}
