// Login: the bot's public page, with its stats and the login form.
import React, { useContext, useEffect, useState } from 'react';
import { Context } from '../../context/AuthContext';
import Error from '../Error';
import Stats from '../Stats';
import './LoginForm.css';

export default function LoginForm() {
  const {
    handleLogin,
    loginData: { loginSuccess, err },
  } = useContext(Context);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const handleSubmit = (event) => {
    event.preventDefault();
    handleLogin({
      username,
      password,
    });
  };
  useEffect(() => {
    if (!loginSuccess) {
      setPassword('');
    }
  }, [loginSuccess]);
  return (
    <div className="page login-page">
      <div className="login-grid">
        <div className="login-hero">
          <img src="/images/robson-logo.svg" alt="" width="72" height="72" />
          <h1 className="display">
            Hello, world!
            <br />
            I am
            {' '}
            <span className="accent">Robson</span>
            {' '}
            the bot.
          </h1>
          <p className="muted lead">
            A Discord bot full of audio commands, memes and a soundboard. Its team manages
            the commands here.
          </p>
        </div>
        <form className="card login-card" onSubmit={handleSubmit}>
          <div>
            <h2>Log in</h2>
            <p className="muted small">For admins and guests with an account.</p>
          </div>
          <label className="field" htmlFor="login-username">
            Username
            <input
              id="login-username"
              className="input"
              type="text"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              autoComplete="username"
              autoCorrect="off"
              autoCapitalize="off"
              required
            />
          </label>
          <label className="field" htmlFor="login-password">
            Password
            <input
              id="login-password"
              className="input"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              required
            />
          </label>
          {!loginSuccess && <Error err={err} />}
          <button type="submit" className="btn btn-primary btn-block">Log in</button>
        </form>
      </div>
      <Stats />
    </div>
  );
}
