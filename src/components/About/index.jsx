// About
import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faGithub, faInstagram, faLinkedin, faTwitter,
} from '@fortawesome/free-brands-svg-icons';
import './About.css';

const SOCIAL = [
  { href: 'https://github.com/vdsou', label: 'GitHub', icon: faGithub },
  { href: 'https://www.linkedin.com/in/vdsou/', label: 'LinkedIn', icon: faLinkedin },
  { href: 'https://www.instagram.com/vdsou/', label: 'Instagram', icon: faInstagram },
  { href: 'https://twitter.com/vdsou01', label: 'Twitter', icon: faTwitter },
];

export default function About() {
  return (
    <div className="page about">
      <h1>About</h1>
      <div className="columns">
        <section className="card">
          <img src="/images/robson-logo.svg" alt="" width="56" height="56" />
          <div>
            <h2>
              Robson
              <span className="muted"> the bot</span>
            </h2>
            <p className="muted">
              A Discord bot with audio commands, memes and a soundboard, plus this page to
              manage its commands.
            </p>
          </div>
          <p>
            {'Developed by '}
            <strong>Valdir Souza</strong>
          </p>
          <div className="social">
            {SOCIAL.map(({ href, label, icon }) => (
              <a key={label} href={href} target="_blank" rel="noreferrer" className="btn btn-secondary">
                <FontAwesomeIcon icon={icon} />
                {label}
              </a>
            ))}
          </div>
        </section>
        <section className="card">
          <h3>Credits</h3>
          <p className="muted">
            {'Robot icons made by '}
            <a href="https://www.flaticon.com/br/autores/smashicons" target="_blank" rel="noreferrer">Smashicons</a>
            {' and '}
            <a href="https://www.freepik.com" target="_blank" rel="noreferrer">Freepik</a>
            {' from '}
            <a href="https://www.flaticon.com/br/" target="_blank" rel="noreferrer">flaticon.com</a>
            .
          </p>
          <p className="muted">
            {'Other icons by '}
            <a href="https://fontawesome.com" target="_blank" rel="noreferrer">Font Awesome</a>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
