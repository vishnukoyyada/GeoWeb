# GeoWeb – Live Location Map

A web-based live location-sharing application that allows users to share and view their real-time locations on an interactive map.

## Tech Stack

- **Frontend:** Vue 3, TypeScript, Vite, OpenLayers
- **Backend:** Node.js, Express, TypeScript
- **Map Services:** OpenStreetMap, NASA GIBS WMS, GeoServer WFS
- **Location Tracking:** Browser Geolocation API

## Features

- Interactive map with multiple geographic layers.
- Share your current location using browser geolocation.
- View other users' shared locations.
- Automatically refresh location data every 3 seconds.
- Backend API for storing and retrieving location updates.
- Automatic cleanup of inactive locations.

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/vishnukoyyada/GeoWeb.git
cd GeoWeb
```

### 2. Start the frontend

```bash
npm install
npm run dev
```

Frontend: `http://localhost:5173`

### 3. Start the backend

Open another terminal:

```bash
cd backend
npm install
npm run dev
```

Backend: `http://localhost:3001`

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Check server status |
| POST | `/api/locations` | Submit a location |
| GET | `/api/locations` | Retrieve shared locations |

## Note

- Location sharing requires browser permission.
- The backend currently stores locations in memory; data is cleared when the server restarts.
- For production deployment, configure HTTPS and update the frontend API URL.

## Author

**Vishnu Vardhan Koyyada**
