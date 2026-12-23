// Tap to Pay runs card reading in a second, secure copy of the app process.
// React Native must not start inside that process, so onCreate stops early there.
const { withMainApplication } = require('@expo/config-plugins');

module.exports = function withTapToPayProcess(config) {
  return withMainApplication(config, (cfg) => {
    let src = cfg.modResults.contents;
    if (!src.includes('isInTapToPayProcess')) {
      src = src.replace(
        /override fun onCreate\(\) \{\s*super\.onCreate\(\)/,
        (m) => `${m}\n    if (com.stripeterminalreactnative.TapToPay.isInTapToPayProcess()) return`
      );
      if (!src.includes('isInTapToPayProcess')) throw new Error('withTapToPayProcess: onCreate not found in MainApplication');
    }
    cfg.modResults.contents = src;
    return cfg;
  });
};
