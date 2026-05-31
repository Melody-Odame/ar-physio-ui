const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Add 'glb' and 'gltf' to the assets list
config.resolver.assetExts.push('glb', 'gltf', 'task');
config.resolver.sourceExts.push('mjs');

module.exports = config;



