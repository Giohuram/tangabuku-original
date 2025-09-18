# Tanga Buku

Tanga Buku is a mobile reading application built with React Native and Expo that allows users to purchase, download, and read books in PDF and EPUB formats. The app integrates with the Sombabuku backend for unified authentication and book content management.

## Features

- **Book Library**: Browse and search books by genre, author, or title
- **Reading Interface**: Apple Books-inspired reading experience with adjustable preferences
- **Secure Storage**: Protected in-app book storage to prevent extraction
- **Offline Reading**: Download books for offline access
- **Audiobooks**: Listen to audiobooks with playback controls
- **Reading Plans**: Create personalized reading goals with progress tracking
- **Community**: Share thoughts and discuss books with other readers
- **Social Features**: User profiles, following, and content sharing
- **Accessibility**: Screen reader support and adjustable UI elements

## Project Structure

```
├── app/                 # Main application screens
│   ├── (tabs)/          # Tab navigation screens
│   ├── auth/            # Authentication screens
│   ├── settings/        # Settings screens
│   └── *.tsx            # Individual screens
├── components/          # Reusable UI components
├── hooks/               # Custom React hooks
├── services/            # Business logic and API services
├── types/               # TypeScript type definitions
├── assets/              # Images, fonts, and other static assets
└── utils/               # Utility functions
```

## Services

The app uses several services to manage different aspects of the application:

- **api.ts**: Handles all communication with the Sombabuku backend
- **authService.ts**: Manages user authentication and session
- **secureStorage.ts**: Handles secure data storage
- **bookContent.ts**: Manages book content storage and retrieval
- **audiobookService.ts**: Handles audiobook playback and management
- **readingPlanService.ts**: Manages reading plans and progress tracking
- **communityService.ts**: Handles social features and community interactions
- **syncService.ts**: Manages data synchronization
- **downloadService.ts**: Handles book and audiobook downloads
- **readingPreferencesService.ts**: Manages reading preferences
- **utils.ts**: Common utility functions

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npx expo start
   ```

3. Run on iOS:
   ```bash
   npx expo run:ios
   ```

4. Run on Android:
   ```bash
   npx expo run:android
   ```

## Development

### Prerequisites

- Node.js 16+
- Expo CLI
- iOS Simulator or Android Emulator

### Environment Variables

Create a `.env` file with the following variables:

```
API_BASE_URL=https://sombabuku.com/api
```

## Implementation Status

Refer to the [IMPLEMENTATION_CHECKLIST.md](IMPLEMENTATION_CHECKLIST.md) for the current status of feature implementation.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a pull request

## License

This project is licensed under the MIT License.
