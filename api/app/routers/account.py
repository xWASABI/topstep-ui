from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer

from app.core.auth import get_current_user
from app.core.token_helper import with_topstep_token
from app.models.schemas import SearchAccountRequest, SearchAccountResponse
from app.services.api_service import api_service
from app.utils.error_codes import SearchAccountErrorCode

router = APIRouter()
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="api/Auth/loginKey")


@router.post("/search", response_model=SearchAccountResponse)
@with_topstep_token
async def search_accounts(
    request: SearchAccountRequest,
    token: str = Depends(oauth2_scheme)
):
    """Search for accounts"""
    try:
        # Forward request to Topstep API using the Topstep token (injected by the decorator)
        response = await api_service.search_accounts(
            request_data=request.dict(),
            token=token  # This is now the Topstep token thanks to the decorator
        )
        
        # Return the API response
        return response
    except Exception as e:
        # Log the error
        print(f"Search accounts error: {str(e)}")
        
        # Return error response
        return {
            "success": False,
            "errorCode": SearchAccountErrorCode.SUCCESS,  # Using SUCCESS as a default since there are no other error codes defined
            "errorMessage": "An error occurred while searching accounts"
        }
