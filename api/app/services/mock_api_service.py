import json
from typing import Dict, Any, Optional
from app.core.config import settings
from app.utils.error_codes import LoginErrorCode

class MockApiService:
    """Mock service for API calls during development"""
    
    def __init__(self):
        self.users = {
            "demo": "demo123",  # username: apiKey
            "test": "test123"
        }
        self.tokens = {}  # Store tokens for authenticated users
    
    async def login_with_api_key(self, username: str, api_key: str) -> Dict[str, Any]:
        """Mock login with API key"""
        print(f"Mock login attempt: {username} with key {api_key}")
        
        # Check if user exists and API key matches
        if username in self.users and self.users[username] == api_key:
            # Generate a mock token
            mock_token = f"mock-token-{username}-{api_key[:3]}"
            self.tokens[mock_token] = username
            
            return {
                "success": True,
                "errorCode": LoginErrorCode.SUCCESS,
                "token": mock_token
            }
        
        # Return error for invalid credentials
        return {
            "success": False,
            "errorCode": LoginErrorCode.INVALID_CREDENTIALS,
            "errorMessage": "Invalid username or API key"
        }
    
    async def login_with_app(self, request_data: Dict[str, Any]) -> Dict[str, Any]:
        """Mock login with application credentials"""
        username = request_data.get("userName")
        
        # Always fail for simplicity
        return {
            "success": False,
            "errorCode": LoginErrorCode.APP_NOT_FOUND,
            "errorMessage": "App login not supported in mock mode"
        }
    
    async def logout(self, token: str) -> Dict[str, Any]:
        """Mock logout"""
        if token in self.tokens:
            del self.tokens[token]
        
        return {
            "success": True,
            "errorCode": 0
        }
    
    async def search_accounts(self, request_data: Dict[str, Any], token: str) -> Dict[str, Any]:
        """Mock search for accounts"""
        if token not in self.tokens:
            return {"success": False, "errorCode": 1, "errorMessage": "Invalid token"}
        
        # Return mock accounts
        return {
            "success": True,
            "errorCode": 0,
            "accounts": [
                {
                    "id": 12345,
                    "name": "Demo Trading Account",
                    "balance": 100000.00,
                    "canTrade": True,
                    "isVisible": True,
                    "simulated": True
                }
            ]
        }
    
    # Add more mock methods as needed
    
    # Method aliases for our routes
    async def retrieve_orders(self, request_data: Dict[str, Any], token: str) -> Dict[str, Any]:
        """Alias for search_orders"""
        return {"success": True, "errorCode": 0, "orders": []}
    
    async def retrieve_positions(self, request_data: Dict[str, Any], token: str) -> Dict[str, Any]:
        """Alias for search_open_positions"""
        return {"success": True, "errorCode": 0, "positions": []}
    
    async def retrieve_trades(self, request_data: Dict[str, Any], token: str) -> Dict[str, Any]:
        """Alias for search_trades"""
        return {"success": True, "errorCode": 0, "trades": []}
    
    async def retrieve_status(self, request_data: Dict[str, Any], token: str) -> Dict[str, Any]:
        """Alias for search_accounts"""
        return await self.search_accounts(request_data, token)
    
    # Add default implementations for unimplemented methods
    async def __getattr__(self, name):
        """Handle calls to methods that are not implemented"""
        async def method(*args, **kwargs):
            print(f"Mock API call to {name} with args: {args} and kwargs: {kwargs}")
            return {"success": True, "errorCode": 0, "message": "Mock implementation"}
        return method

# Create a singleton instance for development use
mock_api_service = MockApiService()
