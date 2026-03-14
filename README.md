<div align="center">
  <h1>⚡ Nexus — Connect Deeper</h1>
  <p>
    A highly responsive, real-time messaging platform with a stunning dark glassmorphism UI. <br />
    Built for speed, privacy, and beautiful user experiences.
  </p>
</div>

<br />

<div align="center">
  <a href="#tech-stack"><strong>Tech Stack</strong></a> ·
  <a href="#features"><strong>Features</strong></a> ·
  <a href="#quick-start"><strong>Quick Start</strong></a> ·
  <a href="#environment-variables"><strong>Environment Variables</strong></a>
</div>

<br />

---

## 🚀 Tech Stack

- **Frontend**: React 18 ⚛️, Vite ⚡, Tailwind CSS v3 🎨
- **Backend**: Node.js 🟩, Express.js 🚀, Socket.io 📡
- **Database**: MongoDB 🍃, Mongoose 🗃️
- **Authentication**: JWT (JSON Web Tokens) 🔐

---

## ✨ Key Features

- **💬 Real-Time Messaging**: Lightning fast delivery powered by WebSocket (`Socket.io`).
- **🟢 Live Presence**: See who is currently online in real-time.
- **⏱️ Typing Indicators**: Animated bouncy dots so you always know when someone is replying.
- **🛡️ Advanced Privacy settings**: Toggle controls for sharing your *Online Status* and *Last Seen* footprint.
- **🎨 Glassmorphism Dark Theme**: Custom beautiful design with sleek CSS animations, accent glows, and interactive hover states.
- **😊 Native Emoji Picker**: Fully integrated categorical emoji picker for expressive chats.
- **📷 Profile Customization**: Users can seamlessly upload custom avatars and handles.
- **📱 Responsive by Default**: Fluid layouts that adapt beautifully on mobile, tablet, and desktop devices.
- **📥 Unread Badges**: Never miss a message with real-time unread conversation counters.

---

## 🏁 Quick Start

**Prerequisites:** Node.js v18+ and a local MongoDB instance.

### 1. Clone the repository
```bash
git clone https://github.com/yourusername/nexus.git
cd nexus
```

### 2. Install Dependencies
```bash
# Install backend dependencies
cd backend && npm install

# Install frontend dependencies
cd ../frontend && npm install
```

### 3. Setup Environment Variables
Clone the provided `.env.example` templates in both directories and provide the appropriate values.

**Backend (`backend/.env.example` ➡ `backend/.env`):**
```bash
cd backend
cp .env.example .env
```
Ensure you provide your MongoDB connection string and a secret string for JWT.

**Frontend (`frontend/.env.example` ➡ `frontend/.env`):**
```bash
cd ../frontend
cp .env.example .env
```

### 4. Run the Application Local Development
You can run the servers individually or use the provided script.

```bash
# In the root folder:
./start.sh
```

> *Alternatively, start each in separate terminals:*
> `cd backend && npm run dev`
> `cd frontend && npm run dev`

The frontend app will run at `http://localhost:5173` while the backend API runs at `http://localhost:5000`.

---

## 🛠️ Environment Variables Reference

### Backend
| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | The port the backend server runs on | `5000` |
| `MONGODB_URI` | Connection URI for the database | `mongodb://localhost:27017/chatapp` |
| `JWT_SECRET` | Secret key for signing Auth tokens | *Required* |
| `CLIENT_URL` | The URL of the frontend application | `http://localhost:5173` |

### Frontend
| Variable | Description | Default |
|----------|-------------|---------|
| `VITE_API_URL` | Base URL for the Backend REST API | `http://localhost:5000/api` |
| `VITE_SOCKET_URL`| URL for the Socket.io realtime connection | `http://localhost:5000` |

---

## 📂 Project Structure

```text
nexus/
├── backend/
│   ├── middleware/      # Auth & Upload Middlewares
│   ├── models/          # Mongoose Schemas (User, Chat, Message)
│   ├── routes/          # Express API Endpoints
│   ├── uploads/         # Static avatar storage
│   ├── server.js        # Main Entry & Socket.io Handlers
│   └── .env.example     # Backend Env Template
│
├── frontend/
│   ├── src/
│   │   ├── components/  # Reusable React UI Components
│   │   ├── context/     # React Contexts (Auth, Chat, Settings)
│   │   ├── pages/       # Next.js style layout Pages
│   │   ├── utils/       # Shared utility functions
│   │   ├── App.jsx      # Main router and layout orchestrator
│   │   ├── api.js       # Axios Configuration
│   │   └── socket.js    # Socket.io Client initialization
│   ├── index.css        # Global Tailwind and Custom Animations
│   └── .env.example     # Frontend Env Template
│
└── start.sh             # Convenience shell script for local execution
```

---

<p align="center">Made with ❤️ for frictionless communication.</p>
