from datetime import timedelta
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer

from app.core.auth import create_access_token, get_current_user, remove_token, store_topstep_token, get_topstep_token, verify_token
from app.core.config import settings
from app.models.schemas import (
    LoginApiKeyRequest, LoginAppRequest, LoginResponse, 
    LogoutResponse, ValidateResponse
)
from app.services.api_service import api_service
from app.utils.error_codes import LoginErrorCode, LogoutErrorCode, ValidateErrorCode

router = APIRouter()


@router.post("/loginKey", response_model=LoginResponse)
async def login_with_api_key(request: LoginApiKeyRequest):
    """Login with API key"""
    try:
        print(f"Login attempt for user: {request.userName}")
        # Forward request to Topstep API
        response = await api_service.login_with_api_key(request.userName, request.apiKey)
        
        print(f"Login response: {response}")
        
        # If successful, create our own token
        if response.get("success", False):
            # Create access token with username as subject
            access_token = create_access_token(
                data={"sub": request.userName},
                expires_delta=timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
            )
            
            # Store the Topstep API token
            topstep_token = response.get("token")
            if topstep_token:
                store_topstep_token(access_token, topstep_token)
                print(f"Stored Topstep token for user: {request.userName}")
            
            # Return success with our token
            return {
                "success": True,
                "errorCode": response.get("errorCode", LoginErrorCode.SUCCESS),
                "token": access_token  # Use our JWT token for local authentication
            }
        
        # If not successful, forward the API response
        return {
            "success": False,
            "errorCode": response.get("errorCode", LoginErrorCode.UNKNOWN_ERROR),
            "errorMessage": response.get("errorMessage", "Login failed")
        }
    except Exception as e:
        # Log the error
        print(f"Login error: {str(e)}")
        import traceback
        traceback.print_exc()
        
        # Return error response
        return {
            "success": False,
            "errorCode": LoginErrorCode.UNKNOWN_ERROR,
            "errorMessage": f"An error occurred during login: {str(e)}"
        }


@router.post("/loginApp", response_model=LoginResponse)
async def login_with_app(request: LoginAppRequest):
    """Login with application credentials"""
    try:
        # Forward request to Topstep API
        response = await api_service.login_with_app(request.dict())
        
        # If successful, create our own token
        if response.get("success", False):
            # Create access token with username as subject
            access_token = create_access_token(
                data={"sub": request.userName},
                expires_delta=timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
            )
            
            # Store the Topstep API token
            topstep_token = response.get("token")
            if topstep_token:
                store_topstep_token(access_token, topstep_token)
                print(f"Stored Topstep token for user: {request.userName}")
            
            # Return success with our token
            return {
                "success": True,
                "errorCode": response.get("errorCode", LoginErrorCode.SUCCESS),
                "token": access_token
            }
        
        # If not successful, forward the API response
        return {
            "success": False,
            "errorCode": response.get("errorCode", LoginErrorCode.UNKNOWN_ERROR),
            "errorMessage": response.get("errorMessage", "Login failed")
        }
    except Exception as e:
        # Log the error
        print(f"Login error: {str(e)}")
        
        # Return error response
        return {
            "success": False,
            "errorCode": LoginErrorCode.UNKNOWN_ERROR,
            "errorMessage": "An error occurred during login"
        }


@router.post("/logout", response_model=LogoutResponse)
async def logout(token: str = Depends(OAuth2PasswordBearer(tokenUrl="api/Auth/loginKey"))):
    """Logout the current user"""
    try:
        print(f"[AUTH] Logout request with token: {token[:10]}...")
        
        # Get the Topstep token
        topstep_token = get_topstep_token(token)
        
        # Call Topstep logout API if we have a token
        if topstep_token:
            try:
                print(f"[AUTH] Calling Topstep logout API with token: {topstep_token[:10]}...")
                await api_service.logout(topstep_token)
            except Exception as e:
                print(f"[AUTH] Topstep logout error: {str(e)}")
        
        # Remove token from our store
        remove_token(token)
        
        # Return success response
        return {
            "success": True,
            "errorCode": LogoutErrorCode.SUCCESS
        }
    except Exception as e:
        # Log the error
        print(f"Logout error: {str(e)}")
        
        # Return error response
        return {
            "success": False,
            "errorCode": LogoutErrorCode.UNKNOWN_ERROR,
            "errorMessage": "An error occurred during logout"
        }


