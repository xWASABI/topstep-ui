#!/bin/bash

# Colors for terminal output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to check if a command exists
command_exists() {
  command -v "$1" >/dev/null 2>&1
}

# Function to handle errors
handle_error() {
  echo -e "${RED}Error: $1${NC}"
  exit 1
}

# Check for required dependencies
echo -e "${BLUE}Checking dependencies...${NC}"

# Check for Node.js
if ! command_exists node; then
  handle_error "Node.js is not installed. Please install it first."
fi

# Check for Python
if ! command_exists python3; then
  handle_error "Python 3 is not installed. Please install it first."
fi

# Find a compatible Python version (3.9, 3.10, or 3.11)
PYTHON_CMD=""
for version in "python3.9" "python3.10" "python3.11" "python3.8" "python3"; do
  if command_exists "$version"; then
    PYTHON_CMD="$version"
    echo -e "${GREEN}Using Python: $PYTHON_CMD${NC}"
    break
  fi
done

if [ -z "$PYTHON_CMD" ]; then
  handle_error "Could not find a compatible Python version (3.8-3.11 recommended)"
fi

# Function to run the UI (React) app
run_ui() {
  echo -e "${GREEN}Starting UI (React) application...${NC}"
  cd ui || handle_error "UI directory not found"
  npm install
  npm start &
  UI_PID=$!
  cd ..
  echo -e "${GREEN}UI started with PID: $UI_PID${NC}"
}

# Function to run the API (FastAPI) app
run_api() {
  echo -e "${GREEN}Starting API (FastAPI) application...${NC}"
  cd api || handle_error "API directory not found"
  
  # Check if virtual environment exists, if not create it
  if [ ! -d "venv" ]; then
    echo -e "${BLUE}Creating Python virtual environment...${NC}"
    $PYTHON_CMD -m venv venv
  fi
  
  # If venv exists but seems to be using an incompatible Python version, recreate it
  if [ -d "venv" ] && [ -f "venv/pyvenv.cfg" ]; then
    CURRENT_PYTHON=$(grep "version" venv/pyvenv.cfg | cut -d "=" -f2 | tr -d " ")
    if [[ "$CURRENT_PYTHON" == 3.13* ]]; then
      echo -e "${BLUE}Detected Python 3.13 in virtual environment. Recreating with compatible version...${NC}"
      rm -rf venv
      $PYTHON_CMD -m venv venv
    fi
  fi
  
  # Activate virtual environment
  echo -e "${BLUE}Activating virtual environment...${NC}"
  source venv/bin/activate || handle_error "Failed to activate virtual environment"
  
  # Install requirements
  echo -e "${BLUE}Installing Python dependencies...${NC}"
  pip install --upgrade pip
  pip install wheel
  pip install -r requirements.txt
  
  # Run FastAPI app
  echo -e "${BLUE}Starting FastAPI server...${NC}"
  uvicorn main:app --reload --port 8000 &
  API_PID=$!
  cd ..
  echo -e "${GREEN}API started with PID: $API_PID${NC}"
}

# Function to clean up on exit
cleanup() {
  echo -e "${BLUE}Stopping all services...${NC}"
  if [ ! -z "$UI_PID" ]; then
    kill $UI_PID 2>/dev/null
  fi
  if [ ! -z "$API_PID" ]; then
    kill $API_PID 2>/dev/null
  fi
  echo -e "${GREEN}All services stopped${NC}"
  exit 0
}

# Set up trap to call cleanup function on script exit
trap cleanup EXIT INT TERM

# Main execution
echo -e "${GREEN}Starting Topstep Application...${NC}"
echo -e "${BLUE}This script will start both the UI and API servers${NC}"

# Run UI and API
run_ui
run_api

echo -e "${GREEN}Both services are now running:${NC}"
echo -e "  - UI: ${BLUE}http://localhost:3000${NC}"
echo -e "  - API: ${BLUE}http://localhost:8000${NC}"
echo -e "  - API Documentation: ${BLUE}http://localhost:8000/docs${NC}"

echo -e "${BLUE}Press Ctrl+C to stop all services${NC}"

# Keep the script running
wait
