// Command: show, edit and delete a command.
import React, { useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PropTypes from 'prop-types';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronRight, faPen, faTrash } from '@fortawesome/free-solid-svg-icons';
import Error from '../../../Error';
import Success from '../../../Success';
import AudioFile from '../AudioFile';
import CommandBadges from '../../CommandRow/CommandBadges';
import CommandFields from '../CommandFields';
import { Context as CommandsContext } from '../../../../context/CommandsContext';
import { Context as AuthContext } from '../../../../context/AuthContext';
import { toApiBody, toFormValues } from '../commandFields';
import api from '../../../../services/api';

export function Breadcrumb({ current }) {
  return (
    <nav className="breadcrumb" aria-label="Breadcrumb">
      <Link to="/commands">Commands</Link>
      <FontAwesomeIcon icon={faChevronRight} />
      <span className="mono">{current}</span>
    </nav>
  );
}
Breadcrumb.propTypes = {
  current: PropTypes.string.isRequired,
};

function Message({ title, children }) {
  return (
    <div className="center-page">
      <div className="card center-card">
        <h2>{title}</h2>
        {children}
        <Link to="/commands" className="btn btn-secondary">Back to Commands</Link>
      </div>
    </div>
  );
}
Message.propTypes = {
  title: PropTypes.string.isRequired,
  children: PropTypes.node,
};
Message.defaultProps = {
  children: null,
};

// 2022-03-12T... -> "12 Mar 2022"
const formatDate = (value) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? ''
    : date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
};

export default function Command({ match }) {
  const commandId = match.params.id;
  const { refreshCommands } = useContext(CommandsContext);
  const { isAdmin } = useContext(AuthContext);

  const [status, setStatus] = useState('loading'); // loading | found | notFound | deleted
  const [savedCommand, setSavedCommand] = useState({});
  const [values, setValues] = useState(toFormValues());
  const [editing, setEditing] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [feedback, setFeedback] = useState({ message: '', err: null });

  useEffect(() => {
    setStatus('loading');
    api
      .get(`/commands/getcommand/${commandId}`)
      .then(({ data }) => {
        if (data && data.command !== undefined) {
          setSavedCommand(data);
          setValues(toFormValues(data));
          setStatus('found');
        } else {
          setStatus('notFound');
        }
      })
      .catch(() => setStatus('notFound'));
  }, [commandId]);

  const handleInput = (event) => {
    const { value, name } = event.target;
    setValues({ ...values, [name]: value });
  };

  const startEditing = () => {
    setEditing(true);
    setShowConfirm(false);
    setFeedback({ message: '', err: null });
  };

  const cancelEditing = () => {
    setValues(toFormValues(savedCommand)); // undo changes
    setEditing(false);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const body = toApiBody(values);
    api
      .patch(`/commands/update/${commandId}`, body)
      .then(() => {
        setSavedCommand({ ...savedCommand, ...body });
        setFeedback({ message: 'Command updated successfully!', err: null });
        setEditing(false);
        refreshCommands();
      })
      .catch((err) => setFeedback({ message: '', err }));
  };

  const handleDelete = () => {
    api
      .delete(`/commands/delete/${commandId}`)
      .then(() => {
        setStatus('deleted');
        refreshCommands();
      })
      .catch((err) => setFeedback({ message: '', err }));
  };

  if (status === 'loading') {
    return (
      <div className="center-page">
        <p className="mono muted">
          loading
          <span className="blink">_</span>
        </p>
      </div>
    );
  }
  if (status === 'notFound') {
    return <Message title="Command not found"><p className="muted">It may have been deleted.</p></Message>;
  }
  if (status === 'deleted') {
    return (
      <Message title="Command deleted">
        <p className="muted">
          <span className="mono">{`!${savedCommand.command}`}</span>
          {' no longer works in Discord.'}
        </p>
      </Message>
    );
  }

  const name = `!${savedCommand.command}`;
  return (
    <div className="page">
      <Breadcrumb current={name} />
      <div className="page-header">
        <div className="title">
          <h1 className="mono">{name}</h1>
          <CommandBadges command={savedCommand} />
        </div>
        <div className="actions">
          {editing ? (
            <>
              <button type="button" className="btn btn-ghost" onClick={cancelEditing}>Cancel</button>
              <button type="submit" form="command-form" className="btn btn-primary">Save changes</button>
            </>
          ) : (
            <>
              <button type="button" className="btn btn-secondary" onClick={startEditing}>
                <FontAwesomeIcon icon={faPen} />
                Edit
              </button>
              {isAdmin && (
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={() => setShowConfirm(true)}
                  disabled={showConfirm}
                >
                  <FontAwesomeIcon icon={faTrash} />
                  Delete
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {showConfirm && (
        <div className="alert alert-error confirm-bar" role="alertdialog" aria-label="Confirm delete">
          <span>
            {'Delete '}
            <strong className="mono">{name}</strong>
            ? It stops working in Discord right away.
          </span>
          <span className="confirm-buttons">
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShowConfirm(false)}>No</button>
            <button type="button" className="btn btn-danger btn-sm" onClick={handleDelete}>Yes, delete</button>
          </span>
        </div>
      )}
      <Error err={feedback.err} />
      {feedback.message && <Success msg={feedback.message} />}

      <div className="columns">
        <form className="card" id="command-form" onSubmit={handleSubmit}>
          <h3>Details</h3>
          <CommandFields values={values} onChange={handleInput} disabled={!editing} />
          <p className="command-meta small muted">
            {'Created by '}
            <strong className="mono">{savedCommand.createdBy || 'unknown'}</strong>
            {savedCommand.createdAt && ` · ${formatDate(savedCommand.createdAt)}`}
          </p>
        </form>
        <AudioFile
          commandId={commandId}
          hasAudio={Boolean(savedCommand.hasAudio)}
          settings={savedCommand.audioSettings || null}
          onChange={(hasAudio, audioSettings) => {
            setSavedCommand({ ...savedCommand, hasAudio, audioSettings });
            refreshCommands();
          }}
        />
      </div>
    </div>
  );
}
Command.propTypes = {
  match: PropTypes.shape({
    params: PropTypes.shape({ id: PropTypes.string }),
  }).isRequired,
};
