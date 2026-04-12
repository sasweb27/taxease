#!/bin/bash
# TaxEase Deployment Script
# Supports multiple hosting platforms

HOSTING=${1:-surge}
DOMAIN=${2:-www.taxease.surge.sh}

echo "🚀 Deploying TaxEase to $HOSTING..."

case $HOSTING in
  surge)
    echo "📍 Deploying to Surge.sh: https://$DOMAIN"
    if ! command -v npx &> /dev/null; then
      echo "❌ Node.js/npx not found. Please install Node.js first."
      exit 1
    fi
    npx -y surge --project ./web --domain $DOMAIN
    echo "✅ Deployment complete! Visit: https://$DOMAIN"
    ;;
    
  netlify)
    echo "📍 Deploying to Netlify..."
    if ! command -v netlify &> /dev/null; then
      echo "📦 Installing Netlify CLI..."
      npm install -g netlify-cli
    fi
    netlify deploy --prod --dir=./web
    echo "✅ Deployment complete!"
    ;;
    
  vercel)
    echo "📍 Deploying to Vercel..."
    if ! command -v vercel &> /dev/null; then
      echo "📦 Installing Vercel CLI..."
      npm install -g vercel
    fi
    vercel --prod ./web
    echo "✅ Deployment complete!"
    ;;
    
  *)
    echo "❌ Unknown hosting platform: $HOSTING"
    echo "Supported platforms: surge, netlify, vercel"
    echo ""
    echo "Usage:"
    echo "  ./deploy.sh surge [domain]     - Deploy to Surge.sh"
    echo "  ./deploy.sh netlify            - Deploy to Netlify"
    echo "  ./deploy.sh vercel             - Deploy to Vercel"
    exit 1
    ;;
esac
