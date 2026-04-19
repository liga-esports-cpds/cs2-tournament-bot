#!/bin/bash

# setup.sh - CPDS League Plug & Play Installer
# Designed for Arch Linux

GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${BLUE}"
echo "=========================================="
echo "      🏟️  CPDS LEAGUE STADIUM SETUP       "
echo "=========================================="
echo -e "${NC}"

# 1. CHECK DEPENDENCIES
echo -e "${BLUE}[1/4] Checking dependencies...${NC}"
for cmd in docker docker-compose npm node; do
    if ! command -v $cmd &> /dev/null; then
        echo -e "${RED}Error: $cmd is not installed. Please install it and try again.${NC}"
        exit 1
    fi
done
echo -e "${GREEN}✅ Dependencies verified.${NC}"

# 2. BRING UP SERVICES
echo -e "${BLUE}[2/4] Launching Infrastructure (Database, Bot, CS2)...${NC}"
# Use env -i to avoid shell overrides
env -i HOME=$HOME PATH=$PATH docker-compose up -d

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Services are starting in the background.${NC}"
else
    echo -e "${RED}❌ Failed to start Docker services.${NC}"
    exit 1
fi

# 3. GENERATE CONNECTION INFO
echo -e "${BLUE}[3/4] Generating Connection Info...${NC}"
HOST_IP=$(curl -s ifconfig.me || hostname -I | awk '{print $1}')
RCON_PW=$(grep "RCON_PASSWORD" .env | cut -d '=' -f2)

echo -e "\n${GREEN}🚀 YOUR STADIUM IS LIVE!${NC}"
echo "------------------------------------------"
echo -e "🎮 CS2 Connect: ${BLUE}connect $HOST_IP:27015${NC}"
echo -e "🔑 RCON Password: ${BLUE}$RCON_PW${NC}"
echo -e "🤖 Webhook URL: ${BLUE}http://$HOST_IP:3000/api/webhooks/match-end${NC}"
echo "------------------------------------------"

# 4. FINAL INSTRUCTIONS
echo -e "${BLUE}[4/4] Finalizing Discord Setup...${NC}"
echo "1. Wait 30 seconds for the bot to fully initialize."
echo "2. Go to your Discord Server."
echo "3. Run the command: /setup-stadium"
echo -e "${GREEN}   This will automatically create all categories, channels, and roles.${NC}"

echo -e "\n${BLUE}Installation complete. Enjoy the league!${NC}"
