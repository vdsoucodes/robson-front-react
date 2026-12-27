// Footer
import React from 'react';
import { Link } from 'react-router-dom';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <p>
        {'Made by '}
        <a href="https://github.com/vdsou" target="_blank" rel="noreferrer">vdsou</a>
      </p>
      <Link to="/about">Credits</Link>
    </footer>
  );
}
