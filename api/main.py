import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.routers import auth, account, contract, history, order, position, status, trade

# Create FastAPI app
app = FastAPI(
    title="Topstep API",
    description="API service for Topstep trading platform",
    version="1.0.0",
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # Allow React frontend
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router, prefix="/api/Auth", tags=["Auth"])
app.include_router(account.router, prefix="/api/Account", tags=["Account"])
app.include_router(contract.router, prefix="/api/Contract", tags=["Contract"])
app.include_router(history.router, prefix="/api/History", tags=["History"])
app.include_router(order.router, prefix="/api/Order", tags=["Order"])
app.include_router(position.router, prefix="/api/Position", tags=["Position"])
app.include_router(status.router, prefix="/api/Status", tags=["Status"])
app.include_router(trade.router, prefix="/api/Trade", tags=["Trade"])

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=settings.PORT, reload=settings.DEBUG)
