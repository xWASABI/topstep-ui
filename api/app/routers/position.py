from fastapi import APIRouter, Depends
from fastapi.security import OAuth2PasswordBearer

from app.core.token_helper import with_topstep_token

from app.models.schemas import PositionsRequest, PositionsResponse
from app.services.api_service import api_service

router = APIRouter()
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="api/Auth/loginKey")


@router.post("/retrievePositions", response_model=PositionsResponse)
@with_topstep_token
async def retrieve_positions(
    request: PositionsRequest,
    token: str = Depends(oauth2_scheme)
):
    """Retrieve positions"""
    try:
        # Forward request to Topstep API
        response = await api_service.retrieve_positions(
            request_data=request.dict(),
            token=token
        )
        
        # Return the API response
        return response
    except Exception as e:
        # Log the error
        print(f"Retrieve positions error: {str(e)}")
        
        # Return error response
        return {
            "success": False,
            "errorMessage": "An error occurred while retrieving positions"
        }
