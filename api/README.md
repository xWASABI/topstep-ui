# Topstep API Backend

This is the backend API service for the Topstep trading platform. It's built with FastAPI and serves as a middleware between the frontend and the Topstep API.

## Project Structure

```
api/
├── app/
│   ├── core/
│   │   ├── auth.py          # Authentication utilities
│   │   ├── config.py        # Configuration settings
│   │   └── error_codes.py   # API error codes
│   ├── models/
│   │   └── schemas.py       # Pydantic models for request/response validation
│   ├── routers/
│   │   ├── account.py       # Account-related endpoints
│   │   ├── auth.py          # Authentication endpoints
│   │   ├── contract.py      # Contract-related endpoints
│   │   ├── history.py       # Historical data endpoints
│   │   ├── order.py         # Order-related endpoints
│   │   ├── position.py      # Position-related endpoints
│   │   ├── status.py        # Status-related endpoints
│   │   └── trade.py         # Trade-related endpoints
│   └── services/
│       └── api_service.py   # Service for making API calls to Topstep
├── main.py                  # Main FastAPI application entry point
└── requirements.txt         # Python dependencies
```

## Getting Started

### Prerequisites

- Python 3.9+
- pip (Python package manager)

### Installation

1. Create a virtual environment:
   ```
   python -m venv venv
   ```

2. Activate the virtual environment:
   ```
   # On Windows
   venv\Scripts\activate
   
   # On macOS/Linux
   source venv/bin/activate
   ```

3. Install dependencies:
   ```
   pip install -r requirements.txt
   ```

4. Create a `.env` file in the root directory with the following environment variables:
   ```
   API_BASE_URL=https://api.topstep.com
   PORT=8000
   DEBUG=True
   CORS_ORIGINS=["http://localhost:3000"]
   ```

### Running the Application

```
uvicorn main:app --reload
```

The API will be available at `http://localhost:8000`.

## API Documentation

Once the application is running, API documentation is available at:

- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

## Authentication

The API uses JWT token-based authentication. To access protected endpoints, you must include the JWT token in the request headers:

```
Authorization: Bearer <token>
```

You can obtain a token by calling the `/api/Auth/loginKey` endpoint with valid credentials.
