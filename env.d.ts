declare module 'firebase/auth' {
  import { Auth, Persistence } from '@firebase/auth';
  export * from '@firebase/auth';
  export const getReactNativePersistence: (storage: any) => Persistence;
}