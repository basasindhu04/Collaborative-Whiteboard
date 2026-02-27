# Real-Time Collaborative Whiteboard

A production-ready, real-time collaborative whiteboard application built with React, Konva.js, Node.js, Express, Socket.io, and PostgreSQL.

## Features

- **Real-Time Collaboration**: Multiple users can draw on the same whiteboard simultaneously
- **Drawing Tools**: Pen tool for freehand drawing and rectangle tool for shapes
- **Cursor Tracking**: See other users' cursors in real-time
- **User Presence**: Live list of users currently in the room
- **Undo/Redo**: Full undo/redo support for your actions
- **Authentication**: Google OAuth integration (with test login)
- **Board Management**: Create, save, and load whiteboards

## Architecture

### Tech Stack

- **Frontend**: React 18, Konva.js (react-konva), Zustand
- **Backend**: Node.js, Express.js, Socket.io
- **Database**: PostgreSQL with Sequelize ORM
- **Authentication**: Passport.js with Google OAuth
- **Containerization**: Docker, Docker Compose

### Project Structure

```
/project-root
├── docker-compose.yml          # Docker orchestration
├── Dockerfile.backend          # Backend Docker image
├── Dockerfile.frontend         # Frontend Docker image
├── .env.example               # Environment variables template
├── submission.json             # Test configuration
├── README.md                   # This file
├── backend/
│   ├── package.json
│   ├── src/
│   │   ├── index.js           # Main server entry
│   │   ├── config/
│   │   │   ├── database.js   # Sequelize configuration
│   │   │   └── passport.js   # OAuth configuration
│   │   ├── models/
│   │   │   ├── User.js       # User model
│   │   │   ├── Board.js      # Board model
│   │   │   └── index.js      # Model exports
│   │   ├── routes/
│   │   │   ├── auth.js        # Authentication routes
│   │   │   └── boards.js     # Board CRUD routes
│   │   └── socket/
│   │       └── index.js      # Socket.io handlers
│   └── seeds/
│       └── seed.sql           # Database seed data
└── frontend/
    ├── package.json
    ├── public/
    │   └── index.html
    └── src/
        ├── index.jsx          # React entry point
        ├── App.jsx            # Main app component
        ├── components/
        │   ├── Canvas.jsx     # Konva canvas component
        │   ├── Toolbar.jsx    # Drawing tools toolbar
        │   ├── UserList.jsx   # User presence list
        │   └── Cursor.jsx     # Remote cursor component
        ├── hooks/             # Custom React hooks (if needed)
        └── styles/
            └── App.css        # Application styles
```

## Prerequisites

- Docker and Docker Compose
- Node.js 18+ (for local development)
- PostgreSQL 13+ (for local development)

## Quick Start

### Using Docker (Recommended)

1. Clone the repository

2. Create a `.env` file based on `.env.example`:
   
```
bash
   cp .env.example .env
   
```

3. Start all services:
   
```
bash
   docker-compose up
   
```

4. The application will be available at:
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:3001
   - Health Check: http://localhost:3001/health

### Local Development

#### Backend

1. Navigate to the backend directory:
   
```
bash
   cd backend
   
```

2. Install dependencies:
   
```
bash
   npm install
   
```

3. Create a `.env` file in the backend directory:
   
```
env
   DATABASE_URL=postgresql://whiteboard_user:whiteboard_password@localhost:5432/whiteboard
   SESSION_SECRET=your_session_secret
   JWT_SECRET=your_jwt_secret
   GOOGLE_CLIENT_ID=your_google_client_id
   GOOGLE_CLIENT_SECRET=your_google_client_secret
   GOOGLE_CALLBACK_URL=http://localhost:3001/auth/google/callback
   
```

4. Start the backend:
   
```
bash
   npm start
   
```

#### Frontend

1. Navigate to the frontend directory:
   
```
bash
   cd frontend
   
```

2. Install dependencies:
   
```
bash
   npm install
   
```

3. Create environment file:
   
```
env
   REACT_APP_API_URL=http://localhost:3001
   REACT_APP_WS_URL=ws://localhost:3001
   
```

4. Start the frontend:
   
```
bash
   npm start
   
```

## API Endpoints

### Health Check

```
GET /health
```

Response:
```
json
{
  "status": "ok",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### Authentication

#### Get Session
```
GET /api/auth/session
```

Requires authentication cookie.

Response:
```
json
{
  "user": {
    "id": "uuid",
    "name": "John Doe",
    "email": "john@example.com",
    "image": "https://..."
  }
}
```

#### Test Login (for development)
```
POST /api/auth/login
```

Body:
```
json
{
  "testUser": true
}
```

### Boards

#### Create Board
```
POST /api/boards
```

Response:
```
json
{
  "boardId": "uuid"
}
```

#### Save Board
```
POST /api/boards/:boardId
```

Body:
```
json
{
  "objects": [...]
}
```

Response:
```
json
{
  "success": true,
  "boardId": "uuid"
}
```

#### Load Board
```
GET /api/boards/:boardId
```

Response:
```
json
{
  "boardId": "uuid",
  "objects": [...],
  "updatedAt": "2024-01-01T00:00:00.000Z"
}
```

## WebSocket Events

### Client → Server

| Event | Payload |
|-------|---------|
| `joinRoom` | `{ boardId: string }` |
| `cursorMove` | `{ x: number, y: number }` |
| `draw` | `{ points: number[], color: string, brushSize: number }` |
| `addObject` | `{ type: string, x: number, y: number, width: number, height: number, fill: string }` |
| `undo` | `{ objectId: string }` |
| `redo` | `{ restoredObject: object }` |
| `clear` | `{ boardId: string }` |

### Server → Client

| Event | Payload |
|-------|---------|
| `roomUsers` | `{ users: [{ id: string, name: string }] }` |
| `cursorUpdate` | `{ userId: string, name: string, x: number, y: number }` |
| `drawUpdate` | `{ points: number[], color: string, brushSize: number, userId: string }` |
| `objectAdded` | `{ type: string, x: number, y: number, width: number, height: number, fill: string, userId: string }` |
| `objectRemoved` | `{ objectId: string, userId: string }` |
| `stateRestored` | `{ objects: [] }` |
| `boardCleared` | `{ userId: string }` |

## Testing Function

For automated testing, the application exposes:

```
javascript
window.getCanvasAsJSON()
```

Returns a JSON-serializable representation of all objects on the canvas.

## Test Data Attributes

The following data-testid attributes are available for testing:

- `data-testid="user-list"` - User presence list container
- `data-testid="remote-cursor"` - Remote cursor element
- `data-testid="tool-pen"` - Pen tool button
- `data-testid="tool-rectangle"` - Rectangle tool button
- `data-testid="undo-button"` - Undo button
- `data-testid="redo-button"` - Redo button

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `POSTGRES_USER` | Database user | `whiteboard_user` |
| `POSTGRES_PASSWORD` | Database password | `whiteboard_password` |
| `POSTGRES_DB` | Database name | `whiteboard` |
| `DATABASE_URL` | Full database URL | `postgresql://...` |
| `PORT` | Backend server port | `3001` |
| `SESSION_SECRET` | Session secret | - |
| `JWT_SECRET` | JWT secret | - |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID | - |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret | - |
| `GOOGLE_CALLBACK_URL` | OAuth callback URL | `http://localhost:3001/auth/google/callback` |
| `REACT_APP_API_URL` | Frontend API URL | `http://localhost:3001` |
| `REACT_APP_WS_URL` | Frontend WebSocket URL | `ws://localhost:3001` |

## License

MIT
