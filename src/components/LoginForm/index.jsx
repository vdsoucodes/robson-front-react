// Login Form
import React, { useContext, useEffect, useState } from 'react';
import { Context } from '../../context/AuthContext';
import Error from '../Error';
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
    <>
      <section className="loginForm">
        <h1 className="heading">If you are an admin please log in</h1>
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="USERNAME"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            autoCorrect="off"
            autoCapitalize="off"
            required
          />
          <input
            type="password"
            placeholder="PASSWORD"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
          <button type="submit">ENTER</button>
        </form>
      </section>
      {!loginSuccess && <Error err={err} />}
    </>
  );
}
