#!/bin/bash

# PM2 Setup Script for VoiceChatBot Server
# This script helps set up PM2 for automatic process recovery

echo "Setting up PM2 for VoiceChatBot Server..."

# Check if PM2 is installed
if ! command -v pm2 &> /dev/null; then
    echo "PM2 is not installed. Installing PM2 globally..."
    sudo npm install -g pm2
else
    echo "PM2 is already installed."
fi

# Create logs directory if it doesn't exist
mkdir -p logs

# Start the server with PM2 (using sudo for port 80)
echo "Starting server with PM2..."
sudo pm2 start ecosystem.config.cjs

# Save PM2 process list for auto-restart on reboot
echo "Saving PM2 process list..."
sudo pm2 save

# Setup PM2 startup script
echo "Setting up PM2 to start on system boot..."
sudo pm2 startup systemd -u root --hp /root


