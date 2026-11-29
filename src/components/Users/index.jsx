// Users: list, create and delete the admins who can manage commands.
/* eslint no-underscore-dangle: 0 */
import React, { useContext, useEffect, useState } from 'react';
import { Context as AuthContext } from '../../context/AuthContext';
import { LayoutContext } from '../../context/LayoutContext';
import ListingMenu from '../ListingMenu';
import Error from '../Error';
import Success from '../Success';
import api from '../../services/api';
import './Users.css';

const emptyUser = { name: '', username: '', password: '' };

export default function Users() {
  const { loginData } = useContext(AuthContext);
  const { setShowRobsonStats } = useContext(LayoutContext);
  const [users, setUsers] = useState([]);
  const [newUser, setNewUser] = useState(emptyUser);
  const [confirmDelete, setConfirmDelete] = useState('');
  const [feedback, setFeedback] = useState({ message: '', err: null });

  const loadUsers = () => api
    .get('/users/get')
    .then(({ data }) => setUsers(data.users || []))
    .catch((err) => setFeedback({ message: '', err }));

  useEffect(() => {
    setShowRobsonStats(false);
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
    <>
      <ListingMenu />
      <section className="users">
        <h1>Users</h1>
        <p className="users-hint">
          Only logged-in users can create new users. Every user can manage the bot commands.
        </p>
        <ul className="users-list">
          {users.map((user) => {
            const isMe = user._id === loginData.userId;
            return (
              <li key={user._id}>
                <span>
                  <strong>{user.username}</strong>
                  {` (${user.name})`}
                  {isMe && ' — you'}
                </span>
                {!isMe && (
                  confirmDelete === user._id ? (
                    <span className="users-confirm">
                      Are you sure?
                      <button type="button" onClick={() => handleDelete(user)}>Yes</button>
                      <button type="button" onClick={() => setConfirmDelete('')}>No</button>
                    </span>
                  ) : (
                    <button type="button" onClick={() => setConfirmDelete(user._id)}>
                      Delete
                    </button>
                  )
                )}
              </li>
            );
          })}
        </ul>

        <h2>Create a new user</h2>
        <form className="users-form" onSubmit={handleCreate}>
          <label htmlFor="new-name">
            Name
            <input id="new-name" type="text" name="name" value={newUser.name} onChange={handleInputs} required />
          </label>
          <label htmlFor="new-username">
            Username
            <input
              id="new-username"
              type="text"
              name="username"
              value={newUser.username}
              onChange={handleInputs}
              autoCorrect="off"
              autoCapitalize="off"
              required
            />
          </label>
          <label htmlFor="new-password">
            Password
            <input
              id="new-password"
              type="password"
              name="password"
              value={newUser.password}
              onChange={handleInputs}
              autoComplete="new-password"
              required
            />
          </label>
          <button type="submit">Create</button>
        </form>
      </section>
      <Error err={feedback.err} />
      {feedback.message && <Success msg={feedback.message} />}
    </>
  );
}
