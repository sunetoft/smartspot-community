# SmartSpot Community - Testing Guide

## Prerequisites
✅ Backend running on `http://localhost:3000`
✅ Frontend running on `http://localhost:5173`
✅ HubSpot CRM Card deployed to your portal
✅ 3 test groups created in database

---

## Test 1: Verify Groups Exist

**Goal:** Confirm the 3 test groups are in the database

1. Open PowerShell or Terminal
2. Run:
   ```powershell
   Invoke-WebRequest -Uri http://localhost:3000/api/groups -Method GET | Select-Object -ExpandProperty Content
   ```
3. **Expected Result:** You should see 3 groups:
   - General Community
   - VIP Members
   - Product Beta Testers

---

## Test 2: Test the HubSpot CRM Card

**Goal:** Send an invitation from HubSpot to a contact

### Step 2.1: Navigate to a Contact
1. Open your browser and go to: https://app.hubspot.com/contacts/147173933/objects/0-1/views/all/list
2. Log in if needed
3. Click on any contact to open their record

### Step 2.2: Find the Community Card
1. Scroll down on the contact record page
2. Look for a card titled **"Community Invitation"**
3. If you don't see it:
   - Refresh the page
   - Check the "Customize record" settings to ensure custom cards are visible
   - Wait a few minutes (HubSpot can take time to activate new cards)

### Step 2.3: Send an Invitation
1. In the "Community Invitation" card, you should see:
   - A dropdown with 3 groups
   - A "Send Invitation" button
2. Select a group (e.g., "General Community")
3. Click **"Send Invitation"**
4. **Expected Result:** 
   - You should see a success message: "Invitation sent! Check backend console for the invite link."
   - The button should briefly show "Sending..." while processing

### Step 2.4: Get the Invitation Link
1. Go back to your terminal/PowerShell where the backend is running
2. Look for a log message like:
   ```
   [EMAIL SERVICE] Sending invitation to contact@example.com
   [EMAIL SERVICE] Subject: Join General Community on SmartSpot Community
   [EMAIL SERVICE] Link: http://localhost:5173/accept-invite?token=abc123...
   ```
3. **Copy the invitation link** (the full URL after "Link:")

---

## Test 3: Accept the Invitation

**Goal:** Register a new user via the invitation link

### Step 3.1: Open the Invitation Link
1. Paste the invitation link you copied into your browser
2. You should see the **"Join the Community"** page

### Step 3.2: Register
1. Fill in the form:
   - **Full Name:** Test User
   - **Set Password:** password123
2. Click **"Join Community"**
3. **Expected Result:**
   - You should be redirected to the login page
   - OR automatically logged in and taken to the feed

---

## Test 4: Login to the Community

**Goal:** Access the community feed

### Step 4.1: Login
1. If not already logged in, go to: http://localhost:5173/login
2. Enter credentials:
   - **Email:** The email from the invitation
   - **Password:** password123
3. Click **"Sign In"**
4. **Expected Result:** You should be redirected to the community feed

---

## Test 5: Create a Post

**Goal:** Post a message to the community

### Step 5.1: View the Feed
1. You should now see the **"Community Feed"** page
2. At the top, there's a text area with "What's on your mind?"
3. Below it, a dropdown showing the group you joined

### Step 5.2: Create a Post
1. Type a message in the text area (e.g., "Hello from SmartSpot Community!")
2. Ensure the correct group is selected in the dropdown
3. Click the blue **"Post"** button
4. **Expected Result:**
   - The post should appear below in the feed
   - You should see:
     - Your name
     - The post content
     - The date and group name
     - "0 Comments" at the bottom

---

## Test 6: Verify Backend Logs

**Goal:** Confirm all API calls are working

1. Go to your backend terminal
2. You should see logs for:
   - `GET /api/groups` - When loading groups in the CRM card
   - `POST /api/invitations` - When sending an invitation
   - `GET /api/invitations/verify?token=...` - When opening the invite link
   - `POST /api/auth/register` - When registering
   - `POST /api/auth/login` - When logging in
   - `GET /api/posts/feed` - When viewing the feed
   - `POST /api/posts` - When creating a post

---

## Test 7: Invite Another Contact

**Goal:** Test inviting multiple contacts to different groups

1. Go back to HubSpot
2. Open a **different contact**
3. Use the Community Card to invite them to **"VIP Members"**
4. Repeat the acceptance flow with a different email/password
5. **Expected Result:** The new user should only see posts from the VIP Members group

---

## Troubleshooting

### CRM Card Not Showing
- **Solution 1:** Refresh the HubSpot page (Ctrl+F5)
- **Solution 2:** Check if the project uploaded successfully:
  ```powershell
  cd c:\Projects\smartspot-community\hubspot-project
  hs project upload
  ```
- **Solution 3:** Wait 5-10 minutes for HubSpot to activate the card

### CORS Error in CRM Card
- **Check:** Backend is running on port 3000
- **Check:** Backend logs show the request
- **Fix:** Restart the backend server

### Invitation Link Not Working
- **Check:** The token in the URL is complete (no truncation)
- **Check:** The invitation hasn't expired (7 days from creation)
- **Check:** Backend is running

### Can't Login
- **Check:** You're using the correct email (from the invitation)
- **Check:** Password matches what you set during registration
- **Check:** Backend is running and database exists

### Posts Not Showing
- **Check:** You're a member of at least one group
- **Check:** There are posts in your group
- **Check:** Backend `/api/posts/feed` endpoint is working

---

## Success Criteria

✅ CRM Card visible in HubSpot contact records
✅ Can select a group and send invitation
✅ Invitation link works and allows registration
✅ Can login with registered credentials
✅ Can view the community feed
✅ Can create posts that appear in the feed
✅ Posts show correct author, date, and group

---

## Next Steps After Testing

1. **Create More Groups** - Use the API or build an admin panel
2. **Invite Real Contacts** - Start building your community
3. **Add Features:**
   - Comments on posts
   - User profiles
   - Notifications
   - Image uploads
4. **Deploy to Production:**
   - Host backend on Heroku/Railway
   - Update CRM card to use production URL
   - Set up proper email service (SendGrid, etc.)

---

## Quick Reference Commands

### Check Groups
```powershell
Invoke-WebRequest -Uri http://localhost:3000/api/groups -Method GET | Select-Object -ExpandProperty Content
```

### Create a New Group
```powershell
Invoke-WebRequest -Uri http://localhost:3000/api/groups -Method POST -ContentType "application/json" -Body '{"name":"New Group","description":"Description here"}'
```

### Check Database
```powershell
cd c:\Projects\smartspot-community\backend
npx prisma studio
```
This opens a GUI to view/edit the database.

---

**Happy Testing! 🚀**
