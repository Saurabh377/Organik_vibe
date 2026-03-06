#!/bin/bash

# 🚀 QUICK START: Resolve Critical Blocking Items
# Run this script to immediately test and verify both critical items
# Usage: bash backend/quick-start-critical-items.sh

echo "============================================"
echo "  OrganikVibes v1.0 - Critical Items Tester"
echo "============================================"
echo ""

# Color codes
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[0;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Check if we're in backend directory
if [ ! -f "package.json" ]; then
  echo -e "${RED}✗ Please run this script from the backend directory${NC}"
  echo "  cd backend"
  echo "  bash quick-start-critical-items.sh"
  exit 1
fi

echo -e "${BLUE}Step 1: Checking dependencies...${NC}"
if ! command -v node &> /dev/null; then
  echo -e "${RED}✗ Node.js not found. Please install Node.js first.${NC}"
  exit 1
fi
echo -e "${GREEN}✓ Node.js found: $(node --version)${NC}"
echo ""

echo -e "${BLUE}Step 2: Installing dependencies...${NC}"
if [ ! -d "node_modules" ]; then
  npm install > /dev/null 2>&1
  if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ Dependencies installed${NC}"
  else
    echo -e "${RED}✗ Failed to install dependencies${NC}"
    exit 1
  fi
else
  echo -e "${GREEN}✓ Dependencies already installed${NC}"
fi
echo ""

echo -e "${BLUE}Step 3: Setting up .env file...${NC}"
if [ ! -f ".env" ]; then
  if [ -f ".env.example" ]; then
    cp .env.example .env
    echo -e "${GREEN}✓ Created .env from template${NC}"
    echo -e "${YELLOW}⚠ Please fill in your API keys:${NC}"
    echo "  1. MONGODB_URI - MongoDB Atlas connection"
    echo "  2. RAZORPAY_KEY_ID & RAZORPAY_KEY_SECRET - from https://dashboard.razorpay.com"
    echo "  3. RAZORPAY_WEBHOOK_SECRET - from Razorpay webhooks settings"
    echo "  4. BREVO_API_KEY - from https://app.brevo.com"
    echo "  5. SHIPROCKET_API_TOKEN - from https://shiprocket.in"
    echo ""
    echo -e "${YELLOW}Edit backend/.env and fill in the values above${NC}"
    echo ""
  else
    echo -e "${YELLOW}⚠ .env.example not found${NC}"
  fi
else
  echo -e "${GREEN}✓ .env file already exists${NC}"
fi
echo ""

echo -e "${BLUE}Step 4: Checking environment variables...${NC}"
MISSING_VARS=()

# Check critical variables
if ! grep -q "^MONGODB_URI=" .env 2>/dev/null || grep "^MONGODB_URI=mongodb://localhost" .env &>/dev/null; then
  MISSING_VARS+=("MONGODB_URI")
fi

if ! grep -q "^RAZORPAY_KEY_ID=" .env 2>/dev/null || grep "^RAZORPAY_KEY_ID=rzp_test_xxxxxx" .env &>/dev/null; then
  MISSING_VARS+=("RAZORPAY_KEY_ID")
fi

if ! grep -q "^RAZORPAY_KEY_SECRET=" .env 2>/dev/null || grep "^RAZORPAY_KEY_SECRET=xxxxx_secret_key" .env &>/dev/null; then
  MISSING_VARS+=("RAZORPAY_KEY_SECRET")
fi

if ! grep -q "^RAZORPAY_WEBHOOK_SECRET=" .env 2>/dev/null || grep "^RAZORPAY_WEBHOOK_SECRET=whsec_test_xxxxxx" .env &>/dev/null; then
  MISSING_VARS+=("RAZORPAY_WEBHOOK_SECRET")
fi

if [ ${#MISSING_VARS[@]} -gt 0 ]; then
  echo -e "${YELLOW}⚠ Some critical variables are not configured:${NC}"
  for var in "${MISSING_VARS[@]}"; do
    echo "  - $var"
  done
  echo ""
  echo -e "${YELLOW}Edit .env file and fill in these values, then run this script again${NC}"
  echo ""
  exit 1
else
  echo -e "${GREEN}✓ All critical environment variables configured${NC}"
fi
echo ""

echo -e "${BLUE}Step 5: Testing webhook functionality...${NC}"
echo "Starting server..."

# Start server in background
npm start > /tmp/server.log 2>&1 &
SERVER_PID=$!

# Wait for server to start
sleep 3

# Check if server is running
if ! kill -0 $SERVER_PID 2>/dev/null; then
  echo -e "${RED}✗ Server failed to start${NC}"
  echo "Error log:"
  cat /tmp/server.log | tail -20
  exit 1
fi

echo -e "${GREEN}✓ Server started (PID: $SERVER_PID)${NC}"
echo ""

# Run webhook tests
echo -e "${BLUE}Step 6: Running webhook tests...${NC}"
npm run test:webhooks

TEST_RESULT=$?

# Kill server
kill $SERVER_PID 2>/dev/null
wait $SERVER_PID 2>/dev/null

echo ""

if [ $TEST_RESULT -eq 0 ]; then
  echo -e "${GREEN}============================================${NC}"
  echo -e "${GREEN}✓ ALL CRITICAL ITEMS VERIFICATION PASSED${NC}"
  echo -e "${GREEN}============================================${NC}"
  echo ""
  echo -e "${GREEN}Status:${NC}"
  echo "  ✓ Razorpay e-NACH Webhooks: WORKING"
  echo "  ✓ Environment Variables: CONFIGURED"
  echo ""
  echo -e "${GREEN}You are ready to proceed with v1.0 launch!${NC}"
  echo ""
  echo "Next steps:"
  echo "  1. Deploy backend to production"
  echo "  2. Deploy frontend"
  echo "  3. Configure Razorpay live mode"
  echo "  4. Run end-to-end tests"
  echo "  5. Launch!"
  echo ""
else
  echo -e "${RED}============================================${NC}"
  echo -e "${RED}✗ SOME TESTS FAILED${NC}"
  echo -e "${RED}============================================${NC}"
  echo ""
  echo "Please check:"
  echo "  1. Environment variables in .env"
  echo "  2. Server logs in /tmp/server.log"
  echo "  3. MongoDB connection"
  echo "  4. Razorpay API keys"
  echo ""
fi

exit $TEST_RESULT
