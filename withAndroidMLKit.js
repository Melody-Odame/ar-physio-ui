const { withAndroidManifest, AndroidConfig } = require('@expo/config-plugins');

module.exports = function withAndroidMLKit(config) {
  return withAndroidManifest(config, (config) => {
    const mainApplication = AndroidConfig.Manifest.getMainApplicationOrThrow(config.modResults);
    
    // Find or create the <meta-data> tag for com.google.mlkit.vision.DEPENDENCIES
    if (!mainApplication['meta-data']) {
      mainApplication['meta-data'] = [];
    }

    // Check if it already exists to avoid duplicate injections
    const hasMlKitConfig = mainApplication['meta-data'].some(
      (item) => item.$['android:name'] === 'com.google.mlkit.vision.DEPENDENCIES'
    );

    if (!hasMlKitConfig) {
      mainApplication['meta-data'].push({
        $: {
          'android:name': 'com.google.mlkit.vision.DEPENDENCIES',
          'android:value': 'barcode_ui,pose_detection',
          'tools:replace': 'android:value',
        },
      });
    }

    return config;
  });
};