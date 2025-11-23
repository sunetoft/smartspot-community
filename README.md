# SmartSpot Community

This project contains the source code for the SmartSpot Community HubSpot App.

## Project Structure

- **`backend/`**: Node.js + Express + Prisma API. Handles logic, database, and auth.
- **`frontend/`**: React + Vite Web App. The community interface for users.
- **`hubspot-project/`**: HubSpot UI Extensions (CRM Card, Settings Page).

## Setup & Running

### 1. Backend

```bash
cd backend
npm install
npx prisma migrate dev --name init
npm start
```

The backend runs on `http://localhost:3000`.

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend runs on `http://localhost:5173`.

### 3. HubSpot Extensions

To deploy the extensions, you need the HubSpot CLI installed and authenticated.

**First-time setup:**

1. Copy the example config file:
```bash
cd hubspot-project
cp hubspot.config.yml.example hubspot.config.yml
```

2. Authenticate with HubSpot:
```bash
hs auth personalaccesskey
```

3. Upload the project:
```bash
hs project upload
```

**Note:** The `hubspot.config.yml` file contains sensitive credentials and is excluded from version control.

## Features

- **HubSpot CRM Card**: Invite contacts to groups directly from their profile.
- **HubSpot Settings**: Manage community groups.
- **Community Feed**: Users can login, view posts, and interact.
- **Timeline Events**: Syncs community activity back to HubSpot (Stubbed).

## Environment Variables

Check `backend/.env` to configure your Database URL and HubSpot Credentials.
