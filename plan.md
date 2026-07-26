# Detox E2E Testing Integration Plan

## Context

This is a **managed Expo 57 workflow** project (no native `android/` or `ios/` folders yet).
Detox requires native code access, so the first step is generating native folders via `expo prebuild`.
Once native folders exist, follow the standard React Native + Detox Android setup,
configure an Android emulator (AVD) in Android Studio, build a Detox-instrumented APK, and run E2E tests.

**Key versions:**
- Expo: ~57.0.7
- React Native: 0.86.0
- React: 19.2.3
- Detox: 19.x (latest)
- Jest: 29.x (compatible)

---

## Phase 0 — Android Studio & AVD Prerequisites

Before any code changes, ensure the Android toolchain is ready.

### 0.1 Check Android Studio has required SDK components
Open Android Studio → SDK Manager → SDK Tools tab, ensure installed:
- Android SDK Build-Tools (34+)
- Android Emulator
- Android SDK Platform-Tools

### 0.2 Create an AVD (Android Virtual Device)
Open Android Studio → Device Manager → Create Device:
- Hardware: **Pixel 7** (or Pixel 8)
- System Image: **API 34 (Tiramisu)** — download if not present
- AVD Name: `Pixel_7_API_34` ← **note this exactly, used in Detox config**
- Finish & close

### 0.3 Verify adb and emulator are on PATH
Add to your system PATH (usually auto-done by Android Studio):
```
%LOCALAPPDATA%\Android\Sdk\platform-tools
%LOCALAPPDATA%\Android\Sdk\emulator
```
Test:
```bash
adb --version
emulator -list-avds   # should show Pixel_7_API_34
```

### 0.4 Install Detox CLI globally
```bash
npm install -g detox-cli
```

---

## Phase 1 — Generate Native Android Folder (Expo Prebuild)

Since the project is managed Expo, run prebuild to produce the `android/` directory:

```bash
npx expo prebuild --platform android --clean
```

This generates `android/` with all Gradle files, `AndroidManifest.xml`, etc.
The Android package name will be: **`com.detoxexpo`** (derived from slug `detoxexpo`).

> After this step, do **not** delete or regenerate `android/` — Detox patches will live there.

---

## Phase 2 — Install Detox and Jest

```bash
npm install --save-dev detox jest jest-circus
```

Then initialize Detox config:
```bash
detox init -r jest
```

This creates:
- `e2e/` folder
- `e2e/jest.config.js` (or `e2e/config.json`)
- `e2e/environment.js`
- `e2e/firstTest.e2e.js` (sample test)

---

## Phase 3 — Detox Configuration File

Replace the generated `.detoxrc.json` at project root with:

**`.detoxrc.json`**
```json
{
  "testRunner": {
    "args": {
      "$0": "jest",
      "config": "e2e/jest.config.js"
    },
    "jest": {
      "setupTimeout": 120000
    }
  },
  "apps": {
    "android.debug": {
      "type": "android.apk",
      "binaryPath": "android/app/build/outputs/apk/debug/app-debug.apk",
      "build": "cd android && gradlew assembleDebug assembleAndroidTest -DtestBuildType=debug && cd .."
    }
  },
  "devices": {
    "emulator": {
      "type": "android.emulator",
      "device": {
        "avdName": "Pixel_7_API_34"
      }
    }
  },
  "configurations": {
    "android.emu.debug": {
      "device": "emulator",
      "app": "android.debug"
    }
  }
}
```

> On Windows use `gradlew` not `./gradlew` in the build command.

---

## Phase 4 — Android Gradle Modifications

### 4.1 Root `android/build.gradle`
Add the Detox Maven repo and Kotlin classpath:

```gradle
allprojects {
    repositories {
        google()
        mavenCentral()
        maven {
            url "$rootDir/../node_modules/detox/Detox-android"
        }
    }
}

buildscript {
    ext {
        kotlinVersion = '1.8.0'
    }
    dependencies {
        classpath "org.jetbrains.kotlin:kotlin-gradle-plugin:$kotlinVersion"
    }
}
```

### 4.2 App `android/app/build.gradle`
Add Detox dependency and test config:

```gradle
android {
    defaultConfig {
        minSdkVersion 24          // must be >= 18; Expo 57 uses 24
        testBuildType System.getProperty('testBuildType', 'debug')
        testInstrumentationRunner 'androidx.test.runner.AndroidJUnitRunner'
    }
}

dependencies {
    androidTestImplementation('com.wix:detox:+')
    implementation 'androidx.appcompat:appcompat:1.6.1'
}
```

