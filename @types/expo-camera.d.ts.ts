declare module "expo-camera" {
  import { Component } from "react";
  import { ViewProps } from "react-native";

  export class Camera extends Component<ViewProps> {
    takePictureAsync(options?: any): Promise<any>;
    static Constants: any;
  }

  export function useCameraPermissions(): [any, () => Promise<void>];
}
