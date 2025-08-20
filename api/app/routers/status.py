from fastapi import APIRouter, Depends
from fastapi.security import OAuth2PasswordBearer

from app.core.token_helper import with_topstep_token

from app.models.schemas import StatusRequest, StatusResponse
from app.services.api_service import api_service

router = APIRouter()
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="api/Auth/loginKey")


@router.post("/retrieveStatus", response_model=StatusResponse)
@with_topstep_token
async def retrieve_status(
    request: StatusRequest,
    token: str = Depends(oauth2_scheme)
):
    """Retrieve account status"""
    try:
        # Forward request to Topstep API
        response = await api_service.retrieve_status(
            request_data=request.dict(),
            token=token
        )
        
        # Return the API response
        return response
    except Exception as e:
        # Log the error
        print(f"Retrieve status error: {str(e)}")
        
        # Return error response
        return {
            "success": False,
            "errorMessage": "An error occurred while retrieving account status"
        }
