// Not found
import React from 'react';
import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="center-page">
      <div className="card center-card">
        <p className="big-code">404</p>
        <h2>Page not found</h2>
        <p className="muted">This page doesn&apos;t exist, or it moved.</p>
        <Link to="/" className="btn btn-primary">Go home</Link>
      </div>
    </div>
  );
}
