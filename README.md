# Analytical Platform

## What I Did

I created a web application for analyzing time-series data. The application has three main parts:

1. **Backend (Node.js + Express)** - I built a REST API with three endpoints that work with MongoDB
2. **Database (MongoDB)** - I used MongoDB to store measurements with timestamps and numeric values
3. **Frontend (HTML + Chart.js)** - I made a simple web interface where users can view data as charts and see statistics

### Main Features
- Interactive chart that shows data over time
- Date range filtering (users can select start and end dates)
- Four different fields to analyze (field1, field2, field3, field4)
- Statistics calculation (average, min, max, standard deviation, count)
- Error handling for invalid requests

### Technologies I Used
- **Node.js** and **Express** for the server
- **MongoDB** with **Mongoose** for the database
- **Chart.js** for data visualization
- Vanilla JavaScript for the frontend

## How to Run

1. Install dependencies:
   ```bash
   npm install
   ```

2. Make sure MongoDB is running on your computer

3. Add sample data to the database:
   ```bash
   npm run seed
   ```

4. Start the server:
   ```bash
   npm start
   ```

5. Open your browser and go to `http://localhost:3000`

## API Endpoints

- `GET /api/fields` - Get list of available fields
- `GET /api/measurements?field=field1&start_date=2024-01-01&end_date=2024-01-31` - Get measurements
- `GET /api/measurements/metrics?field=field1` - Get statistics (avg, min, max, etc.)

## Database

The application uses MongoDB database called `analytics_db`. Each measurement has:
- `timestamp` - date and time
- `field1`, `field2`, `field3`, `field4` - numeric values

The seed script creates 720 measurements (30 days of hourly data).
