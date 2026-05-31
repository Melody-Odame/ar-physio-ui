import { Platform } from "react-native";

let CameraModule: any = null;

if (Platform.OS !== "web") {
  CameraModule = require("react-native-vision-camera");
}

export default CameraModule;

