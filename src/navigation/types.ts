import type { NavigatorScreenParams } from '@react-navigation/native';
export type TabParams = { Sessions: undefined; 'My Bookings': undefined; Profile: undefined };
export type RootParams = {
  Auth: undefined;
  Main: NavigatorScreenParams<TabParams> | undefined;
  SessionDetails: { sessionId: number };
  BookSession: { sessionId: number };
};
export type AuthParams = { Login: undefined; Register: undefined };
