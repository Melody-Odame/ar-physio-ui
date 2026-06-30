const { withAndroidManifest } = require('@expo/config-plugins');

module.exports = function withMLKitManifestFix(config) {
  return withAndroidManifest(config, (config) => {
    const manifest = config.modResults;
    const application = manifest.manifest.application[0];

    if (!application['meta-data']) {
      application['meta-data'] = [];
    }

    application['meta-data'] = application['meta-data'].filter(
      (item) => item.$['android:name'] !== 'com.google.mlkit.vision.DEPENDENCIES'
    );

    application['meta-data'].push({
      $: {
        'android:name': 'com.google.mlkit.vision.DEPENDENCIES',
        'android:value': 'pose_detection',
        'tools:replace': 'android:value',
      },
    });

    return config;
  });
};