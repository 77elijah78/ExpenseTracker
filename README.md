# Expense Tracker

A React Native expense tracking app built with Expo, featuring user authentication, expense management, budget tracking, and analytics.

> 📘 **Full specification, improvement log (Rounds 1–22), architecture, and prioritized roadmap:**
> see [`PROJECT.md`](./PROJECT.md).

## Features

- User authentication (Sign Up / Sign In)
- Add expenses with categories, dates, and currencies
- View expense list with search and filtering
- Track spending with pie charts and statistics
- Set and manage monthly/weekly/yearly budgets
- Budget alert notifications
- Custom category management
- Dark/Light theme support
- Export data (CSV/PDF)
- Profile management

## Tech Stack

- React Native + Expo
- Expo Router (file-based routing)
- Expo SQLite (local database)
- React Navigation (Drawer)
- TypeScript
- React Native Gifted Charts

## Get started

1. Install dependencies

    ```bash
    npm install
    ```

2. Start the app

    ```bash
    npx expo start
    ```

3. Run on device/simulator

    ```bash
    npm run ios
    npm run android
    npm run web
    ```

## Project Structure

```
app/                  # Expo Router screens
  (auth)/             # Authentication screens
  (root)/             # Main app screens
components/           # Reusable UI components
features/             # Feature-specific screens
  Home/
  AddExpense/
  ExpenseList/
  Settings/
  Profile/
database/             # SQLite database layer
context/              # React contexts (Auth, Theme)
hooks/                # Custom React hooks
types/                # TypeScript type definitions
utils/                # Utility functions
```

## Scripts

- `npm start` - Start Expo development server
- `npm run ios` - Run on iOS simulator
- `npm run android` - Run on Android emulator
- `npm run web` - Run on web
- `npm run lint` - Run ESLint
