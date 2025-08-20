from fastapi import APIRouter, Depends
from fastapi.security import OAuth2PasswordBearer

from app.core.token_helper import with_topstep_token

from app.models.schemas import (
    SearchContractRequest, SearchContractResponse,
    SearchContractByIdRequest, SearchContractByIdResponse,
    ListAvailableContractRequest, ListAvailableContractResponse
)
from app.services.api_service import api_service

router = APIRouter()
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="api/Auth/loginKey")


@router.post("/search", response_model=SearchContractResponse)
@with_topstep_token
async def search_contracts(
    request: SearchContractRequest,
    token: str = Depends(oauth2_scheme)
):
    """Search for contracts"""
    try:
        # Forward request to Topstep API
        response = await api_service.search_contracts(
            request_data=request.dict(),
            token=token
        )
        
        # Return the API response
        return response
    except Exception as e:
        # Log the error
        print(f"Search contracts error: {str(e)}")
        
        # Return error response
        return {
            "success": False,
            "errorMessage": "An error occurred while searching contracts"
        }


@router.post("/searchById", response_model=SearchContractByIdResponse)
@with_topstep_token
async def search_contract_by_id(
    request: SearchContractByIdRequest,
    token: str = Depends(oauth2_scheme)
):
    """Search for contract by ID"""
    try:
        # Forward request to Topstep API
        response = await api_service.search_contract_by_id(
            request_data=request.dict(),
            token=token
        )
        
        # Return the API response
        return response
    except Exception as e:
        # Log the error
        print(f"Search contract by ID error: {str(e)}")
        
        # Return error response
        return {
            "success": False,
            "errorMessage": "An error occurred while searching for the contract"
        }


@router.post("/available", response_model=ListAvailableContractResponse)
@with_topstep_token
async def list_available_contracts(
    request: ListAvailableContractRequest,
    token: str = Depends(oauth2_scheme)
):
    """List available contracts"""
    try:
        # Forward request to Topstep API
        response = await api_service.available_contracts(
            request_data=request.dict(),
            token=token
        )
        
        # Return the API response
        return response
    except Exception as e:
        # Log the error
        print(f"Available contracts error: {str(e)}")
        
        # Return error response
        return {
            "success": False,
            "errorMessage": "An error occurred while fetching available contracts"
        }
