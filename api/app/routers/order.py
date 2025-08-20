from fastapi import APIRouter, Depends
from fastapi.security import OAuth2PasswordBearer

from app.core.token_helper import with_topstep_token

from app.models.schemas import (
    OrderRequest,
    OrderResponse,
    OrdersRequest,
    OrdersResponse,
    CancelOrderRequest,
    CancelOrderResponse
)
from app.services.api_service import api_service

router = APIRouter()
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="api/Auth/loginKey")


@router.post("/placeOrder", response_model=OrderResponse)
@with_topstep_token
async def place_order(
    request: OrderRequest,
    token: str = Depends(oauth2_scheme)
):
    """Place a new order"""
    try:
        # Forward request to Topstep API
        response = await api_service.place_order(
            request_data=request.dict(),
            token=token
        )
        
        # Return the API response
        return response
    except Exception as e:
        # Log the error
        print(f"Place order error: {str(e)}")
        
        # Return error response
        return {
            "success": False,
            "errorMessage": "An error occurred while placing order"
        }


@router.post("/retrieveOrders", response_model=OrdersResponse)
@with_topstep_token
async def retrieve_orders(
    request: OrdersRequest,
    token: str = Depends(oauth2_scheme)
):
    """Retrieve orders"""
    try:
        # Forward request to Topstep API
        response = await api_service.retrieve_orders(
            request_data=request.dict(),
            token=token
        )
        
        # Return the API response
        return response
    except Exception as e:
        # Log the error
        print(f"Retrieve orders error: {str(e)}")
        
        # Return error response
        return {
            "success": False,
            "errorMessage": "An error occurred while retrieving orders"
        }


@router.post("/cancelOrder", response_model=CancelOrderResponse)
@with_topstep_token
async def cancel_order(
    request: CancelOrderRequest,
    token: str = Depends(oauth2_scheme)
):
    """Cancel an order"""
    try:
        # Forward request to Topstep API
        response = await api_service.cancel_order(
            request_data=request.dict(),
            token=token
        )
        
        # Return the API response
        return response
    except Exception as e:
        # Log the error
        print(f"Cancel order error: {str(e)}")
        
        # Return error response
        return {
            "success": False,
            "errorMessage": "An error occurred while canceling order"
        }
