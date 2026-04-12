import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../features/auth/auth_screen.dart';
import '../../features/chatbot/chatbot_screen.dart';
import '../../features/dashboard/dashboard_screen.dart';
import '../../features/deadlines/deadlines_screen.dart';
import '../../features/letters/letter_builder_screen.dart';
import '../../features/settings/settings_screen.dart';
import '../../features/auth/auth_controller.dart';

final GoRouter appRouter = GoRouter(
  initialLocation: '/auth',
  redirect: (BuildContext context, GoRouterState state) {
    final bool signedIn = AuthController.isSignedIn;
    final bool goingToAuth = state.matchedLocation == '/auth';

    if (!signedIn && !goingToAuth) {
      return '/auth';
    }
    if (signedIn && goingToAuth) {
      return '/';
    }
    return null;
  },
  routes: <RouteBase>[
    GoRoute(
      path: '/auth',
      builder: (context, state) => const AuthScreen(),
    ),
    GoRoute(
      path: '/',
      builder: (context, state) => const DashboardScreen(),
    ),
    GoRoute(
      path: '/chat',
      builder: (context, state) => const ChatbotScreen(),
    ),
    GoRoute(
      path: '/letters',
      builder: (context, state) => const LetterBuilderScreen(),
    ),
    GoRoute(
      path: '/deadlines',
      builder: (context, state) => const DeadlinesScreen(),
    ),
    GoRoute(
      path: '/settings',
      builder: (context, state) => const SettingsScreen(),
    ),
  ],
);
