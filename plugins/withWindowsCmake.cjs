'use strict';

const { withAppBuildGradle, withProjectBuildGradle } = require('expo/config-plugins');

const cmakeBlock = `
// @generated begin jw-timer-windows-cmake
// Keep Windows C++ object paths below legacy path limits.
android {
    externalNativeBuild {
        cmake {
            version "3.31.1"
        }
    }
    defaultConfig {
        externalNativeBuild {
            cmake {
                arguments(
                    "-DCMAKE_OBJECT_PATH_MAX=240",
                    "-DCMAKE_JOB_POOLS=jw_timer_native=1",
                    "-DCMAKE_JOB_POOL_COMPILE=jw_timer_native",
                    "-DCMAKE_JOB_POOL_LINK=jw_timer_native"
                )
            }
        }
    }
}
// @generated end jw-timer-windows-cmake
`;
const libraryJobsBlock = `
// @generated begin jw-timer-native-build-jobs
// Bound native compiler memory use inside each library's Ninja build.
subprojects { nativeProject ->
    nativeProject.plugins.withId("com.android.library") {
        def androidLibrary = nativeProject.extensions.getByName("android")
        androidLibrary.defaultConfig.externalNativeBuild.cmake.arguments(
            "-DCMAKE_JOB_POOLS=jw_timer_native=1",
            "-DCMAKE_JOB_POOL_COMPILE=jw_timer_native",
            "-DCMAKE_JOB_POOL_LINK=jw_timer_native"
        )
    }
}
// @generated end jw-timer-native-build-jobs
`;

module.exports = function withWindowsCmake(config) {
    // Linux cloud workers do not need Windows path or memory workarounds.
    if (process.platform !== 'win32') return config;

    config = withAppBuildGradle(config, (gradleConfig) => {
        if (gradleConfig.modResults.language !== 'groovy') {
            throw new Error('JW Timer Windows CMake configuration requires Groovy app build.gradle.');
        }
        const previousBlock = /\r?\n?\/\/ @generated begin jw-timer-windows-cmake[\s\S]*?\/\/ @generated end jw-timer-windows-cmake\r?\n?/g;
        gradleConfig.modResults.contents =
            gradleConfig.modResults.contents.replace(previousBlock, '').trimEnd() + '\n\n' + cmakeBlock + '\n';
        return gradleConfig;
    });

    return withProjectBuildGradle(config, (gradleConfig) => {
        if (gradleConfig.modResults.language !== 'groovy') {
            throw new Error('JW Timer native job limits require Groovy project build.gradle.');
        }
        const previousBlock = /\r?\n?\/\/ @generated begin jw-timer-native-build-jobs[\s\S]*?\/\/ @generated end jw-timer-native-build-jobs\r?\n?/g;
        gradleConfig.modResults.contents =
            gradleConfig.modResults.contents.replace(previousBlock, '').trimEnd() + '\n\n' + libraryJobsBlock + '\n';
        return gradleConfig;
    });
};