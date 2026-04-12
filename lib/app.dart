import 'package:flutter/material.dart';

import 'core/routing/app_router.dart';

class TaxEaseApp extends StatelessWidget {
  const TaxEaseApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp.router(
      title: 'TaxEase',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        useMaterial3: true,
        colorSchemeSeed: const Color(0xFF175CD3),
      ),
      routerConfig: appRouter,
    );
  }
}
