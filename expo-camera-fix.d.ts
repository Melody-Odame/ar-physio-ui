declare module 'expo-camera' {
  import { ViewProps } from 'react-native';
  export interface CameraViewProps extends ViewProps {
    facing?: 'front' | 'back';
    ref?: any;
    // add other props if needed
  }
  export const CameraView: React.FC<CameraViewProps>;
  export const useCameraPermissions: any;
  // ... any other missing exports
}