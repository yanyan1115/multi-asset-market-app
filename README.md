# MyFinanceApp

A cross-asset market watch app for viewing stocks and cryptocurrencies in one place, focused on **watching, comparing, and tracking**. It does not include trading, wallets, or login.

## Screenshots

_Add screenshots here._

- Markets
- Watchlist
- Asset Detail
- Comparison

## Features

- Browse stock and cryptocurrency market lists.
- Sort market assets by gainers, losers, or default order.
- Add mixed stock and crypto assets to a local watchlist.
- Reorder watchlist items manually with drag-and-drop.
- View asset detail charts across 1D, 1W, and 1M ranges.
- Compare 2-3 assets with normalized base-100 performance curves.
- Switch between light and dark themes.

## Non-Goals

- No trading or order placement.
- No wallet or asset custody.
- No login system.
- No push notifications.
- No financial advice.

## Tech Stack

- Expo SDK 54
- React Native 0.81
- React 19
- TypeScript
- React Navigation
- Axios
- AsyncStorage
- react-native-svg
- react-native-draggable-flatlist

## Data Sources

- Cryptocurrency market lists and charts use the CoinGecko public API and do not require an API key.
- Stock detail charts use the Twelve Data API and require your own API key.
- Stock market lists and stock comparison data currently use local mock data.

The app uses a shared `Asset` model and adapter layer so UI components can render stock and crypto data through the same interface.

## Local Setup

Install dependencies:

```powershell
npm install
```

Create a local environment file from the example:

```powershell
Copy-Item .env.example .env
```

Add your Twelve Data API key in `.env`:

```env
EXPO_PUBLIC_TWELVE_DATA_API_KEY=your_twelve_data_api_key_here
```

Start the Expo development server:

```powershell
npm run start
```

Run a specific target:

```powershell
npm run android
npm run ios
npm run web
```

## Type Check

```powershell
npm exec tsc -- --noEmit
```

## Project Structure

```text
src/
├─ api/          # API clients and data adapters
├─ components/   # Reusable UI components
├─ constants/    # App-level constants
├─ hooks/        # Shared hooks
├─ navigation/   # Root navigation setup
├─ screens/      # App screens and screen-specific hooks
├─ services/     # Data orchestration and storage helpers
├─ store/        # Local watchlist state
├─ theme/        # Light/dark theme tokens
├─ types/        # Shared TypeScript models
└─ utils/        # Formatting and normalization helpers
```

## Notes

- Twelve Data Basic currently provides limited free API credits, so stock lists and stock comparison data stay mock-based for a stable local demo.
- Market data is for informational purposes only.
