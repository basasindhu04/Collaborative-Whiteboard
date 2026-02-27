import React, { useState, useEffect, useCallback } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useParams } from 'react-router-dom';
import Canvas from './components/Canvas';
import Toolbar from './components/Toolbar';
import UserList from './components/UserList';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001';
const WS_URL = process.env.REACT_APP_WS_URL || 'ws://localhost:3001';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for existing session
    fetch(`${API_URL}/api/auth/session`, {
      credentials: 'include'
    })
      .then(res => res.json())
      .then(data => {
        if (data.user) {
          setUser(data.user);
        }
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });
  }, []);

  const handleLogin = async () => {
    // For testing, use the test login endpoint
    try {
      const res = await fetch(`${API_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ testUser: true })
      });
      const data = await res.json();
      if (data.user) {
        setUser(data.user);
      }
    } catch (err) {
      console.error('Login failed:', err);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch(`${API_URL}/api/auth/logout`, {
        method: 'POST',
        credentials: 'include'
      });
      setUser(null);
    } catch (err) {
      console.error('Logout failed:', err);
    }
  };

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner"></div>
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <Router>
      <div className="app">
        <Routes>
          <Route
            path="/"
            element={
              user ? (
                <Dashboard user={user} onLogout={handleLogout} />
              ) : (
                <LoginPage onLogin={handleLogin} />
              )
            }
          />
          <Route
            path="/board/:boardId"
            element={
              user ? (
                <BoardPage user={user} onLogout={handleLogout} />
              ) : (
                <LoginPage onLogin={handleLogin} />
              )
            }
          />
          <Route
            path="/auth/callback"
            element={
              user ? (
                <Navigate to="/" replace />
              ) : (
                <div className="loading-screen">
                  <p>Completing authentication...</p>
                </div>
              )
            }
          />
        </Routes>
      </div>
    </Router>
  );
}

function LoginPage({ onLogin }) {
  return (
    <div className="login-page">
      <div className="login-container">
        <h1>Collaborative Whiteboard</h1>
        <p>Real-time collaboration for teams</p>
        <button className="login-button" onClick={onLogin}>
          Sign in to Continue
        </button>
      </div>
    </div>
  );
}

function Dashboard({ user, onLogout }) {
  const [boards, setBoards] = useState([]);
  const [newBoardName, setNewBoardName] = useState('');

  useEffect(() => {
    // Load user's boards
    fetch(`${API_URL}/api/boards`, {
      credentials: 'include'
    })
      .then(res => res.json())
      .then(data => setBoards(data))
      .catch(() => setBoards([]));
  }, []);

  const createBoard = async () => {
    try {
      const res = await fetch(`${API_URL}/api/boards`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ name: newBoardName || 'Untitled Board' })
      });
      const data = await res.json();
      if (data.boardId) {
        window.location.href = `/board/${data.boardId}`;
      }
    } catch (err) {
      console.error('Failed to create board:', err);
    }
  };

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>My Whiteboards</h1>
        <div className="user-info">
          <span>{user.name}</span>
          <button onClick={onLogout}>Logout</button>
        </div>
      </header>

      <div className="create-board">
        <input
          type="text"
          placeholder="Board name..."
          value={newBoardName}
          onChange={(e) => setNewBoardName(e.target.value)}
        />
        <button onClick={createBoard}>Create New Board</button>
      </div>

      <div className="boards-grid">
        {boards.length === 0 ? (
          <p className="no-boards">No boards yet. Create one to get started!</p>
        ) : (
          boards.map(board => (
            <div
              key={board.id}
              className="board-card"
              onClick={() => window.location.href = `/board/${board.id}`}
            >
              <h3>{board.name || 'Untitled Board'}</h3>
              <p>{new Date(board.updatedAt).toLocaleDateString()}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function BoardPage({ user, onLogout }) {
  const { boardId } = useParams();
  const [users, setUsers] = useState([]);
  const [cursors, setCursors] = useState({});
  const [currentTool, setCurrentTool] = useState('pen');
  const [currentColor, setCurrentColor] = useState('#ffffff');
  const [brushSize, setBrushSize] = useState(3);
  const [socket, setSocket] = useState(null);
  const [history, setHistory] = useState({ past: [], future: [] });
  const [objects, setObjects] = useState([]);

  // Expose canvas state for testing
  useEffect(() => {
    window.getCanvasAsJSON = () => {
      return objects;
    };

    return () => {
      delete window.getCanvasAsJSON;
    };
  }, [objects]);

  useEffect(() => {
    // Connect to WebSocket
    const newSocket = io(WS_URL, {
      auth: { user },
      transports: ['websocket', 'polling']
    });

    newSocket.on('connect', () => {
      console.log('Connected to WebSocket');
      newSocket.emit('joinRoom', { boardId });
    });

    newSocket.on('roomUsers', ({ users }) => {
      setUsers(users);
    });

    newSocket.on('cursorUpdate', ({ userId, name, x, y }) => {
      setCursors(prev => ({
        ...prev,
        [userId]: { name, x, y }
      }));
    });

    newSocket.on('drawUpdate', (data) => {
      setObjects(prev => [...prev, {
        ...data,
        id: data.id || `line_${Date.now()}`
      }]);
    });

    newSocket.on('objectAdded', (data) => {
      setObjects(prev => [...prev, data]);
    });

    newSocket.on('objectRemoved', ({ objectId }) => {
      setObjects(prev => prev.filter(obj => obj.id !== objectId));
    });

    newSocket.on('stateRestored', ({ objects }) => {
      setObjects(objects || []);
    });

    newSocket.on('boardCleared', ({ userId }) => {
      setObjects(prev => prev.filter(obj => obj.userId !== userId));
    });

    setSocket(newSocket);

    return () => {
      newSocket.disconnect();
    };
  }, [boardId, user]);

  const handleUndo = useCallback(() => {
    if (history.past.length > 0) {
      const previous = history.past[history.past.length - 1];
      const newPast = history.past.slice(0, history.past.length - 1);

      // Find and remove the last object created by this user
      const userObjects = objects.filter(obj => obj.userId === user.id);
      if (userObjects.length > 0) {
        const lastObject = userObjects[userObjects.length - 1];

        socket?.emit('undo', { boardId, objectId: lastObject.id });

        setHistory({
          past: newPast,
          future: [lastObject, ...history.future]
        });

        setObjects(prev => prev.filter(obj => obj.id !== lastObject.id));
      }
    }
  }, [history, objects, socket, boardId, user.id]);

  const handleRedo = useCallback(() => {
    if (history.future.length > 0) {
      const next = history.future[0];
      const newFuture = history.future.slice(1);

      socket?.emit('redo', { boardId, restoredObject: next });

      setHistory({
        past: [...history.past, next],
        future: newFuture
      });

      setObjects(prev => [...prev, next]);
    }
  }, [history, objects, socket, boardId]);

  // Keyboard shortcuts for undo/redo
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'z') {
        e.preventDefault();
        if (e.shiftKey) {
          handleRedo();
        } else {
          handleUndo();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleUndo, handleRedo]);

  const handleDraw = useCallback((data) => {
    const newObject = {
      ...data,
      id: `line_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      userId: user.id
    };

    setObjects(prev => [...prev, newObject]);
    setHistory(prev => ({
      past: [...prev.past, newObject],
      future: []
    }));

    socket?.emit('draw', { ...data, id: newObject.id });
  }, [socket, user.id]);

  const handleAddObject = useCallback((data) => {
    const newObject = {
      ...data,
      userId: user.id
    };

    setObjects(prev => [...prev, newObject]);
    setHistory(prev => ({
      past: [...prev.past, newObject],
      future: []
    }));

    socket?.emit('addObject', data);
  }, [socket, user.id]);

  const handleCursorMove = useCallback((x, y) => {
    socket?.emit('cursorMove', { x, y });
  }, [socket]);

  const handleClear = useCallback(() => {
    socket?.emit('clear', { boardId });
    setObjects(prev => prev.filter(obj => obj.userId !== user.id));
    setHistory({ past: [], future: [] });
  }, [socket, boardId, user.id]);

  return (
    <div className="board-page">
      <header className="board-header">
        <div className="header-left">
          <a href="/" className="back-button">← Back</a>
          <h2>Whiteboard</h2>
        </div>
        <div className="header-right">
          <span className="user-name">{user.name}</span>
          <button onClick={onLogout}>Logout</button>
        </div>
      </header>

      <div className="board-container">
        <Canvas
          objects={objects}
          currentUserId={user.id}
          currentTool={currentTool}
          currentColor={currentColor}
          brushSize={brushSize}
          onDraw={handleDraw}
          onAddObject={handleAddObject}
          onCursorMove={handleCursorMove}
        />

        {/* Remote Cursors (Rendered as DOM elements for requirement-compliant testing) */}
        {Object.entries(cursors).map(([userId, cursor]) => (
          userId !== user.id && (
            <Cursor
              key={userId}
              x={cursor.x}
              y={cursor.y}
              name={cursor.name}
            />
          )
        ))}

        <UserList users={users} currentUserId={user.id} />
      </div>

      <Toolbar
        currentTool={currentTool}
        setCurrentTool={setCurrentTool}
        currentColor={currentColor}
        setCurrentColor={setCurrentColor}
        brushSize={brushSize}
        setBrushSize={setBrushSize}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onClear={handleClear}
        canUndo={history.past.length > 0}
        canRedo={history.future.length > 0}
      />
    </div>
  );
}

export default App;
