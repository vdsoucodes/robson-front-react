// Home: overview for logged-in admins.
/* eslint no-underscore-dangle: 0 */
import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus, faUsers } from '@fortawesome/free-solid-svg-icons';
import { Context as AuthContext } from '../../context/AuthContext';
import { Context as CommandsContext } from '../../context/CommandsContext';
import Stats from '../Stats';
import CommandRow from '../Commands/CommandRow';

export default function Home() {
  const { loginData, isAdmin } = useContext(AuthContext);
  const { commandsList: { commands } } = useContext(CommandsContext);
  // Mongo ids start with their creation time, so the biggest ids are the newest commands.
  const latest = [...(commands || [])]
    .sort((a, b) => (a._id < b._id ? 1 : -1))
    .slice(0, 6);

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>{loginData.username ? `Hi, ${loginData.username}` : 'Overview'}</h1>
          <p className="muted">
            {isAdmin
              ? 'Manage the commands Robson knows and who can change them.'
              : 'Add and edit the commands Robson knows. Deleting is for admins.'}
          </p>
        </div>
        <div className="actions">
          {isAdmin && (
            <Link to="/users" className="btn btn-secondary">
              <FontAwesomeIcon icon={faUsers} />
              Users
            </Link>
          )}
          <Link to="/commands/insert-command" className="btn btn-primary">
            <FontAwesomeIcon icon={faPlus} />
            New command
          </Link>
        </div>
      </div>
      <Stats />
      <section className="card">
        <div className="card-header">
          <h3>Newest commands</h3>
          <Link to="/commands" className="small">See all</Link>
        </div>
        {latest.length ? (
          <ul className="command-list">
            {latest.map((item) => <CommandRow key={item._id} command={item} />)}
          </ul>
        ) : (
          <p className="muted">No commands yet.</p>
        )}
      </section>
      <p className="muted small">
        {'Careful: changes here go live in Discord right away. Questions? Ask '}
        <a href="mailto:vdsouza@outlook.com">vdsou</a>
        .
      </p>
    </div>
  );
}
