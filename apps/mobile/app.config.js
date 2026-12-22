// Fills in values that must not be committed. GOOGLE_MAPS_API_KEY is an EAS environment
// variable (expo.dev → project → Environment variables); without it Android maps stay blank.
module.exports = ({ config }) => {
  const key = process.env.GOOGLE_MAPS_API_KEY;
  if (key && config.android?.config?.googleMaps) config.android.config.googleMaps.apiKey = key;
  return config;
};
