import httpx
from typing import Dict, Any, Optional
from app.core.config import settings

class ApiService:
    """Service to handle API calls to the Topstep API"""
    
    def __init__(self):
        self.base_url = settings.API_BASE_URL
        self.timeout = 30.0  # 30 seconds timeout
    
    async def _request(
        self, 
        method: str, 
        endpoint: str, 
        data: Optional[Dict[str, Any]] = None, 
        token: Optional[str] = None
    ) -> Dict[str, Any]:
        """Make a request to the API"""
        url = f"{self.base_url}{endpoint}"
        headers = {"Content-Type": "application/json"}
        
        if token:
            headers["Authorization"] = f"Bearer {token}"
        
        try:
            print(f"Making {method} request to {url}")
            if data:
                print(f"Request data: {data}")
                
            async with httpx.AsyncClient(timeout=self.timeout, verify=True) as client:
                if method.upper() == "GET":
                    response = await client.get(url, headers=headers)
                elif method.upper() == "POST":
                    response = await client.post(url, json=data, headers=headers)
                else:
                    raise ValueError(f"Unsupported method: {method}")
                
                print(f"Response status: {response.status_code}")
                # Print response content for debugging
                print(f"Response content: {response.text[:1000]}")  # Limit to first 1000 chars
                
                # For successful responses
                if 200 <= response.status_code < 300:
                    # For plain text responses like ping
                    if response.headers.get("content-type") == "text/plain":
                        return response.text
                    
                    # For JSON responses
                    try:
                        return response.json()
                    except Exception as e:
                        print(f"Error parsing JSON response: {str(e)}")
                        return {
                            "success": False,
                            "errorMessage": "Invalid response format from API",
                            "errorCode": 8  # UNKNOWN_ERROR
                        }
                else:
                    # Handle API errors
                    try:
                        error_json = response.json()
                        return error_json
                    except Exception:
                        # If we can't parse JSON, return a standard error format
                        return {
                            "success": False,
                            "errorMessage": f"API error: {response.status_code} - {response.text}",
                            "errorCode": 8  # UNKNOWN_ERROR
                        }
        except httpx.HTTPStatusError as e:
            print(f"HTTP error: {e.response.status_code} - {e.response.text}")
            return {
                "success": False,
                "errorMessage": f"HTTP error: {e.response.status_code}",
                "errorCode": 8  # UNKNOWN_ERROR
            }
        except httpx.RequestError as e:
            print(f"Request error: {str(e)}")
            return {
                "success": False,
                "errorMessage": f"Request error: {str(e)}",
                "errorCode": 8  # UNKNOWN_ERROR
            }
        except Exception as e:
            print(f"Unexpected error: {str(e)}")
            import traceback
            traceback.print_exc()
            return {
                "success": False,
                "errorMessage": f"Unexpected error: {str(e)}",
                "errorCode": 8  # UNKNOWN_ERROR
            }
    
    # Auth endpoints
    async def login_with_api_key(self, username: str, api_key: str) -> Dict[str, Any]:
        """Login with API key"""
        return await self._request(
            "POST", 
            "/api/Auth/loginKey",
            data={"userName": username, "apiKey": api_key}
        )
    
    async def login_with_app(self, request_data: Dict[str, Any]) -> Dict[str, Any]:
        """Login with application credentials"""
        return await self._request(
            "POST",
            "/api/Auth/loginApp",
            data=request_data
        )
    
    async def logout(self, token: str) -> Dict[str, Any]:
        """Logout the current user"""
        return await self._request(
            "POST",
            "/api/Auth/logout",
            token=token
        )
        
    async def validate_token(self, token: str) -> Dict[str, Any]:
        """Validate a token with the Topstep API"""
        try:
            return await self._request(
                "POST",
                "/api/Auth/validate",
                token=token
            )
        except Exception as e:
            print(f"Token validation error with Topstep API: {str(e)}")
            return {
                "success": False,
                "errorMessage": "Failed to validate token with Topstep API",
                "errorCode": 8  # UNKNOWN_ERROR
            }
    
    # Account endpoints
    async def search_accounts(self, request_data: Dict[str, Any], token: str) -> Dict[str, Any]:
        """Search for accounts"""
        return await self._request(
            "POST",
            "/api/Account/search",
            data=request_data,
            token=token
        )
    
    # Contract endpoints
    async def search_contracts(self, request_data: Dict[str, Any], token: str) -> Dict[str, Any]:
        """Search for contracts"""
        return await self._request(
            "POST",
            "/api/Contract/search",
            data=request_data,
            token=token
        )
    
    async def search_contract_by_id(self, request_data: Dict[str, Any], token: str) -> Dict[str, Any]:
        """Search for contract by ID"""
        return await self._request(
            "POST",
            "/api/Contract/searchById",
            data=request_data,
            token=token
        )
    
    async def available_contracts(self, request_data: Dict[str, Any], token: str) -> Dict[str, Any]:
        """Get available contracts"""
        return await self._request(
            "POST",
            "/api/Contract/available",
            data=request_data,
            token=token
        )
    
    # History endpoints
    async def retrieve_bars(self, request_data: Dict[str, Any], token: str) -> Dict[str, Any]:
        """Retrieve bars"""
        return await self._request(
            "POST",
            "/api/History/retrieveBars",
            data=request_data,
            token=token
        )
    
    # Order endpoints
    async def search_orders(self, request_data: Dict[str, Any], token: str) -> Dict[str, Any]:
        """Search for orders"""
        return await self._request(
            "POST",
            "/api/Order/search",
            data=request_data,
            token=token
        )
    
    async def search_open_orders(self, request_data: Dict[str, Any], token: str) -> Dict[str, Any]:
        """Search for open orders"""
        return await self._request(
            "POST",
            "/api/Order/searchOpen",
            data=request_data,
            token=token
        )
    
    async def place_order(self, request_data: Dict[str, Any], token: str) -> Dict[str, Any]:
        """Place a new order"""
        return await self._request(
            "POST",
            "/api/Order/place",
            data=request_data,
            token=token
        )
    
    async def cancel_order(self, request_data: Dict[str, Any], token: str) -> Dict[str, Any]:
        """Cancel an order"""
        return await self._request(
            "POST",
            "/api/Order/cancel",
            data=request_data,
            token=token
        )
    
    async def modify_order(self, request_data: Dict[str, Any], token: str) -> Dict[str, Any]:
        """Modify an order"""
        return await self._request(
            "POST",
            "/api/Order/modify",
            data=request_data,
            token=token
        )
    
    # Position endpoints
    async def search_open_positions(self, request_data: Dict[str, Any], token: str) -> Dict[str, Any]:
        """Search for open positions"""
        return await self._request(
            "POST",
            "/api/Position/searchOpen",
            data=request_data,
            token=token
        )
    
    async def close_contract_position(self, request_data: Dict[str, Any], token: str) -> Dict[str, Any]:
        """Close a contract position"""
        return await self._request(
            "POST",
            "/api/Position/closeContract",
            data=request_data,
            token=token
        )
    
    async def partial_close_contract_position(self, request_data: Dict[str, Any], token: str) -> Dict[str, Any]:
        """Partially close a contract position"""
        return await self._request(
            "POST",
            "/api/Position/partialCloseContract",
            data=request_data,
            token=token
        )
    
    # Status endpoints
    async def ping(self) -> str:
        """Ping the API to check if it's up"""
        return await self._request(
            "GET",
            "/api/Status/ping"
        )
    
    # Trade endpoints
    async def search_trades(self, request_data: Dict[str, Any], token: str) -> Dict[str, Any]:
        """Search for trades"""
        return await self._request(
            "POST",
            "/api/Trade/search",
            data=request_data,
            token=token
        )
    
    # Method aliases for our routes
    async def retrieve_orders(self, request_data: Dict[str, Any], token: str) -> Dict[str, Any]:
        """Alias for search_orders"""
        return await self.search_orders(request_data, token)
    
    async def retrieve_positions(self, request_data: Dict[str, Any], token: str) -> Dict[str, Any]:
        """Alias for search_open_positions"""
        return await self.search_open_positions(request_data, token)
    
    async def retrieve_trades(self, request_data: Dict[str, Any], token: str) -> Dict[str, Any]:
        """Alias for search_trades"""
        return await self.search_trades(request_data, token)
    
    async def retrieve_status(self, request_data: Dict[str, Any], token: str) -> Dict[str, Any]:
        """Alias for search_accounts"""
        return await self.search_accounts(request_data, token)


# Create a singleton instance
api_service = ApiService()
