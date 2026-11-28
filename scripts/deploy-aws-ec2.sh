#!/usr/bin/env bash
# ==============================================================================
# CodeRefactor AI — Automated AWS EC2 (Free Tier) Deployment Script
# Target: Ubuntu 22.04 / 24.04 LTS on t2.micro or t3.micro (100% Free Tier)
# ==============================================================================

set -e

echo "========================================================"
echo "🚀 Starting CodeRefactor AI Setup on AWS EC2 (Free Tier)"
echo "========================================================"

# 1. Configure 2GB Swap (crucial for t2.micro 1GB RAM stability)
if ! swapon --show | grep -q '/swapfile'; then
    echo "📦 Configuring 2GB swap space for t2.micro memory stability..."
    sudo fallocate -l 2G /swapfile || sudo dd if=/dev/zero of=/swapfile bs=1M count=2048
    sudo chmod 600 /swapfile
    sudo mkswap /swapfile
    sudo swapon /swapfile
    echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
    echo "✅ Swap configured successfully."
fi

# 2. Update System Packages & Install Dependencies
echo "🔄 Updating apt repositories..."
sudo apt-get update -y
sudo apt-get install -y --no-install-recommends \
    curl \
    git \
    nginx \
    python3 \
    python3-pip \
    python3-venv \
    build-essential

# 3. Install Node.js 20.x LTS (for Vite frontend build & JS AST parser)
if ! command -v node &> /dev/null; then
    echo "📦 Installing Node.js 20.x LTS..."
    curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
    sudo apt-get install -y nodejs
fi
echo "✅ Node.js $(node -v) & npm $(npm -v) ready."

APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
echo "📂 Project root: $APP_DIR"

# 4. Set Up Python Backend Virtual Environment
echo "🐍 Setting up Python backend virtual environment..."
cd "$APP_DIR/backend"
if [ ! -d "venv" ]; then
    python3 -m venv venv
fi
source venv/bin/activate
pip install --upgrade pip
# Install core dependencies (skipping optional heavy PyTorch/ChromaDB wheels since built-in TF-IDF RAG is active)
grep -Ev '^(chromadb|sentence-transformers)' requirements.txt > /tmp/requirements-ec2.txt
pip install -r /tmp/requirements-ec2.txt
rm -f /tmp/requirements-ec2.txt

# Install JS parser helper dependencies
if [ -d "app/scripts" ]; then
    cd app/scripts
    npm install --production
    cd "$APP_DIR/backend"
fi
echo "✅ Backend dependencies installed."

# 5. Build Frontend React Production Bundle
echo "⚛️ Building Vite production assets..."
cd "$APP_DIR/frontend"
npm install
npm run build

# Copy built assets to web root
sudo mkdir -p /var/www/coderefactor
sudo rm -rf /var/www/coderefactor/*
sudo cp -r dist/* /var/www/coderefactor/
sudo chown -R www-data:www-data /var/www/coderefactor
echo "✅ Frontend built and copied to /var/www/coderefactor."

# 6. Configure Nginx Reverse Proxy
echo "🌐 Configuring Nginx reverse proxy..."
sudo cp "$APP_DIR/scripts/nginx-coderefactor.conf" /etc/nginx/sites-available/coderefactor
sudo ln -sf /etc/nginx/sites-available/coderefactor /etc/nginx/sites-enabled/coderefactor
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl restart nginx
sudo systemctl enable nginx
echo "✅ Nginx configured."

# 7. Configure Systemd Service for FastAPI Backend
echo "⚙️ Creating systemd service for CodeRefactor FastAPI..."
USER_NAME="$(whoami)"
sudo tee /etc/systemd/system/coderefactor.service > /dev/null <<EOF
[Unit]
Description=CodeRefactor AI FastAPI Application
After=network.target

[Service]
User=$USER_NAME
WorkingDirectory=$APP_DIR/backend
Environment="PATH=$APP_DIR/backend/venv/bin:/usr/local/bin:/usr/bin"
EnvironmentFile=-$APP_DIR/.env
ExecStart=$APP_DIR/backend/venv/bin/uvicorn app.main:app --host 127.0.0.1 --port 8000
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
EOF

sudo systemctl daemon-reload
sudo systemctl enable coderefactor
sudo systemctl restart coderefactor
echo "✅ CodeRefactor backend service started."

# 8. Check Public IP and Print Completion Notice
PUBLIC_IP=$(curl -s https://checkip.amazonaws.com || curl -s ifconfig.me || echo "your-ec2-ip")
echo ""
echo "========================================================"
echo "🎉 DEPLOYMENT COMPLETE! CodeRefactor AI is now LIVE."
echo "========================================================"
echo "🌐 Open in your browser: http://$PUBLIC_IP"
echo "🔍 Health Check:         http://$PUBLIC_IP/health"
echo "📚 API Documentation:    http://$PUBLIC_IP/docs"
echo "========================================================"
