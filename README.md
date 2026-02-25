# GaiaControl

A full-stack environmental monitoring and e-waste marketplace application built with React, Node.js, Express, and MongoDB.

## Features

- **Environmental Dashboard**: Real-time pollution heatmap with GPS integration
- **Data Source Toggle**: Switch between simulated data and Web Bluetooth API sensor connection
- **AI Vision Marketplace**: Upload images of electronics for AI-powered analysis
- **Gamification System**: Earn XP and level up by scanning items
- **Authentication**: Secure login/register system with session management
- **Eco-Minimalism Design**: Clean interface with glassmorphism and smooth animations

## Prerequisites

- Node.js (v16 or higher)
- MongoDB (running locally on port 27017)
- Modern web browser (Chrome or Edge recommended for Bluetooth API)

## Installation

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Make sure MongoDB is running on your system

4. Start the backend server:
```bash
npm run dev
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:5173`

## Usage

1. Open your browser and navigate to `http://localhost:5173`
2. Register a new account or login
3. Explore the environmental dashboard with live pollution data
4. Upload images in the marketplace to analyze electronics and earn XP
5. Level up from Beginner → Intermediate → Advanced → Society Saver → CO2 Destroyer

## Technology Stack

### Frontend
- React 18
- React Router DOM
- Framer Motion (animations)
- Tailwind CSS (styling)
- Leaflet (maps)
- Lucide React (icons)
- Axios (HTTP client)

### Backend
- Node.js & Express
- MongoDB & Mongoose
- Bcrypt (password hashing)
- Express Session (authentication)
- Multer (file uploads)
- CORS

## Project Structure

```
GaiaControl/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── models/
│   │   ├── routes/
│   │   └── middleware/
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── contexts/
│   │   ├── pages/
│   │   ├── utils/
│   │   └── index.css
│   ├── index.html
│   └── package.json
│
└── README.md
```

## Features in Detail

### XP System
- +10 XP for every item scanned
- 5 levels with 30 XP progression between each
- Special animations for "Society Saver" level
- Persistent XP and levels stored in MongoDB

### Environmental Monitoring
- Color-coded pollution zones (Green, Yellow, Red)
- Real-time AQI, CO₂, and O₂ measurements
- Interactive map with pollution hotspots
- GPS location tracking

### E-Waste Marketplace
- Image upload with drag-and-drop
- AI-powered product identification (mock implementation)
- Value estimation and environmental impact calculation
- Marketplace recommendations (eBay, BackMarket, Facebook Marketplace)
- Tips for maximizing resale profit

## Notes

- The image recognition feature uses a mock implementation. For production, integrate a service like Google Cloud Vision API or AWS Rekognition.
- Web Bluetooth API only works in Chrome/Edge browsers and requires HTTPS (except on localhost).
- Make sure MongoDB is running before starting the backend server.

## License

MIT

## Built With ❤️ for a Sustainable Future
