# Backend Setup & Run Instructions

## Quick Start (Automated)

### Option 1: PowerShell Script (Recommended for Windows)
```powershell
# Run this command in PowerShell as Administrator:
cd C:\Users\melki\gonab-backend
powershell -ExecutionPolicy Bypass -File setup-backend.ps1
```

### Option 2: Batch Script
```cmd
# Run this in Command Prompt:
cd C:\Users\melki\gonab-backend
setup-backend.bat
```

---

## Manual Setup (Step by Step)

If the automated scripts don't work, follow these steps:

### Step 1: Navigate to Backend Directory
```cmd
cd C:\Users\melki\gonab-backend
```

### Step 2: Install Dependencies
```cmd
npm install --legacy-peer-deps
```

Or if that fails:
```cmd
npm install --force
```

### Step 3: Start PostgreSQL Database
Make sure Docker Desktop is running, then:
```cmd
docker-compose up -d
```

Check if PostgreSQL is running:
```cmd
docker-compose ps
```

### Step 4: (Optional) Build the Project
```cmd
npm run build
```

### Step 5: Start the Development Server
```cmd
npm run start:dev
```

The backend will start on **http://localhost:3000**

---

## Environment Setup

The `.env` file has been created with the following configuration:

- **Database**: PostgreSQL on localhost:5432
- **Database Name**: gonab_db
- **Database User**: postgres
- **Database Password**: postgres
- **API Port**: 3000
- **JWT Secret**: gonab_secret_jwt_key_2024_production_strong_key
- **Node Environment**: development

### To change these values:
1. Edit `.env` file in the backend root directory
2. Restart the backend server

---

## Troubleshooting

### npm install fails with dependency conflicts
```cmd
npm install --legacy-peer-deps
# OR
npm install --force
```

### PostgreSQL won't start with Docker
- Make sure Docker Desktop is installed and running
- Check if port 5432 is already in use: `netstat -ano | findstr :5432`
- Try removing old containers: `docker-compose down -v`

### Backend server won't start
- Check if port 3000 is in use: `netstat -ano | findstr :3000`
- Check the terminal for error messages
- Verify PostgreSQL is running: `docker-compose ps`

### Database connection errors
- Ensure PostgreSQL container is running: `docker-compose ps`
- Check database credentials in `.env` file
- Try restarting: `docker-compose restart`

---

## Testing the Backend

Once the server is running, test it:

### Health Check
```bash
curl http://localhost:3000/api/health
```

### Create Test User Account
```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "fullName": "Test User",
    "phoneNumber": "+6281234567890"
  }'
```

### Check API Documentation
Open in browser: **http://localhost:3000/api**

---

## Useful Commands

| Command | Purpose |
|---------|---------|
| `npm run start:dev` | Start dev server with auto-reload |
| `npm run start:prod` | Start production server |
| `npm run build` | Build TypeScript to JavaScript |
| `npm run lint` | Check code quality |
| `npm test` | Run unit tests |
| `npm run test:e2e` | Run end-to-end tests |
| `docker-compose up -d` | Start PostgreSQL in background |
| `docker-compose down` | Stop PostgreSQL |
| `docker-compose logs` | View database logs |
| `docker-compose ps` | Check container status |

---

## Database Migrations

If needed, run database migrations:

```cmd
npm run migration:run
```

Generate new migrations (if you modify entities):
```cmd
npm run migration:generate -- -n "MigrationName"
```

---

## Next Steps

1. **Frontend Integration**: Connect frontend (http://localhost:5173) to backend (http://localhost:3000)
   - Update `VITE_API_URL=http://localhost:3000` in frontend .env

2. **API Testing**: Use Postman or curl to test endpoints

3. **Database Inspection**: Use DBeaver or pgAdmin to view PostgreSQL data

4. **Authentication**: Verify JWT tokens are being issued correctly

5. **Payment Testing**: Test Midtrans integration with sandbox credentials

---

## Support

If issues persist:
1. Check terminal output for error messages
2. Verify Docker is running: `docker --version`
3. Verify Node.js: `node --version` (should be 16+)
4. Verify npm: `npm --version` (should be 8+)
5. Check network connectivity
6. Try clearing npm cache: `npm cache clean --force`

