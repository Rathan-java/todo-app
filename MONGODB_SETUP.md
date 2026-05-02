# MongoDB Connection Setup Guide

## Overview

This setup provides robust MongoDB connection handling with:
- **SRV fallback to Standard**: Tries MongoDB Atlas SRV first, falls back to standard connection
- **Retry logic**: 3 attempts with 2-second delays between retries
- **Windows DNS support**: Handles DNS resolution issues common on Windows
- **Environment-based credentials**: No hardcoded secrets
- **Clear logging**: Detailed connection attempt reporting

## Prerequisites

1. MongoDB Atlas account: https://www.mongodb.com/cloud/atlas
2. Node.js with `mongoose` installed
3. `.env` file with MongoDB credentials

## Step 1: Get MongoDB Connection Strings

### From MongoDB Atlas:

1. Go to **Deployments** → **Clusters**
2. Click **Connect** on your cluster
3. Choose **Drivers** → **Node.js**
4. Copy the connection string (SRV format)
5. Replace `<username>`, `<password>`, and `<database>` with your credentials

**SRV URI Example:**
```
mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/taskdb?retryWrites=true&w=majority
```

### Get the Standard (non-SRV) URI:

1. In MongoDB Atlas, go to **Connectivity** → **Network Access**
2. Ensure your IP is whitelisted
3. On the **Drivers** page, look for the "Connection String Only" option
4. Select the **Standard** or **Replica Set** format
5. This will show the direct host addresses (e.g., `cluster0-shard-00-00.xxxxx.mongodb.net`)

**Standard URI Example:**
```
mongodb://username:password@cluster0-shard-00-00.xxxxx.mongodb.net:27017,cluster0-shard-00-01.xxxxx.mongodb.net:27017,cluster0-shard-00-02.xxxxx.mongodb.net:27017/taskdb?retryWrites=true&w=majority
```

## Step 2: Configure .env

Update your `.env` file in the `backend/` directory:

```bash
# SRV connection (try this first on Windows)
MONGO_URI_SRV=mongodb+srv://your_username:your_password@cluster0.xxxxx.mongodb.net/taskdb?retryWrites=true&w=majority

# Standard connection (fallback if SRV fails due to DNS)
MONGO_URI_STANDARD=mongodb://your_username:your_password@cluster0-shard-00-00.xxxxx.mongodb.net:27017,cluster0-shard-00-01.xxxxx.mongodb.net:27017,cluster0-shard-00-02.xxxxx.mongodb.net:27017/taskdb?retryWrites=true&w=majority

PORT=5000
```

**Important**: 
- Replace `your_username` and `your_password` with actual MongoDB Atlas credentials
- Replace `xxxxx` with your actual cluster name
- Never commit `.env` to git (add to `.gitignore`)

## Step 3: Ensure .gitignore Includes .env

Add to `.gitignore`:
```
.env
.env.local
.env.*.local
node_modules/
```

## Step 4: Test the Connection

Run your server:

```bash
cd backend
node server.js
```

You should see output like:
```
Initializing MongoDB connection...

[SRV] Attempting connection (attempt 1/3)...
✓ [SRV] Successfully connected to MongoDB at cluster0-shard-00-00.xxxxx.mongodb.net

✓ Server running on http://localhost:5000
```

## Troubleshooting

### Issue: `querySrv EBADNAME` or `querySrv ECONNREFUSED`

**Solution**: This is a Windows DNS resolution issue. The fallback mechanism will automatically try the standard connection.

**To force standard connection** (if needed):
- Comment out `MONGO_URI_SRV` in `.env`
- Ensure `MONGO_URI_STANDARD` is set

### Issue: `Authentication failed` or `Invalid credentials`

**Solution**: 
- Verify username and password are correct
- Check that special characters in password are URL-encoded (e.g., `@` → `%40`)
- Ensure IP whitelist includes your current IP in MongoDB Atlas

### Issue: `Timeout` errors

**Solution**:
- Verify your MongoDB cluster is running
- Check network connectivity (firewall/VPN)
- Increase retry attempts in `config/db.js` if needed (change `MAX_RETRIES`)

### Issue: Connection succeeds but no data visible

**Solution**:
- Verify database name in URI matches your MongoDB Atlas database
- Check that collections exist in MongoDB Atlas

## Connection Flow Diagram

```
Server Start
    ↓
Try MONGO_URI_SRV (attempt 1-3)
    ↓
  [Success] → Connected ✓
    ↓
  [Failure] → Log error
    ↓
Try MONGO_URI_STANDARD (attempt 1-3)
    ↓
  [Success] → Connected ✓
    ↓
  [Failure] → Exit process ✗
```

## Code Reference

### db.js
- **`connectWithRetry()`**: Handles individual connection attempts with retry
- **`connectDB()`**: Main entry point, manages SRV → Standard fallback
- **Timeouts**: 5 second server selection, 45 second socket timeout

### server.js
- **`startServer()`**: Awaits MongoDB connection before starting Express server

## Environment Variable Summary

| Variable | Purpose | Example |
|----------|---------|---------|
| `MONGO_URI_SRV` | MongoDB Atlas SRV connection | `mongodb+srv://user:pass@cluster.mongodb.net/db` |
| `MONGO_URI_STANDARD` | Standard connection (fallback) | `mongodb://user:pass@host1:27017,host2:27017/db` |
| `PORT` | Server port | `5000` |

## Security Best Practices

✅ **Do:**
- Store credentials in `.env` only
- Add `.env` to `.gitignore`
- Use strong passwords (MongoDB Atlas enforces this)
- Restrict IP whitelist in MongoDB Atlas
- Rotate credentials periodically
- Use least-privilege database user roles

❌ **Don't:**
- Hardcode credentials in source code
- Commit `.env` to git
- Share `.env` file
- Use production credentials in development

## Additional Resources

- [MongoDB Atlas Documentation](https://docs.atlas.mongodb.com/)
- [Mongoose Documentation](https://mongoosejs.com/)
- [DNS Issues on Windows](https://github.com/nodejs/node/issues/24220)
