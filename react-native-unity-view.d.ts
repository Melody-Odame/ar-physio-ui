declare module 'react-native-unity-view' {
  import React from 'react';
  import { ViewStyle } from 'react-native';

  export interface UnityViewProps {
    style?: ViewStyle;
    onUnityMessage?: (event: any) => void;
    onMessage?: (event: any) => void;
    javaScriptEnabled?: boolean;
  }

  export default class UnityView extends React.Component<UnityViewProps> {
    postMessage(gameObject: string, methodName: string, message: string): void;
  }
}