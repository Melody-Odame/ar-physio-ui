/* eslint-disable */
import * as Router from 'expo-router';

export * from 'expo-router';

declare module 'expo-router' {
  export namespace ExpoRouter {
    export interface __routes<T extends string = string> extends Record<string, unknown> {
      StaticRoutes: `/` | `/(tabs)` | `/(tabs)/` | `/(tabs)/AssessmentScreen` | `/(tabs)/ExerciseScreen` | `/(tabs)/ForgotPasswordScreen` | `/(tabs)/LoginScreen` | `/(tabs)/PreparationScreen` | `/(tabs)/ProgressScreen` | `/(tabs)/RemindersScreen` | `/(tabs)/SessionSummaryScreen` | `/(tabs)/SignUpScreen` | `/(tabs)/WelcomeScreen` | `/AssessmentScreen` | `/ExerciseScreen` | `/ForgotPasswordScreen` | `/LoginScreen` | `/PreparationScreen` | `/ProgressScreen` | `/RemindersScreen` | `/SessionSummaryScreen` | `/SignUpScreen` | `/WelcomeScreen` | `/_sitemap` | `/modal`;
      DynamicRoutes: never;
      DynamicRouteTemplate: never;
    }
  }
}
