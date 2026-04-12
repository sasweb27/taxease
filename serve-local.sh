#!/bin/bash
# Local hosting script for TaxEase

PORT=${1:-8000}

echo "🚀 Starting TaxEase local server on http://localhost:$PORT"
echo "📁 Serving from: ./web"
echo ""
echo "Press Ctrl+C to stop the server"
echo ""

# Check for Python 3
if command -v python3 &> /dev/null; then
    cd "$(dirname "$0")/web"
    python3 -m http.server $PORT
# Check for Python 2
elif command -v python &> /dev/null; then
    cd "$(dirname "$0")/web"
    python -m SimpleHTTPServer $PORT
# Check for Node.js (http-server)
elif command -v npx &> /dev/null; then
    cd "$(dirname "$0")"
    npx -y http-server web -p $PORT -o
# Check for PHP
elif command -v php &> /dev/null; then
    cd "$(dirname "$0")/web"
    php -S localhost:$PORT
else
    echo "❌ No suitable web server found!"
    echo "Please install one of: Python 3, Node.js, or PHP"
    exit 1
fi

