# Android release builds

EAS cloud builds and local Gradle builds are both supported. Neither requires a Play Store listing. The installed app works offline; EAS is a developer build service, not an app backend. Cloud builds upload source and signing material to Expo.

## Release identity

Keep the Android package `com.jwtimer.feasibility` and the existing permanent signing key. Do not let EAS generate a replacement key: it would prevent updates over existing installs.

Version 0.0.2 uses Android version code 2. EAS reads versions from `app.config.ts`; automatic version increments are disabled. Future releases need a higher version code. Keep the generated local `android/app/build.gradle` version aligned.

## 1. Link the Expo project

Run from the active source checkout:

```powershell
cd "D:\App Project to build\JW-Timer"
npx.cmd eas-cli@latest login
npx.cmd eas-cli@latest init
```

Use your Expo account and create or link the intended project. If the CLI cannot edit the dynamic `app.config.ts`, follow its instructions to add the real `extra.eas.projectId` UUID to the config object. Never substitute a guessed ID. Copy the linked app config to the short-path build folder too.

## 2. Prepare private signing credentials

The `production-apk` profile uses `credentialsSource: "local"`. The existing keystore remains outside the repository:

`C:\Users\chrst\JWTimer-Signing\jwtimer-release.jks`

Run these commands in the project root. They prompt without echoing passwords and create a private, ignored `credentials.json`. This file contains plaintext passwords: do not share it, commit it, or paste it in chat. It is not needed for local Gradle builds.

```powershell
$keystorePath = 'C:\Users\chrst\JWTimer-Signing\jwtimer-release.jks'
if (-not (Test-Path -LiteralPath $keystorePath -PathType Leaf)) {
    throw 'Existing release keystore was not found. Do not generate a replacement.'
}
if (Test-Path -LiteralPath '.\credentials.json') {
    throw 'credentials.json already exists. Keep or review the existing private file.'
}
$storeSecret = Read-Host 'Existing keystore password' -AsSecureString
$keySecret = Read-Host 'Existing key password (enter the same password if shared)' -AsSecureString
try {
    $signingCredentials = @{
        android = @{
            keystore = @{
                keystorePath = $keystorePath
                keystorePassword = [System.Net.NetworkCredential]::new('', $storeSecret).Password
                keyAlias = 'jwtimer'
                keyPassword = [System.Net.NetworkCredential]::new('', $keySecret).Password
            }
        }
    }
    $credentialsPath = Join-Path (Get-Location).Path 'credentials.json'
    [System.IO.File]::WriteAllText(
        $credentialsPath,
        ($signingCredentials | ConvertTo-Json -Depth 4),
        [System.Text.UTF8Encoding]::new($false)
    )
} finally {
    Remove-Variable signingCredentials -ErrorAction SilentlyContinue
    $storeSecret.Dispose()
    $keySecret.Dispose()
}
```

EAS uploads locally managed credentials for the build job and disposes of them after the build. Keep your own secure backup of the permanent key and its passwords.

## 3. Check and build

The owner runs checks and builds:

```powershell
npm.cmd run typecheck
npx.cmd --no-install tsx --test tests/*.test.ts
npx.cmd eas-cli@latest build:inspect --platform android --profile production-apk --stage archive --output ./eas-archive
```

Before building, inspect the upload archive. It should include `src/`, `assets/`, `plugins/`, and the native Expo source in `modules/`. It must exclude the root generated `android/` and `ios/`, `node_modules/`, caches, `.env`, credentials, keys, databases, and private backups. Use a fresh output directory for another inspection.

```powershell
npx.cmd eas-cli@latest build --platform android --profile production-apk
```

The result is a standalone signed APK, not a development client or an AAB. No architecture restriction is configured. Download the APK using the successful build's link.

The root native folders are excluded from upload, so EAS generates Android from `app.config.ts` and the checked-in plugins. All required native customization must live in config or plugins, rather than only in generated Gradle files. The Windows CMake plugin skips non-Windows hosts. The local release-signing plugin skips EAS builds so EAS can inject the existing signing credentials.

Test the downloaded APK on a physical device. Install it over the previous signed release without uninstalling, confirm saved data remains, and check timer behavior and offline imports. Publish only the APK and release notes/checksum to GitHub Releases, never the credentials or keystore.

## Local Gradle fallback

Use the short-path build copy after syncing current source and public build configuration. Local generated Android files are retained.

```powershell
cd C:\Users\chrst\JWTimer\android
$releasePassword = Read-Host 'Keystore password' -AsSecureString
$env:JWTIMER_KEYSTORE_PASSWORD = [System.Net.NetworkCredential]::new('', $releasePassword).Password
try {
    .\gradlew.bat assembleRelease --max-workers=1 --no-parallel
} finally {
    Remove-Item Env:JWTIMER_KEYSTORE_PASSWORD -ErrorAction SilentlyContinue
    $releasePassword.Dispose()
}
```

This assumes the existing key and keystore share a password. If they differ, also supply `JWTIMER_KEY_PASSWORD` privately in that terminal and remove it afterward.

Local output: `android/app/build/outputs/apk/release/app-release.apk`.

## Setup status

Build files are prepared. Account login, project linking, private credential creation, archive inspection, cloud compilation, and device upgrade checks remain owner-run. Static checks do not establish that a release build succeeds.

## References

- [APK builds](https://docs.expo.dev/build-reference/apk/)
- [Local signing credentials](https://docs.expo.dev/app-signing/local-credentials/)
- [Upload exclusions](https://docs.expo.dev/build-reference/easignore/)
- [Build environment variables](https://docs.expo.dev/eas/environment-variables/usage/)