@router.post("/debug", response_model=None)
async def debug_token(token: str = Depends(OAuth2PasswordBearer(tokenUrl="api/Auth/loginKey"))):
    """Debug endpoint to check token status"""
    try:
        # Try to verify the token
        try:
            payload = verify_token(token)
            username = payload.get("sub")
            valid_token = True
        except:
            valid_token = False
            username = None
        
        # Check if we have a Topstep token for this JWT
        topstep_token = get_topstep_token(token)
        has_topstep_token = topstep_token is not None
        
        # Count tokens in store
        jwt_token_count = len(token_store)
        topstep_token_count = len(topstep_token_store)
        
        return {
            "token_valid": valid_token,
            "username": username,
            "has_topstep_token": has_topstep_token,
            "jwt_token_count": jwt_token_count,
            "topstep_token_count": topstep_token_count,
            "token_prefix": token[:10] if token else None,
            "topstep_token_prefix": topstep_token[:10] if topstep_token else None
        }
    except Exception as e:
        print(f"Debug error: {str(e)}")
        import traceback
        traceback.print_exc()
        return {
            "error": str(e)
        }

@router.post("/validate", response_model=ValidateResponse)
async def validate(token: str = Depends(OAuth2PasswordBearer(tokenUrl="api/Auth/loginKey"))):
    """Validate the current user's session"""
    try:
        # First verify our token is valid
        try:
            payload = verify_token(token)
            current_user = payload.get("sub")
        except HTTPException:
            print("Invalid or expired token during validation")
            return {
                "success": False,
                "errorCode": ValidateErrorCode.UNKNOWN_ERROR,
                "errorMessage": "Invalid or expired token"
            }
            
        # Get the Topstep API token
        topstep_token = get_topstep_token(token)
        if not topstep_token:
            print(f"No Topstep token found for JWT: {token[:10]}...")
            return {
                "success": False,
                "errorCode": ValidateErrorCode.UNKNOWN_ERROR,
                "errorMessage": "No Topstep token found"
            }
        
        print(f"Validating Topstep token: {topstep_token[:10]}...")
        
        # Validate with Topstep API
        try:
            topstep_response = await api_service.validate_token(topstep_token)
            if not topstep_response.get("success", False):
                print(f"Topstep token validation failed: {topstep_response}")
                return {
                    "success": False,
                    "errorCode": topstep_response.get("errorCode", ValidateErrorCode.UNKNOWN_ERROR),
                    "errorMessage": topstep_response.get("errorMessage", "Topstep token validation failed")
                }
                
            # Check if Topstep gave us a new token
            new_topstep_token = topstep_response.get("newToken")
            if new_topstep_token:
                topstep_token = new_topstep_token
        except Exception as e:
            print(f"Error validating token with Topstep API: {str(e)}")
            # We'll continue with our token refresh even if Topstep validation fails
            
        # Create a new token (refresh the session)
        new_token = create_access_token(
            data={"sub": current_user},
            expires_delta=timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
        )
        
        # Store the Topstep token with the new JWT token
        store_topstep_token(new_token, topstep_token)
        
        # Return success with new token
        return {
            "success": True,
            "errorCode": ValidateErrorCode.SUCCESS,
            "newToken": new_token
        }
    except Exception as e:
        # Log the error
        print(f"Validation error: {str(e)}")
        
        # Return error response
        return {
            "success": False,
            "errorCode": ValidateErrorCode.UNKNOWN_ERROR,
            "errorMessage": "An error occurred during token validation"
        }
