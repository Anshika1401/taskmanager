# TaskFlow – Team Task Manager

Full-stack app: **Angular 16 frontend + Node/Express/MongoDB backend**

---

## 🗂 Project Structure

```
taskmanager/
├── backend/          ← Express API (port 5000)
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   └── server.js
├── frontend/         ← Angular 16 app (port 4200)
│   └── src/
│       └── app/
└── railway.toml
```

---

## ⚙️ Environment Variables (backend/.env)

```
PORT=5000
MONGODB_USER=aditya
MONGODB_PASSWORD=aditya123
MONGODB_DBNAME=tasksdb
MONGODB_HOST=cluster0.xxxxx.mongodb.net
JWT_SECRET=mysecretkey
CORS_ORIGIN=http://localhost:4200
```

> ⚠️ Replace `MONGODB_HOST` with your real Atlas cluster host!

---

## 🚀 Local Development

### Backend
```bash
cd backend
npm install
# edit .env with your real MongoDB host
npm start        # runs on http://localhost:5000
```

### Frontend
```bash
cd frontend
npm install
npm start        # runs on http://localhost:4200
```

---

## 🌐 Railway Deployment

### Option A – Backend only (API)
1. Push project to GitHub
2. Create new Railway project → "Deploy from GitHub repo"
3. Set root directory to `backend` (or use provided `railway.toml`)
4. Add all env variables from the `.env` file in Railway dashboard
5. Set `CORS_ORIGIN` to your frontend URL (e.g. `https://yourapp.vercel.app`)

### Option B – Full-stack on Railway
1. Keep `railway.toml` at root
2. The backend serves the Angular build as static files if placed in `backend/public`
3. Build frontend: `cd frontend && npm run build`, copy `dist/taskmanager` to `backend/public`
4. Add static file serving in `server.js` (see below)

#### Static Serving snippet (add to backend/server.js before routes):
```js
const path = require('path');
app.use(express.static(path.join(__dirname, 'public')));
// after all API routes:
app.get('*', (_, res) => res.sendFile(path.join(__dirname, 'public/index.html')));
```

---

## 🔐 API Endpoints

| Method | Endpoint | Auth | Role |
|--------|----------|------|------|
| POST | /api/auth/signup | ❌ | - |
| POST | /api/auth/login | ❌ | - |
| GET | /api/projects | ✅ | any |
| POST | /api/projects | ✅ | admin |
| PUT | /api/projects/:id | ✅ | admin |
| DELETE | /api/projects/:id | ✅ | admin |
| GET | /api/tasks | ✅ | any |
| POST | /api/tasks | ✅ | any |
| PUT | /api/tasks/:id | ✅ | any* |
| DELETE | /api/tasks/:id | ✅ | admin |
| GET | /api/users | ✅ | any |
| PUT | /api/users/:id/role | ✅ | admin |

*Members can only update `status` field

---

## 🎯 Features
- JWT Authentication (signup/login)
- Role-based access: **Admin** (full CRUD) / **Member** (view + status update)
- Projects: create, edit, delete, add members
- Tasks: assign to users, set priority/due date/status
- Dashboard: stats, overdue detection, status bars
- User management: role assignment
