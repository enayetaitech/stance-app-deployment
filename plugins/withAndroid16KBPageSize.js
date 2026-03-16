const { withProjectBuildGradle } = require('@expo/config-plugins');

const NDK_VERSION = '27.1.12297006';

/**
 * Updates ext.ndkVersion in the ROOT android/build.gradle so that all native
 * module subprojects (gesture-handler, screens, expo-modules-core, etc.) pick
 * up NDK r27b instead of the SDK 53 default (r26b).
 *
 * These libraries already contain -DANDROID_SUPPORT_FLEXIBLE_PAGE_SIZES=ON in
 * their own build.gradle, but the flag is silently ignored by NDK r26. With
 * NDK r27+ the flag takes effect and produces 16 KB-aligned .so files.
 *
 * expo-build-properties only sets ndkVersion inside the app module's android {}
 * block — it does NOT update rootProject.ext.ndkVersion which is what submodule
 * build.gradle files read.
 */
module.exports = function withAndroid16KBPageSize(config) {
  return withProjectBuildGradle(config, (config) => {
    let contents = config.modResults.contents;

    // Replace the ext.ndkVersion value that Expo prebuild writes into the root
    // android/build.gradle (e.g. "26.1.10909125") with NDK r27b.
    if (contents.includes(`ndkVersion = "${NDK_VERSION}"`)) {
      // Already patched
      return config;
    }

    // Standard Expo prebuild format: ndkVersion = "xx.x.xxxxxxx"
    contents = contents.replace(
      /ndkVersion = "[^"]*"/,
      `ndkVersion = "${NDK_VERSION}"`
    );

    config.modResults.contents = contents;
    return config;
  });
};
