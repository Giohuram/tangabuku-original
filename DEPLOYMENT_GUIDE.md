# Tanga Buku Deployment Guide

This guide provides instructions for setting up, building, and deploying the Tanga Buku mobile application.

## Prerequisites

Before you begin, ensure you have the following installed:

- Node.js 16+
- npm or yarn
- Expo CLI (`npm install -g expo-cli`)
- iOS Simulator (for iOS development)
- Android Studio and emulator (for Android development)
- Xcode (for iOS building and deployment)
- Android Studio (for Android building and deployment)

## Setup

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd tangabuku
   ```

2. Install dependencies:
   ```bash
   npm install
   # or
   yarn install
   ```

3. Create a `.env` file in the root directory with the following content:
   ```env
   API_BASE_URL=https://sombabuku.com/api
   ```

4. Start the development server:
   ```bash
   npx expo start
   ```

## Development

### Running on iOS Simulator

```bash
npx expo run:ios
```

### Running on Android Emulator

```bash
npx expo run:android
```

### Running on Physical Devices

1. Install the Expo Go app on your device
2. Scan the QR code displayed in the terminal after running `npx expo start`
3. Or use the Expo CLI to send a link to your device

## Environment Configuration

### Development Environment

The app uses different configurations for different environments:

- **Development**: Uses local API endpoints for testing
- **Staging**: Uses staging API endpoints
- **Production**: Uses production API endpoints

Environment-specific variables can be set in `.env` files:

- `.env.development`
- `.env.staging`
- `.env.production`

## Building for Deployment

### iOS Build

1. Configure app.json for iOS:
   ```json
   {
     "expo": {
       "ios": {
         "bundleIdentifier": "com.yourcompany.tangabuku",
         "buildNumber": "1.0.0"
       }
     }
   }
   ```

2. Build the app:
   ```bash
   npx expo build:ios
   ```

3. For EAS Build (recommended):
   ```bash
   eas build --platform ios
   ```

### Android Build

1. Configure app.json for Android:
   ```json
   {
     "expo": {
       "android": {
         "package": "com.yourcompany.tangabuku",
         "versionCode": 1
       }
     }
   }
   ```

2. Build the app:
   ```bash
   npx expo build:android
   ```

3. For EAS Build (recommended):
   ```bash
   eas build --platform android
   ```

## App Store Deployment

### iOS App Store

1. Create an Apple Developer account
2. Register your app in App Store Connect
3. Generate necessary certificates and provisioning profiles
4. Upload the built IPA file to App Store Connect
5. Complete the app store listing information
6. Submit for review

### Google Play Store

1. Create a Google Play Developer account
2. Register your app in Google Play Console
3. Generate and upload the signed APK/AAB file
4. Complete the store listing information
5. Submit for review

## Environment Variables

The following environment variables are used in the application:

| Variable | Description | Required |
|----------|-------------|----------|
| API_BASE_URL | Base URL for the Sombabuku API | Yes |
| SENTRY_DSN | Sentry DSN for error tracking | No |
| EXPO_CLIENT_ID | Expo client ID for authentication | No |

## Security Considerations

### Secure Storage

The app uses `expo-secure-store` for storing sensitive information:

- Authentication tokens
- User preferences
- Reading progress
- Bookmarks and highlights

### Data Encryption

Book content is encrypted before storage using platform-specific encryption APIs.

### Network Security

All API communications should use HTTPS to ensure data is encrypted in transit.

## Performance Optimization

### Image Optimization

- Use appropriate image sizes for different screen densities
- Implement lazy loading for book covers
- Use caching to reduce network requests

### Code Splitting

- Implement lazy loading for screens and components
- Use dynamic imports for large modules

### Bundle Size

Monitor bundle size to ensure fast app loading:
```bash
npx expo build:web --no-pwa --dev
```

## Testing

### Unit Testing

Run unit tests with:
```bash
npm test
```

### Integration Testing

Run integration tests with:
```bash
npm run test:integration
```

### End-to-End Testing

Run E2E tests with:
```bash
npm run test:e2e
```

## Monitoring and Analytics

### Error Tracking

The app integrates with Sentry for error tracking. Configure the Sentry DSN in environment variables.

### User Analytics

Basic user analytics are collected to understand app usage patterns. Users can opt out in privacy settings.

## Maintenance

### Updates

The app uses Expo's over-the-air updates feature. Deploy updates with:
```bash
npx expo publish
```

### Versioning

Follow semantic versioning:
- Major versions for breaking changes
- Minor versions for new features
- Patch versions for bug fixes

### Backward Compatibility

Ensure new versions maintain backward compatibility with existing user data.

## Troubleshooting

### Common Issues

1. **Build failures**: Check dependencies and environment variables
2. **Runtime errors**: Check logs in Expo Dev Tools
3. **Performance issues**: Profile with React DevTools

### Getting Help

- Check the Expo documentation
- Review error logs in the console
- Consult the implementation checklist
- Reach out to the development team

## CI/CD Pipeline

### GitHub Actions

The project includes GitHub Actions workflows for automated testing and deployment:

- `.github/workflows/test.yml`: Run tests on pull requests
- `.github/workflows/build.yml`: Build app on pushes to main branch
- `.github/workflows/deploy.yml`: Deploy to app stores on tagged releases

### EAS Build

Expo's EAS Build service is recommended for building production versions:

1. Install EAS CLI:
   ```bash
   npm install -g eas-cli
   ```

2. Configure EAS:
   ```bash
   eas build:configure
   ```

3. Build for production:
   ```bash
   eas build --profile production
   ```

## Backup and Recovery

### User Data

User data is synchronized with the Sombabuku backend. Users can restore their data by logging in on a new device.

### Local Storage

Local book storage can be rebuilt by re-downloading purchased books.

## Support

For support with deployment issues, contact the development team or refer to:

- Expo documentation: https://docs.expo.dev/
- React Native documentation: https://reactnative.dev/
- Tanga Buku implementation checklist: IMPLEMENTATION_CHECKLIST.md
