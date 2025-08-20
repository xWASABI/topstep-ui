from fastapi import APIRouter, Depends
from fastapi.security import OAuth2PasswordBearer

from app.core.token_helper import with_topstep_token

from app.models.schemas import RetrieveBarRequest, RetrieveBarResponse
from app.services.api_service import api_service

router = APIRouter()
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="api/Auth/loginKey")


@router.post("/retrieveBars", response_model=RetrieveBarResponse)
@with_topstep_token
async def retrieve_bars(
    request: RetrieveBarRequest,
    token: str = Depends(oauth2_scheme)
):
    """Retrieve historical bars"""
    try:
        # Forward request to Topstep API
        response = await api_service.retrieve_bars(
            request_data=request.dict(),
            token=token
        )
        
        # Return the API response
        return response
    except Exception as e:
        # Log the error
        print(f"Retrieve bars error: {str(e)}")
        
        # Return error response
        return {
            "success": False,
            "errorMessage": "An error occurred while retrieving bars"
        }
