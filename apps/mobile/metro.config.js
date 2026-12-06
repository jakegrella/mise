// Expo SDK 52+ auto-detects pnpm workspaces; keep the default Metro config.
const { getDefaultConfig } = require('expo/metro-config')

module.exports = getDefaultConfig(__dirname)
