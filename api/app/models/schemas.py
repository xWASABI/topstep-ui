from typing import List, Optional
from pydantic import BaseModel
from enum import IntEnum


# Auth models
class LoginApiKeyRequest(BaseModel):
    userName: str
    apiKey: str


class LoginAppRequest(BaseModel):
    userName: str
    password: str
    deviceId: str
    appId: str
    verifyKey: str


class LoginResponse(BaseModel):
    success: bool
    errorCode: int
    errorMessage: Optional[str] = None
    token: Optional[str] = None
    topstepToken: Optional[str] = None


class LogoutResponse(BaseModel):
    success: bool
    errorCode: int
    errorMessage: Optional[str] = None


class ValidateResponse(BaseModel):
    success: bool
    errorCode: int
    errorMessage: Optional[str] = None
    newToken: Optional[str] = None


# Account models
class TradingAccountModel(BaseModel):
    id: int
    name: str
    balance: float
    canTrade: bool
    isVisible: bool
    simulated: bool


class SearchAccountRequest(BaseModel):
    onlyActiveAccounts: bool


class SearchAccountResponse(BaseModel):
    success: bool
    errorCode: int
    errorMessage: Optional[str] = None
    accounts: Optional[List[TradingAccountModel]] = None


# Contract models
class ContractModel(BaseModel):
    id: str
    name: str
    description: str
    tickSize: float
    tickValue: float
    activeContract: bool
    symbolId: str


class SearchContractRequest(BaseModel):
    searchText: Optional[str] = None
    live: bool


class SearchContractResponse(BaseModel):
    success: bool
    errorCode: int
    errorMessage: Optional[str] = None
    contracts: Optional[List[ContractModel]] = None


class SearchContractByIdRequest(BaseModel):
    contractId: str


class SearchContractByIdResponse(BaseModel):
    success: bool
    errorCode: int
    errorMessage: Optional[str] = None
    contract: Optional[ContractModel] = None


class ListAvailableContractRequest(BaseModel):
    live: bool


class ListAvailableContractResponse(BaseModel):
    success: bool
    errorCode: int
    errorMessage: Optional[str] = None
    contracts: Optional[List[ContractModel]] = None


# Bar models
class AggregateBarUnit(IntEnum):
    UNSPECIFIED = 0
    SECOND = 1
    MINUTE = 2
    HOUR = 3
    DAY = 4
    WEEK = 5
    MONTH = 6


class AggregateBarModel(BaseModel):
    t: str  # Timestamp
    o: float  # Open
    h: float  # High
    l: float  # Low
    c: float  # Close
    v: int  # Volume


class RetrieveBarRequest(BaseModel):
    contractId: str
    live: bool
    startTime: str
    endTime: str
    unit: AggregateBarUnit
    unitNumber: int
    limit: int
    includePartialBar: bool


class RetrieveBarResponse(BaseModel):
    success: bool
    errorCode: int
    errorMessage: Optional[str] = None
    bars: Optional[List[AggregateBarModel]] = None


# Order models
class OrderStatus(IntEnum):
    NONE = 0
    OPEN = 1
    FILLED = 2
    CANCELLED = 3
    EXPIRED = 4
    REJECTED = 5
    PENDING = 6


class OrderType(IntEnum):
    UNKNOWN = 0
    LIMIT = 1
    MARKET = 2
    STOP_LIMIT = 3
    STOP = 4
    TRAILING_STOP = 5
    JOIN_BID = 6
    JOIN_ASK = 7


class OrderSide(IntEnum):
    BID = 0
    ASK = 1


class OrderModel(BaseModel):
    id: int
    accountId: int
    contractId: str
    symbolId: str
    creationTimestamp: str
    updateTimestamp: Optional[str] = None
    status: OrderStatus
    type: OrderType
    side: OrderSide
    size: int
    limitPrice: Optional[float] = None
    stopPrice: Optional[float] = None
    fillVolume: int
    filledPrice: Optional[float] = None
    customTag: Optional[str] = None


class SearchOrderRequest(BaseModel):
    accountId: int
    startTimestamp: str
    endTimestamp: Optional[str] = None


class SearchOpenOrderRequest(BaseModel):
    accountId: int


class SearchOrderResponse(BaseModel):
    success: bool
    errorCode: int
    errorMessage: Optional[str] = None
    orders: Optional[List[OrderModel]] = None


class PlaceOrderRequest(BaseModel):
    accountId: int
    contractId: str
    type: OrderType
    side: OrderSide
    size: int
    limitPrice: Optional[float] = None
    stopPrice: Optional[float] = None
    trailPrice: Optional[float] = None
    customTag: Optional[str] = None
    linkedOrderId: Optional[int] = None


class PlaceOrderResponse(BaseModel):
    success: bool
    errorCode: int
    errorMessage: Optional[str] = None
    orderId: Optional[int] = None


class CancelOrderRequest(BaseModel):
    accountId: int
    orderId: int


class CancelOrderResponse(BaseModel):
    success: bool
    errorCode: int
    errorMessage: Optional[str] = None


class ModifyOrderRequest(BaseModel):
    accountId: int
    orderId: int
    size: Optional[int] = None
    limitPrice: Optional[float] = None
    stopPrice: Optional[float] = None
    trailPrice: Optional[float] = None


class ModifyOrderResponse(BaseModel):
    success: bool
    errorCode: int
    errorMessage: Optional[str] = None


# Position models
class PositionType(IntEnum):
    UNDEFINED = 0
    LONG = 1
    SHORT = 2


class PositionModel(BaseModel):
    id: int
    accountId: int
    contractId: str
    creationTimestamp: str
    type: PositionType
    size: int
    averagePrice: float


class SearchPositionRequest(BaseModel):
    accountId: int


class SearchPositionResponse(BaseModel):
    success: bool
    errorCode: int
    errorMessage: Optional[str] = None
    positions: Optional[List[PositionModel]] = None


class CloseContractPositionRequest(BaseModel):
    accountId: int
    contractId: str


class ClosePositionResponse(BaseModel):
    success: bool
    errorCode: int
    errorMessage: Optional[str] = None


class PartialCloseContractPositionRequest(BaseModel):
    accountId: int
    contractId: str
    size: int


class PartialClosePositionResponse(BaseModel):
    success: bool
    errorCode: int
    errorMessage: Optional[str] = None


# Trade models
class HalfTradeModel(BaseModel):
    id: int
    accountId: int
    contractId: str
    creationTimestamp: str
    price: float
    profitAndLoss: Optional[float] = None
    fees: float
    side: OrderSide
    size: int
    voided: bool
    orderId: int


class SearchTradeRequest(BaseModel):
    accountId: int
    startTimestamp: Optional[str] = None
    endTimestamp: Optional[str] = None


class SearchHalfTradeResponse(BaseModel):
    success: bool
    errorCode: int
    errorMessage: Optional[str] = None
    trades: Optional[List[HalfTradeModel]] = None


# Additional aliases for routes
OrderRequest = PlaceOrderRequest
OrderResponse = PlaceOrderResponse
OrdersRequest = SearchOrderRequest
OrdersResponse = SearchOrderResponse
PositionsRequest = SearchPositionRequest
PositionsResponse = SearchPositionResponse
TradesRequest = SearchTradeRequest
TradesResponse = SearchHalfTradeResponse
StatusRequest = SearchAccountRequest
StatusResponse = SearchAccountResponse
