#!/bin/bash

# Configuration
USER_ID="ch7221511"
HOST="ssh1.iitd.ac.in"
REMOTE_DIR="~/private_html/vindy"

echo "🚀 Starting Deployment to IITD PrivateWeb..."

# 1. Build the project
echo "📦 Building project..."
npm run build

if [ $? -ne 0 ]; then
    echo "❌ Build failed. Aborting."
    exit 1
fi

# 2. Create remote directory and set parent permissions
echo "📂 Creating remote directory ($REMOTE_DIR)..."
ssh $USER_ID@$HOST "chmod 755 ~ && chmod 755 ~/private_html && mkdir -p $REMOTE_DIR"

# 3. Upload Files
echo "uploading files..."
echo "   - Uploading build artifacts..."
scp -r dist/* $USER_ID@$HOST:$REMOTE_DIR/

echo "   - Uploading proxy.php..."
scp public/proxy.php $USER_ID@$HOST:$REMOTE_DIR/

# Cleanup old diagnostics
echo "🧹 Cleaning up old diagnostic files..."
ssh $USER_ID@$HOST "rm -f $REMOTE_DIR/test.php $REMOTE_DIR/test_mod.php $REMOTE_DIR/test_cgi.php $REMOTE_DIR/test.cgi"

# 4. Set Permissions
echo "🔒 Setting permissions..."
ssh $USER_ID@$HOST "cd $REMOTE_DIR && \
find . -type d -exec chmod 755 {} \; && \
find . -type f -exec chmod 644 {} \;"

echo "✅ Deployment Complete!"
echo "🌍 Access your app here: http://privateweb.iitd.ac.in/~$USER_ID/vindy/"
