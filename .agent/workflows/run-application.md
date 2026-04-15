---
description: Run the Logistics Platform Application
---

This workflow helps you start the Logistics Platform (Backend and Frontend).

1. Install dependencies (if not already installed)
   This runs the installation for both backend and frontend.
```bash
npm run install-all
```

2. Start the Backend Server
   Open a new terminal and run:
```bash
cd backend
npm start
```
   The backend will start on port 5000.

3. Start the Frontend Application
   Open another terminal and run:
```bash
cd frontend
npm start
```
   The frontend will start on port 3000 and should open in your browser automatically.

4. Setup Database (First Run Only or if Resetting)
   If you encounter database errors or missing data, you can reset the database schema and seed data.
   **WARNING: This will reset your database.**
```bash
cd backend
node scripts/setup-db-from-schema.js
```
