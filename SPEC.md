# Real-Time Collaborative Whiteboard - Specification

## Project Overview
- **Project Name**: Collaborative Whiteboard
- **Type**: Full-stack real-time web application
- **Core Functionality**: A real-time collaborative whiteboard where multiple users can draw, create shapes, and see each other's cursors live
- **Target Users**: Teams needing visual collaboration tools

## Architecture

### Tech Stack
- **Frontend**: React 18 with Konva.js for canvas manipulation
- **Backend**: Node.js with Express.js and Socket.io
- **Database**: PostgreSQL with Sequelize ORM
- **Authentication**: Passport.js with Google OAuth
- **Containerization**: Docker and Docker Compose

### Directory Structure
```
/project-root
├── docker-compose.yml
├── Dockerfile.frontend
├── Dockerfile.backend
├── .env.example
├── submission.json
├── README.md
├── backend/
│   ├── package.json
│   ├── src/
│   │   ├── index.js
│   │   ├── config/
│   │   │   ├── database.js
│   │   │   └── passport.js
│   │   ├── models/
│   │   │   ├── User.js
│   │   │   └── Board.js
│   │   ├── routes/
│   │   │   ├── auth.js
│   │   │   └── boards.js
│   │   └── socket/
│   │       └── index.js
│   ├── seeds/
│   │   └── seed.js
│   └── Dockerfile
└── frontend/
    ├── package.json
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── index.jsx
    │   ├── App.jsx
    │   ├── components/
    │   │   ├── Canvas.jsx
    │   │   ├── Toolbar.jsx
    │   │   ├── UserList.jsx
    │   │   └── Cursor.jsx
    │   ├── hooks/
    │   │   ├── useSocket.js
    │   │   └── useHistory.js
    │   └── styles/
    │       └── App.css
    └── Dockerfile
```

## UI/UX Specification

### Layout Structure
- **Header**: Logo, user info, logout button
- **Sidebar**: User list (right side, 200px width)
- **Main Canvas**: Full remaining width/height
- **Toolbar**: Fixed bottom toolbar with tools

### Responsive Breakpoints
- Desktop: >= 1024px (full layout)
- Tablet: 768px - 1023px (collapsible sidebar)
- Mobile: < 768px (floating toolbar)

### Visual Design

#### Color Palette
- **Primary**: #1a1a2e (dark navy)
- **Secondary**: #16213e (deep blue)
- **Accent**: #e94560 (coral red)
- **Background**: #0f0f23 (near black)
- **Surface**: #1f1f3d (dark purple-gray)
- **Text Primary**: #ffffff
- **Text Secondary**: #a0a0b0
- **Success**: #4ade80
- **Border**: #2a2a4a

#### Drawing Colors Available
- #ffffff (white)
- #e94560 (coral)
- #4ade80 (green)
- #fbbf24 (amber)
- #3b82f6 (blue)
- #a855f7 (purple)

#### Typography
- **Font Family**: 'Inter', 'Segoe UI', sans-serif
- **Headings**: 600 weight, 1.2 line-height
- **Body**: 400 weight, 1.5 line-height
- **Font Sizes**: 
  - H1: 28px
  - H2: 22px
  - Body: 14px
  - Small: 12px

#### Spacing System
- Base unit: 4px
- Spacing scale: 4, 8, 12, 16, 24, 32, 48px

### Components

#### Toolbar
- Pen tool button (data-testid="tool-pen")
- Rectangle tool button (data-testid="tool-rectangle")
- Color picker (6 preset colors)
- Brush size slider (1-20px)
- Undo button (data-testid="undo-button")
- Redo button (data-testid="redo-button")
- Clear board button

#### Canvas
- Full viewport canvas with Konva.js
- Real-time cursor rendering
- Remote cursor indicators with user names

#### User List
- Container (data-testid="user-list")
- User avatar with name
- Online indicator

#### Cursors
- Remote cursor (data-testid="remote-cursor")
- User name label
- Unique color per user

### Animations
- Button hover: 150ms ease transform scale(1.05)
- Tool selection: 200ms ease background-color
- Cursor movement: 50ms linear position update
- Page transitions: 300ms fade

## Functionality Specification

### Core Features

#### 1. Authentication (OAuth)
- Google OAuth 2.0 login
- Session management with express-session
- Protected routes requiring authentication

#### 2. Board Management
- Create new board (POST /api/boards)
- Save board state (POST /api/boards/:boardId)
- Load board state (GET /api/boards/:boardId)

#### 3. Real-Time Collaboration (WebSocket)
- Connection handling with Socket.io
- Room management per board
- User presence tracking

#### 4. Drawing Tools
- Freehand pen drawing
- Rectangle shape creation
- Color selection
- Brush size adjustment

#### 5. Cursor Tracking
- Real-time cursor position broadcast
- Remote cursor display with user identification

#### 6. Undo/Redo
- Action history stack
- Per-user undo/redo
- State synchronization

### WebSocket Events

#### Client to Server
- `joinRoom`: { boardId, user }
- `cursorMove`: { x, y }
- `draw`: { points, color, brushSize }
- `addObject`: { type, x, y, width, height, fill }
- `undo`: { actionId }
- `redo`: { actionId }
- `clear`: { boardId }

#### Server to Client
- `roomUsers`: { users }
- `cursorUpdate`: { userId, x, y, name }
- `drawUpdate`: { points, color, brushSize, userId }
- `objectAdded`: { type, x, y, width, height, fill, userId }
- `objectRemoved`: { objectId, userId }
- `stateRestored`: { objects }

### API Endpoints

#### Health Check
- GET /health → { status: "ok", timestamp }

#### Authentication
- GET /auth/google - OAuth redirect
- GET /auth/google/callback - OAuth callback
- GET /api/auth/session → { user }
- POST /api/auth/logout

#### Boards
- POST /api/boards → { boardId }
- POST /api/boards/:boardId → { success, boardId }
- GET /api/boards/:boardId → { boardId, objects, updatedAt }

## Acceptance Criteria

### Docker Setup
- [ ] docker-compose.yml at root
- [ ] Dockerfile.backend in /backend
- [ ] Dockerfile.frontend in /frontend
- [ ] PostgreSQL service with health check
- [ ] Backend waits for db health
- [ ] All services start with single command

### Environment Variables
- [ ] .env.example with all required variables
- [ ] DATABASE_URL, POSTGRES credentials
- [ ] OAuth credentials placeholders
- [ ] JWT_SECRET, SESSION_SECRET

### Backend API
- [ ] GET /health returns 200 with status/timestamp
- [ ] GET /api/auth/session returns user data
- [ ] POST /api/boards creates new board
- [ ] POST /api/boards/:boardId saves state
- [ ] GET /api/boards/:boardId loads state

### WebSocket
- [ ] Connection to Socket.io server
- [ ] joinRoom event on board page load
- [ ] roomUsers event with user list
- [ ] cursorMove broadcasts to room
- [ ] draw broadcasts to room
- [ ] addObject broadcasts to room

### Frontend Features
- [ ] Canvas renders with Konva.js
- [ ] Pen tool draws freehand
- [ ] Rectangle tool creates rectangles
- [ ] Color picker changes stroke/fill
- [ ] Brush size slider works
- [ ] Undo reverts last action
- [ ] Redo restores undone action
- [ ] Remote cursors display
- [ ] User list shows room members

### Test Attributes
- data-testid="user-list"
- data-testid="remote-cursor"
- data-testid="tool-pen"
- data-testid="tool-rectangle"
- data-testid="undo-button"
- data-testid="redo-button"
- window.getCanvasAsJSON()
