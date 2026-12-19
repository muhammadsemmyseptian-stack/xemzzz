# Semmy Gold Calculator for iPhone and Android

A browser-installable PWA companion for the native Android app is in `web/`. It is designed for Safari on iPhone and Chrome on Android. It is not an iOS `.ipa` file.

## Publish

1. Merge the `feature/ios-pwa-calculator` branch into `main`.
2. In the repository, open **Settings → Pages** and set **Build and deployment → Source** to **GitHub Actions**.
3. The `Deploy Semmy Gold PWA` workflow publishes the `web/` folder.
4. Open the published HTTPS page on the iPhone in Safari.

## Install on iPhone

1. Open the published site in Safari.
2. Tap **Share**.
3. Choose **Add to Home Screen**.
4. Enable **Open as Web App** when that option is shown, then tap **Add**.

On Android, open the HTTPS page in Chrome and choose **Install app** or **Add to Home screen**.

After the first successful load, the PWA assets are cached for offline use. An internet connection is still needed for the first visit and initial installation.

## Calculation model

- Balance is entered in USC.
- Risk percentage and reward multiplier are editable.
- The default risk in the PWA is 1%, matching the current APK build workflow's default-risk patch. Change it in the field to match the risk setting you intend to use.
- The app-specific SL unit uses 1 unit = USD 0.10 price movement.
- The current model assumes 1 cent lot is approximately 1 troy ounce and rounds volume down to 0.01 cent lot.

This is a planning estimate. Verify the contract specifications in your own Exness account and test it on demo before using it for live orders. Spread, commission, slippage, and execution can change the realized risk.
