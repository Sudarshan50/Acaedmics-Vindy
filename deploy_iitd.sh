#!/bin/bash

# Configuration
USER_ID="ch7221511"
HOST="ssh1.iitd.ac.in"
REMOTE_DIR="~/private_html/vindy"

# SSH connection multiplexing setup
SSH_CONTROL_PATH="/tmp/ssh-%r@%h:%p"
SSH_OPTS="-o ControlMaster=auto -o ControlPath=$SSH_CONTROL_PATH -o ControlPersist=60"

echo "🚀 Starting Deployment to IITD PrivateWeb..."

# 1. Build the project
echo "📦 Building project..."
npm run build

if [ $? -ne 0 ]; then
    echo "❌ Build failed. Aborting."
    exit 1
fi

# 2. Establish master SSH connection (asks for password once)
echo "🔐 Establishing SSH connection (enter password once)..."
ssh $SSH_OPTS -fN $USER_ID@$HOST

if [ $? -ne 0 ]; then
    echo "❌ SSH connection failed. Aborting."
    exit 1
fi

# 3. Create remote directory and set parent permissions
echo "📂 Creating remote directory ($REMOTE_DIR)..."
ssh $SSH_OPTS $USER_ID@$HOST "chmod 755 ~ && chmod 755 ~/private_html && mkdir -p $REMOTE_DIR"

# 4. Upload Files
echo "📤 Uploading files..."
echo "   - Uploading build artifacts..."
scp $SSH_OPTS -r dist/* $USER_ID@$HOST:$REMOTE_DIR/

echo "   - Uploading proxy.php..."
scp $SSH_OPTS public/proxy.php $USER_ID@$HOST:$REMOTE_DIR/

# 5. Cleanup old diagnostics
echo "🧹 Cleaning up old diagnostic files..."
ssh $SSH_OPTS $USER_ID@$HOST "rm -f $REMOTE_DIR/test.php $REMOTE_DIR/test_mod.php $REMOTE_DIR/test_cgi.php $REMOTE_DIR/test.cgi"

# 6. Create cache directory with write permissions
echo "📁 Creating cache directory..."
ssh $SSH_OPTS $USER_ID@$HOST "mkdir -p $REMOTE_DIR/cache && chmod 777 $REMOTE_DIR/cache"

# 7. Set Permissions
echo "🔒 Setting permissions..."
ssh $SSH_OPTS $USER_ID@$HOST "cd $REMOTE_DIR && \
find . -type d ! -name 'cache' -exec chmod 755 {} \; && \
find . -type f -exec chmod 644 {} \; && \
chmod 777 cache"

# 7. Close master SSH connection
echo "🔌 Closing SSH connection..."
ssh -O exit -o ControlPath=$SSH_CONTROL_PATH $USER_ID@$HOST 2>/dev/null

echo "✅ Deployment Complete!"
echo "🌍 Access your app here: http://privateweb.iitd.ac.in/~$USER_ID/vindy/"
