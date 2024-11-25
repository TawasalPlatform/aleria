# Welcome to Aleria app 👋

## Get started

1. Install dependencies

   ```bash
   bun i
   ```

2. Start the app

   ```bash
   bun start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

# Deployment

## iOS

- Firstly you need to have updated xcode

- Then you will need to download credentials.

```bash
npx eas-cli@latest credentials
```

Select `iOS` -> `production` -> Yes (login with apple account) -> ALTRNATIV.COM -> credentials.json -> Download

- Then you can build

```bash
npx eas-cli@latest build --platform ios --local
```

npx eas-cli@latest submit --platform ios
