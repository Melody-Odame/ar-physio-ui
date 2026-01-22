const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

const { transformer, resolver } = config;

// Add 'mjs' to the source extensions
config.resolver.sourceExts = [...resolver.sourceExts, 'mjs', 'cjs'];

module.exports = config;