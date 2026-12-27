// Commands: search and filter all the commands.
/* eslint no-underscore-dangle: 0 */
import React, { useContext, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus, faSearch } from '@fortawesome/free-solid-svg-icons';
import { Context } from '../../context/CommandsContext';
import CommandRow from './CommandRow';
import { commandKinds } from './CommandRow/CommandBadges';
import './CommandsList.css';

const FILTERS = [
  { kind: 'all', label: 'All' },
  { kind: 'audio', label: 'Audio' },
  { kind: 'text', label: 'Text' },
  { kind: 'image', label: 'Image' },
  { kind: 'youtube', label: 'YouTube' },
];

// Lowercase and without accents, so "palavrao" finds "palavrão".
const normalize = (text) => String(text || '')
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLowerCase();

export default function CommandsList() {
  const { commandsList: { commands } } = useContext(Context);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const all = commands || [];

  const counts = useMemo(() => {
    const result = { all: all.length };
    all.forEach((item) => commandKinds(item).forEach((kind) => {
      result[kind] = (result[kind] || 0) + 1;
    }));
    return result;
  }, [all]);

  const query = normalize(search.replace(/^!/, ''));
  const matches = (item) => !query
    || normalize(item.command).includes(query)
    || normalize(item.cmdReturn).includes(query);
  const shown = all.filter((item) => (filter === 'all' || commandKinds(item).includes(filter))
    && matches(item));

  return (
    <div className="page">
      <div className="page-header">
        <div className="title">
          <h1>Commands</h1>
          <span className="badge">{all.length}</span>
        </div>
        <div className="actions">
          <Link to="/commands/insert-command" className="btn btn-primary">
            <FontAwesomeIcon icon={faPlus} />
            New command
          </Link>
        </div>
      </div>
      <div className="commands-toolbar">
        <label className="input-icon commands-search" htmlFor="command-search">
          <FontAwesomeIcon icon={faSearch} />
          <input
            id="command-search"
            className="input"
            type="search"
            placeholder="Search commands or replies…"
            aria-label="Search commands"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            autoCapitalize="off"
            autoComplete="off"
          />
        </label>
        <div className="chips" role="group" aria-label="Filter by kind">
          {FILTERS.map(({ kind, label }) => (
            <button
              key={kind}
              type="button"
              className={`chip ${filter === kind ? 'active' : ''}`}
              aria-pressed={filter === kind}
              onClick={() => setFilter(kind)}
            >
              {label}
              <span className="chip-count">{counts[kind] || 0}</span>
            </button>
          ))}
        </div>
      </div>
      {!commands && <p className="muted">Loading commands…</p>}
      {commands && (shown.length ? (
        <ul className="command-list">
          {shown.map((item) => <CommandRow key={item._id} command={item} />)}
        </ul>
      ) : (
        <div className="card center-card commands-empty">
          <h3>Nothing found</h3>
          <p className="muted">No command matches this search.</p>
        </div>
      ))}
    </div>
  );
}
