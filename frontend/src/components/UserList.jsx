import React from 'react';

const UserList = ({ users, currentUserId }) => {
  return (
    <div className="user-list" data-testid="user-list">
      <h3>Users in Room</h3>
      <ul>
        {users.map(user => (
          <li 
            key={user.id || user.socketId} 
            className={`user-item ${user.id === currentUserId ? 'current-user' : ''}`}
          >
            <div className="user-avatar">
              {user.name ? user.name.charAt(0).toUpperCase() : '?'}
            </div>
            <span className="user-name">
              {user.name}
              {user.id === currentUserId && ' (you)'}
            </span>
            <span className="online-indicator" />
          </li>
        ))}
      </ul>
    </div>
  );
};

export default UserList;
