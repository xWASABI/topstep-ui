from datetime import datetime, timedelta
from typing import Any, Dict, Optional

from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError, jwt

from app.core.config import settings

# OAuth2 scheme for token authentication
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="api/Auth/loginKey")

# Token store (in-memory for development, would use Redis or database in production)
token_store = {}

# Store for Topstep API tokens (in-memory for development, would use Redis or database in production)
topstep_token_store = {}


def create_access_token(data: Dict[str, Any], expires_delta: Optional[timedelta] = None) -> str:
    """Create a new JWT access token"""
    to_encode = data.copy()
    
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, settings.JWT_SECRET, algorithm=settings.JWT_ALGORITHM)
    
    # Store the token
    token_store[encoded_jwt] = data.get("sub")
    
    return encoded_jwt


def verify_token(token: str) -> Dict[str, Any]:
    """Verify the JWT token and return the decoded payload"""
    try:
        payload = jwt.decode(token, settings.JWT_SECRET, algorithms=[settings.JWT_ALGORITHM])
        username = payload.get("sub")
        
        if username is None:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Could not validate credentials",
                headers={"WWW-Authenticate": "Bearer"},
            )
        
        # Check if token exists in our store
        if token not in token_store:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Session not found",
                headers={"WWW-Authenticate": "Bearer"},
            )
            
        return payload
    except JWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Could not validate credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )


def get_current_user(token: str = Depends(oauth2_scheme)) -> str:
    """Get the current authenticated user from the token"""
    payload = verify_token(token)
    return payload.get("sub")


def remove_token(token: str) -> None:
    """Remove a token from the store (used during logout)"""
    if token in token_store:
        del token_store[token]
    
    # Also remove the Topstep token if it exists
    if token in topstep_token_store:
        del topstep_token_store[token]


def store_topstep_token(jwt_token: str, topstep_token: str) -> None:
    """Store the Topstep API token associated with our JWT token"""
    print(f"[AUTH] Storing Topstep token for JWT: {jwt_token[:10]}...")
    topstep_token_store[jwt_token] = topstep_token
    print(f"[AUTH] Current token store size: {len(topstep_token_store)}")


def get_topstep_token(jwt_token: str) -> Optional[str]:
    """Get the Topstep API token for the given JWT token"""
    result = topstep_token_store.get(jwt_token)
    if result:
        print(f"[AUTH] Found Topstep token for JWT: {jwt_token[:10]}...")
    else:
        print(f"[AUTH] No Topstep token found for JWT: {jwt_token[:10]}...")
        print(f"[AUTH] Available tokens: {len(topstep_token_store)}")
        if topstep_token_store:
            # Print the first few chars of the keys we do have
            keys = [k[:10] + '...' for k in topstep_token_store.keys()]
            print(f"[AUTH] Token keys: {keys}")
    return result
