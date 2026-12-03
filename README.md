# Taarak Rewards: app

This is a loyalty card on your phone. Show it at the till to earn points, then spend them on your next purchase.

**The shop is fictional.** All members and sales are made up, and everything resets every night.

**[Try it in your browser](https://taarakmobile.vercel.app)**

![The app's shops, card and offers screens](docs/screens.png)

## Try it in one minute

You don't need a phone or a camera.

1. Open the app and click **Get a demo card**.
2. Click **Copy card number**.
3. Click **Open the till** and choose a shop.
4. Paste the number and click **Find member**.
5. Enter `15000` and confirm.
6. Go back to the app. Your points go up.

## Get the Android app

**[Download the Android app](https://github.com/bluVshal/taarak_mobile/releases/download/v1.0.0/taarak-rewards-1.0.0.apk)** (103 MB)

1. Open the link on an Android phone.
2. Open the downloaded file and tap **Install**.

Android may show a warning because the app is not from the Play Store.

**[Read how the whole project works](https://github.com/bluVshal/taarak_back/blob/main/docs/HOW-IT-WORKS.md)**

## The three parts

| Part | What it does |
|---|---|
| [API](https://github.com/bluVshal/taarak_back) | Stores everything and checks the rules |
| [Till](https://github.com/bluVshal/taarak_front) | Where the cashier scans a card and enters a sale |
| **App** (this repo) | Where the customer sees their card and points |

## What you can do

| Screen | What it shows |
|---|---|
| Card | Points, level, barcode and QR code |
| History | Past purchases |
| Shops | Pictures, addresses, opening hours and directions |
| Offers | Sales and Indian festivals |
| Me | Member details, notification choices and messages |

## How it works

- **The barcode earns points.** It works without internet.
- **The QR code spends points.** It changes every 30 seconds, works once, and needs internet.
- **Points update by themselves.** The card screen checks for changes every 5 seconds.
- **Notifications** tell you about points, sales and festivals. They need the Android app.
- **Your login** is kept in the phone's secure storage.

## Tested on

- A real Android phone: scanning, earning and spending points, notifications, and showing the barcode without internet
- The web version, in Microsoft Edge

It has not been tested on an iPhone.

## Built with

React Native, Expo 58, Expo Router and TypeScript.

## Run it on your computer

Start the [API](https://github.com/bluVshal/taarak_back#run-it-on-your-computer) first. Then run:

```sh
npm install
npx expo start --web
```

The app starts at http://localhost:8081.

### Settings

You don't need these on your computer.

| Name | What it is for |
|---|---|
| `EXPO_PUBLIC_API_URL` | The API's web address |
| `EXPO_PUBLIC_TILL_URL` | The till's web address |

## Build the Android app

You need your own Expo account and Firebase project. Replace `google-services.json` with your file, and change `owner`, `projectId` and the Android package name in `app.json`.

```sh
npx eas-cli@latest build --platform android --profile preview
```

## About the Google key in this repo

`google-services.json` contains a Firebase key. Android apps carry this key inside them, so it is not a password. It is limited to the services the app needs. The private Firebase key is not in this repo.
