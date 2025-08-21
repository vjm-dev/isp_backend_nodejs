# ISP Backend API - Node.js
A RESTful API backend for Internet Service Provider management system built with Node.js.

> [!NOTE]
> Note: This API is designed to work with the Flutter-based ISP application. Ensure that CORS is properly configured if accessing from different domains.

## Features
- User authentication (login/logout)
- User data management
- Data usage tracking
- Plan management
- RESTful API endpoints
- MySQL database integration

## Requisites
- Node.js v14 or higher
- npm or yarn
- MySQL 5.7 or higher
- TypeScript (installed globally optional)

## Installation
1. Clone the repository
```bash
git clone https://github.com/vjm-dev/isp_backend_nodejs.git
cd isp_backend_nodejs
```
2. Install dependencies
```bash
npm install
```
3. Set up environment variables
```bash
cp .env.example .env
```
Edit the .env file with your configuration:
```
PORT=8080
DB_HOST=localhost
DB_PORT=3306
DB_NAME=isp_app
DB_USER=root
DB_PASSWORD=your_mysql_password
JWT_SECRET=your_jwt_secret_key_here
NODE_ENV=development
```
4. Set up the database

Create a MySQL database named `isp_app`.

Run the SQL script located in `isp_app.sql` to create tables and seed initial data.

5. Build and run the application
```bash
# Development mode with hot reload
npm run dev

# Production build
npm run build
npm start
```

## API Documentation

### Authentication
POST `/v1/auth/login`

Authenticates an user.

Request Body:
```json
{
  "email": "guest@isp.com",
  "password": "password123"
}
```
Success Response:
```json
{
  "id": "user_guest",
  "name": "Guest User",
  "email": "guest@isp.com",
  "phone": "+1234567890",
  "planName": "Internet 100 Mbps",
  "monthlyPayment": 29.99,
  "data_usage": {
    "start_date": "2025-07-20T22:00:00.000Z",
    "end_date": "2025-08-24T22:00:00.000Z",
    "used": 547.25,
    "limit": 500.00,
    "daily_usage": [
      {
        "date": "2025-08-20T22:00:00.000Z",
        "download": 371.50,
        "upload": 74.30
      },
      {
        "date": "2025-08-19T22:00:00.000Z",
        "download": 30.55,
        "upload": 0.90
      },
      {
        "date": "2025-08-18T22:00:00.000Z",
        "download": 5.20,
        "upload": 1.10
      }
    ]
  },
  "lastUpdated": "2025-08-21T12:12:21.539Z"
}
```
### User Data
GET `/v1/users/:userId/data`

Retrieves user information and data usage.

Success Response:
```json
{
  "id": "user_guest",
  "name": "Guest User",
  "email": "guest@isp.com",
  "phone": "+1234567890",
  "planName": "Internet 100 Mbps",
  "monthlyPayment": 29.99,
  "data_usage": {
    "start_date": "2025-07-20T22:00:00.000Z",
    "end_date": "2025-08-24T22:00:00.000Z",
    "used": 547.25,
    "limit": 500.00,
    "daily_usage": [
      {
        "date": "2025-08-20T22:00:00.000Z",
        "download": 371.50,
        "upload": 74.30
      },
      {
        "date": "2025-08-19T22:00:00.000Z",
        "download": 30.55,
        "upload": 0.90
      },
      {
        "date": "2025-08-18T22:00:00.000Z",
        "download": 5.20,
        "upload": 1.10
      }
    ]
  },
  "lastUpdated": "2025-08-21T12:12:56.961Z"
}
```

### Data Usage

POST `/v1/users/:userId/usage`

Updates user data usage.

Headers:

```http
POST /v1/users/user_guest/usage
Content-Type: application/json
Request Body:
{
  "amount": 25.75
}
```
Success Response:
```json
{
  "status": "success"
}
```
### Plans
GET `/v1/plans`

Retrieves all available internet plans.

Success Response:
```json
[
  {
    "id": 1,
    "name": "Internet 100 Mbps",
    "speed": "100 Mbps",
    "monthly_payment": 29.99,
    "data_limit": 500.00,
    "created_at": "2025-08-20T17:30:52.000Z",
    "updated_at": "2025-08-20T17:30:52.000Z"
  },
  {
    "id": 2,
    "name": "Internet 300 Mbps",
    "speed": "300 Mbps",
    "monthly_payment": 49.99,
    "data_limit": 1000.00,
    "created_at": "2025-08-20T17:30:52.000Z",
    "updated_at": "2025-08-20T17:30:52.000Z"
  },
  {
    "id": 3,
    "name": "Internet 1 Gbps",
    "speed": "1 Gbps",
    "monthly_payment": 79.99,
    "data_limit": 2000.00,
    "created_at": "2025-08-20T17:30:52.000Z",
    "updated_at": "2025-08-20T17:30:52.000Z"
  }
]
```