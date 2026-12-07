# Live Smart Commute — Setup

## Feature behavior
- Location is requested only when the user presses Detect Location or Refresh Route.
- The browser sends the coordinates to the configured backend for a one-time route calculation.
- The backend queries Google Routes API for DRIVE, TWO_WHEELER and TRANSIT.
- CampusFlow selects the shortest duration among the modes for which Google returned a route.
- A fixed 10-minute safety buffer is added to the selected route time when calculating the dashboard leave time.
- Traffic is not refreshed automatically. The user must press Refresh Route.
- Raw GPS coordinates are not stored in CampusFlow LocalStorage. The latest route duration, mode, distance and timestamp are saved for the dashboard.

## Important distinction
Google Routes API does not return one cross-mode “Google Maps recommended best mode” result. This implementation compares the available Google Routes API results and selects the shortest returned duration. This can differ from the mode or route Google Maps app ranks first, because Google Maps may account for other user preferences, fare, walking tolerance, transit convenience and product-specific ranking. Transit availability and two-wheeler coverage depend on Google's regional data.

## Backend/API setup required
The Google API key is never included in frontend JavaScript. Deploy `server/` as a separate Node.js service and enable Google Maps Platform Routes API with billing.

1. Create a server-side API key in Google Cloud.
2. Enable Routes API and billing.
3. Restrict the key to Routes API and suitable server-side restrictions.
4. Copy `server/.env.example` to `server/.env` and set `GOOGLE_MAPS_API_KEY`.
5. Set `ALLOWED_ORIGINS` to your exact site origin, e.g. your GitHub Pages origin.
6. In `server/`, run `npm install`, then `npm start`.
7. Set `window.CF_COMMUTE_API_URL` in `commute-config.js` to `https://your-backend-host/api/commute`.

GitHub Pages is static and cannot securely host the API key or execute this backend. The API service must be hosted separately (e.g. Cloud Run or another HTTPS Node host).

## Browser requirements
- Location permission must be granted.
- Browser geolocation generally requires HTTPS or localhost.
- New traffic estimate is fetched only after a manual button press.
