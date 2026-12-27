// Expired
import React from 'react';
import { Link } from 'react-router-dom';

export default function Expired() {
  return (
    <div className="center-page">
      <div className="card center-card">
        <p className="big-code">:(</p>
        <h2>Session expired</h2>
        <p className="muted">For safety you were logged out. Log in again to keep going.</p>
        <Link to="/login" className="btn btn-primary">Log in again</Link>
      </div>
    </div>
  );
}
