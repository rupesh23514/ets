# Backend Login Debugging Guide

## Quick Test with Test Accounts

Your application has mock test accounts that should work immediately:

### Admin Account:
- Email: `admin@example.com`
- Password: `password123`

### Test Account:
- Email: `test@example.com`
- Password: `password`

These are handled directly in the frontend's `AuthContext.jsx` and don't require Supabase, so they should work offline.

---

## Debugging Steps

### 1. **Check Backend Server Logs**
When you start the backend, look for these console logs:

```
✅ GOOD SIGNS:
- "[Auth] Processing authentication for: admin@example.com with provider: email"
- "[Auth] JWT generated successfully for user: admin@example.com"
- "[Auth] Cookie set for user: admin@example.com"
- "Connected to MongoDB"
- "Server running on PORT 5002"

❌ BAD SIGNS:
- "[Auth Error] JWT_SECRET is not set in environment variables"
- "[Auth Error] Missing email in request body"
- "[Auth Error] Missing supabaseUid for email:"
- "ECONNREFUSED" (MongoDB connection failed)
```

### 2. **Check Frontend Browser Console**
Open DevTools (F12) and go to the Console tab. Look for:

```
✅ GOOD SIGNS:
- "Logged in with admin account"
- "Fetching user profile with session: Valid session"
- "Making API request to /api/users/auth"
- "Received user data from backend: 201"

❌ BAD SIGNS:
- "Error fetching user profile:"
- "Network Error"
- "401" or "500" status codes
```

### 3. **Check Network Activity**
Go to DevTools → Network tab, attempt login, and look for:

**Request to `/api/users/auth`:**
- Method: POST
- Status: Should be 201 (Created)
- Headers should include: Content-Type: application/json
- Body should contain: { email, name, supabaseUid, authProvider, profileImage }

**Response should include:**
```json
{
  "_id": "...",
  "name": "Admin User",
  "email": "admin@example.com",
  "role": "admin",
  "token": "eyJ0eXAi...",
  "profileImage": "",
  "isEmailVerified": true
}
```

---

## Common Issues and Solutions

### Issue 1: "JWT_SECRET is not set"
**Cause:** Environment variable missing or not loaded

**Fix:**
```bash
# Check .env file exists
ls -la backend/.env

# Verify JWT_SECRET is set
grep JWT_SECRET backend/.env

# Should show: JWT_SECRET=EventTicketingSystem_SecretKey_2025
```

---

### Issue 2: "Missing supabaseUid" or "Email is required"
**Cause:** Frontend not sending data correctly

**Fix:**
- Check browser console for what's being sent
- Verify Supabase client is initialized in AuthContext
- Ensure `supabase.auth.getSession()` returns valid data

---

### Issue 3: Network shows 500 error
**Cause:** Backend exception thrown

**Fix:**
- Check backend terminal for "[Auth Error]" messages
- Make sure MongoDB is connected (should see "Connected to MongoDB" on startup)
- Verify all required fields are being sent

---

### Issue 4: User authenticated but no profile shows
**Cause:** Token stored but not being used for requests

**Fix:**
- Check that token is in localStorage: `localStorage.getItem('user')`
- Verify axios is sending Authorization header for protected routes
- Check that `authMiddleware.js` is applied to routes that need it

---

### Issue 5: Cookie not being set
**Cause:** CORS or sameSite issues

**Fix:**
- Verify server.js CORS is set to: 
  ```javascript
  cors({ 
    origin: 'http://localhost:5173', 
    credentials: true 
  })
  ```
- Check browser settings: Allow third-party cookies
- Try in incognito mode to exclude cookie restrictions

---

## Testing the Auth Endpoint Directly

### Using curl (PowerShell):

```powershell
$body = @{
  email = "admin@example.com"
  name = "Admin User"
  supabaseUid = "test-123"
  authProvider = "email"
  profileImage = ""
} | ConvertTo-Json

Invoke-WebRequest -Uri "http://localhost:5002/api/users/auth" `
  -Method POST `
  -Body $body `
  -ContentType "application/json"
```

Expected response status: **201 Created**

---

## Environment Variables Checklist

Verify your `.env` file has:

```
✅ MONGO_URI=mongodb+srv://eventtickets_user:...
✅ PORT=5002
✅ JWT_SECRET=EventTicketingSystem_SecretKey_2025
✅ JWT_EXPIRES_IN=7d
✅ NODE_ENV=development
✅ VITE_SUPABASE_URL=https://...
✅ VITE_SUPABASE_ANON_KEY=eyJ...
```

---

## Step-by-Step Test Procedure

1. **Start Backend:**
   ```bash
   cd backend
   npm start
   ```
   Wait for: `Connected to MongoDB` and `Server running on PORT 5002`

2. **Start Frontend:**
   ```bash
   cd frontend
   npm run dev
   ```

3. **Test Login:**
   - Click login button
   - Use: admin@example.com / password123
   - Check browser console for auth messages
   - Check backend terminal for [Auth] logs

4. **If Failed:**
   - Note the specific error message
   - Check backend logs for JWT_SECRET error
   - Verify .env file in backend folder
   - Restart both servers

---

## Important: JWT_SECRET Configuration

The most common issue is **JWT_SECRET not being set or loaded**.

**Current value in .env:**
```
JWT_SECRET=EventTicketingSystem_SecretKey_2025
```

This MUST:
- Be at least 32 characters long ✓ (currently is)
- Be set before server starts ✓
- Be accessible via `process.env.JWT_SECRET` in code

**If you get "JWT_SECRET not set" error:**
1. Stop the backend server
2. Edit `backend/.env` 
3. Ensure the line is there and has no extra spaces
4. Save the file
5. Restart the backend

---

## Getting Help

If login still fails, gather this info:

1. **Backend startup message:**
   - Copy the first 10 lines of console output when backend starts

2. **Frontend browser console error:**
   - Screenshot or copy the exact error message

3. **Network tab response:**
   - Copy the response body from the failed /api/users/auth request

4. **Environment variables:**
   - Run: `npm run env` (if configured) or manually check backend/.env

With this info, the issue can be diagnosed quickly.
