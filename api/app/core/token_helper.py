from typing import Callable, Optional, TypeVar, Dict, Any
import functools
from fastapi import Depends
from fastapi.security import OAuth2PasswordBearer

from app.core.auth import get_topstep_token

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="api/Auth/loginKey")

T = TypeVar('T')

def with_topstep_token(
    endpoint_function: Callable[..., T]
) -> Callable[..., T]:
    """
    Decorator to inject the Topstep token into API endpoint functions
    
    This decorator will:
    1. Extract the JWT token from the request
    2. Get the corresponding Topstep token
    3. Replace the JWT token with the Topstep token in the function call
    """
    @functools.wraps(endpoint_function)
    async def wrapper(*args, token: str = Depends(oauth2_scheme), **kwargs):
        # Log the function call and token
        func_name = endpoint_function.__name__
        print(f"[TOKEN HELPER] Called endpoint: {func_name}")
        
        # Get a truncated version of the token for logging
        token_prefix = token[:10] if token else "None"
        print(f"[TOKEN HELPER] Received JWT token: {token_prefix}...")
        
        # Get the Topstep token from our store
        topstep_token = get_topstep_token(token)
        
        if not topstep_token:
            print(f"[TOKEN HELPER] No Topstep token found for JWT: {token_prefix}...")
            error_response = {
                "success": False,
                "errorCode": 8,  # UNKNOWN_ERROR
                "errorMessage": "Authentication error: No Topstep token found"
            }
            return error_response
        
        # Log the Topstep token (first few characters for security)
        ts_token_prefix = topstep_token[:10]
        print(f"[TOKEN HELPER] Using Topstep token: {ts_token_prefix}... for API call to {func_name}")
        
        # Replace the JWT token with the Topstep token
        return await endpoint_function(*args, token=topstep_token, **kwargs)
    
    return wrapper
