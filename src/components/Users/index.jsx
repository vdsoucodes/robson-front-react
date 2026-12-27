// Users: list, create and delete the people who can manage commands, and set their role.
// Admins only (the API refuses guests too).
/* eslint no-underscore-dangle: 0 */
import React, { useContext, useEffect, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus, faTrash } from '@fortawesome/free-solid-svg-icons';
import { Context as AuthContext } from '../../context/AuthContext';
import Error from '../Error';
import Success from '../Success';
import api from '../../services/api';
import './Users.css';

const emptyUser = {
  name: '', username: '', password: '', role: 'guest',
};
const ROLE_INFO = {
  admin: 'Admin: everything, including users and deleting.',
  guest: 'Guest: creates and edits commands; no deleting, no users.',
};
const MIN_PASSWORD_LENGTH = 8; // same rule as the API

export default function Users() {
  const { loginData } = useContext(AuthContext);
  const [users, setUsers] = useState(null);
  const [newUser, setNewUser] = useState(emptyUser);
  const [confirmDelete, setConfirmDelete] = useState('');
  const [feedback, setFeedback] = useState({ message: '', err: null });

  const loadUsers = () => api
    .get('/users/get')
    .then(({ data }) => setUsers(data.users || []))
    .catch((err) => {
      setUsers([]);
      setFeedback({ message: '', err });
    });

  useEffect(() => {
    loadUsers();
  }, []);

  const handleInputs = (event) => {
    const { name, value } = event.target;
    setNewUser({ ...newUser, [name]: value });
  };

  const handleCreate = (event) => {
    event.preventDefault();
    api
      .post('/users/signup', newUser)
      .then(({ data }) => {
        setFeedback({ message: `User ${data.saveUser.username} created!`, err: null });
        setNewUser(emptyUser);
        loadUsers();
      })
      .catch((err) => setFeedback({ message: '', err }));
  };

  const handleRole = (user, role) => {
    api
      .patch(`/users/${user._id}/role`, { role })
      .then(() => {
        setFeedback({ message: `${user.username} is now ${role === 'admin' ? 'an admin' : 'a guest'}.`, err: null });
        loadUsers();
      })
      .catch((err) => setFeedback({ message: '', err }));
  };

  const handleDelete = (user) => {
    api
      .delete(`/users/delete/${user._id}`)
      .then(() => {
        setFeedback({ message: `User ${user.username} deleted.`, err: null });
        setConfirmDelete('');
        loadUsers();
      })
      .catch((err) => setFeedback({ message: '', err }));
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Users</h1>
          <p className="muted">Admins manage everything. Guests can create and edit commands, but not delete them or see this page.</p>
        </div>
      </div>
      <Error err={feedback.err} />
      {feedback.message && <Success msg={feedback.message} />}
      <div className="columns">
        <section className="card">
          <div className="card-header">
            <h3>All users</h3>
            {users && <span className="badge">{users.length}</span>}
          </div>
          {!users && <p className="muted">Loading users…</p>}
          <ul className="user-list">
            {(users || []).map((user) => {
              const isMe = user._id === loginData.userId;
              const confirming = confirmDelete === user._id;
              return (
                <li key={user._id} className={`user-row ${confirming ? 'confirming' : ''}`}>
                  <span className="avatar" aria-hidden="true">
                    {(user.name || user.username || '?').charAt(0).toUpperCase()}
                  </span>
                  <span className="user-who">
                    <span className="user-name">
                      {user.name || user.username}
                      {isMe && <span className="badge">you</span>}
                    </span>
                    <span className="mono muted small">{`@${user.username}`}</span>
                  </span>
                  {isMe ? (
                    <span className="badge badge-audio" title="You can't change your own role">Admin</span>
                  ) : (
                    <select
                      className="input role-select"
                      aria-label={`Role of ${user.username}`}
                      value={user.role}
                      onChange={(event) => handleRole(user, event.target.value)}
                      disabled={confirming}
                    >
                      <option value="admin">Admin</option>
                      <option value="guest">Guest</option>
                    </select>
                  )}
                  {!isMe && (confirming ? (
                    <span className="user-confirm">
                      <span className="small">Delete this user?</span>
                      <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(user)}>Yes, delete</button>
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => setConfirmDelete('')}>No</button>
                    </span>
                  ) : (
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => setConfirmDelete(user._id)}>
                      <FontAwesomeIcon icon={faTrash} />
                      Delete
                    </button>
                  ))}
                </li>
              );
            })}
          </ul>
        </section>

        <form className="card" onSubmit={handleCreate}>
          <h3>Create a new user</h3>
          <label className="field" htmlFor="new-name">
            Name
            <input id="new-name" className="input" type="text" name="name" value={newUser.name} onChange={handleInputs} required />
          </label>
          <label className="field" htmlFor="new-username">
            Username
            <input
              id="new-username"
              className="input"
              type="text"
              name="username"
              value={newUser.username}
              onChange={handleInputs}
              autoCorrect="off"
              autoCapitalize="off"
              required
            />
          </label>
          <label className="field" htmlFor="new-password">
            Password
            <input
              id="new-password"
              className="input"
              type="password"
              name="password"
              value={newUser.password}
              onChange={handleInputs}
              autoComplete="new-password"
              minLength={MIN_PASSWORD_LENGTH}
              required
            />
            <small>{`At least ${MIN_PASSWORD_LENGTH} characters.`}</small>
          </label>
          <label className="field" htmlFor="new-role">
            Role
            <select id="new-role" className="input" name="role" value={newUser.role} onChange={handleInputs}>
              <option value="guest">Guest</option>
              <option value="admin">Admin</option>
            </select>
            <small>{ROLE_INFO[newUser.role]}</small>
          </label>
          <button type="submit" className="btn btn-primary btn-block">
            <FontAwesomeIcon icon={faPlus} />
            Create user
          </button>
        </form>
      </div>
    </div>
  );
}
