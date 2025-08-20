#!/bin/bash

# Colors for terminal output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${BLUE}Cleaning up environment for fresh install...${NC}"

# Check if we're in the right directory
if [ ! -d "api" ] || [ ! -d "ui" ]; then
    echo -e "${RED}Error: This script must be run from the root project directory${NC}"
    exit 1
fi

# Clean API environment
echo -e "${BLUE}Cleaning API environment...${NC}"
if [ -d "api/venv" ]; then
    rm -rf api/venv
    echo -e "${GREEN}Removed Python virtual environment${NC}"
fi

# Clean node_modules
echo -e "${BLUE}Cleaning UI dependencies...${NC}"
if [ -d "ui/node_modules" ]; then
    rm -rf ui/node_modules
    echo -e "${GREEN}Removed node_modules${NC}"
fi

echo -e "${GREEN}Cleanup complete. You can now run './run.sh' to start with a fresh environment.${NC}"