### 4.3 Network Security Config (cleartext for Metro bundler)
Create `android/app/src/main/res/xml/network_security_config.xml`:
```xml
<?xml version="1.0" encoding="utf-8"?>
<network-security-config>
    <domain-config cleartextTrafficPermitted="true">
        <domain includeSubdomains="true">10.0.2.2</domain>
        <domain includeSubdomains="true">localhost</domain>
    </domain-config>
</network-security-config>
```

In `android/app/src/main/AndroidManifest.xml`, add to `<application>`:
```xml
<application
    android:networkSecurityConfig="@xml/network_security_config"
    ... >
```

### 4.4 Detox Test Runner Java Class
Create `android/app/src/androidTest/java/com/detoxexpo/DetoxTest.java`:
```java
package com.detoxexpo;

import com.wix.detox.Detox;
import com.wix.detox.config.DetoxConfig;

import org.junit.Rule;
import org.junit.Test;
import org.junit.runner.RunWith;

import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.filters.LargeTest;
import androidx.test.rule.ActivityTestRule;

@RunWith(AndroidJUnit4.class)
@LargeTest
public class DetoxTest {

    @Rule
    public ActivityTestRule<MainActivity> mActivityRule =
        new ActivityTestRule<>(MainActivity.class, false, false);

    @Test
    public void runDetoxTests() {
        DetoxConfig detoxConfig = new DetoxConfig();
        detoxConfig.idlePolicyConfig.masterTimeoutSec = 90;
        detoxConfig.idlePolicyConfig.idleResourceTimeoutSec = 60;

        Detox.runTests(mActivityRule, detoxConfig);
    }
}
```

---

## Phase 5 — Add npm Scripts

Add to `package.json` `scripts`:
```json
{
  "e2e:build": "detox build --configuration android.emu.debug",
  "e2e:test": "detox test --configuration android.emu.debug",
  "e2e:test:verbose": "detox test --configuration android.emu.debug --loglevel verbose"
}
```

---

## Phase 6 — Write Your First E2E Test

Replace `e2e/firstTest.e2e.js` with:

```javascript
describe('App Launch', () => {
  beforeAll(async () => {
    await device.launchApp();
  });

  beforeEach(async () => {
    await device.reloadReactNative();
  });

  it('should show home screen', async () => {
    await expect(element(by.id('home-screen'))).toBeVisible();
  });
});
```

Add `testID` props to your components so Detox can find them:
```tsx
<View testID="home-screen">
```

---

## Phase 7 — Running Tests (Full Workflow)

### Step 1: Start Metro bundler (separate terminal — keep running)
```bash
npx expo start
```

### Step 2: Boot emulator (if Detox doesn't auto-start it)
```bash
emulator -avd Pixel_7_API_34
```
Wait for the home screen to appear.

### Step 3: Build the Detox-instrumented APK
```bash
npm run e2e:build
```
Outputs:
- `android/app/build/outputs/apk/debug/app-debug.apk`
- `android/app/build/outputs/apk/androidTest/debug/app-debug-androidTest.apk`

### Step 4: Run tests
```bash
npm run e2e:test
```
Detox will:
1. Auto-boot the emulator (if not already running)
2. Install both APKs
3. Launch the app connected to Metro
4. Execute your test suite
5. Report pass/fail results

---

## Files to Create / Modify

| File | Action |
|------|--------|
| `android/` | Generated by `expo prebuild` |
| `.detoxrc.json` | Create — Detox config |
| `android/build.gradle` | Modify — add Detox maven repo + Kotlin |
| `android/app/build.gradle` | Modify — add Detox dep + test runner config |
| `android/app/src/main/res/xml/network_security_config.xml` | Create |
| `android/app/src/main/AndroidManifest.xml` | Modify — add networkSecurityConfig |
| `android/app/src/androidTest/java/com/detoxexpo/DetoxTest.java` | Create |
| `e2e/firstTest.e2e.js` | Create/replace — first real test |
| `package.json` | Modify — add e2e scripts |

---

## Important Notes

- **Prebuild is a one-time step** — after running it, the `android/` folder is maintained like a bare RN project
- **AVD name must match exactly** between Android Studio Device Manager and `.detoxrc.json`
- **Keep Metro running** in a separate terminal while Detox tests run
- **Windows path**: Use `gradlew` not `./gradlew` in build commands
- **Rebuild APK only when** native code or Gradle config changes; JS-only changes don't need a rebuild
- **Future tests**: Add new `.e2e.js` files in `e2e/` — Jest discovers them automatically
