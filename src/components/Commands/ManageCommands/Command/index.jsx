// Command: show, edit and delete a command.
import React, { useContext, useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import Error from '../../../Error';
import Success from '../../../Success';
import ListingMenu from '../../../ListingMenu';
import AudioFile from '../AudioFile';
import { LayoutContext } from '../../../../context/LayoutContext';
import { Context as CommandsContext } from '../../../../context/CommandsContext';
import { COMMAND_FIELDS, toApiBody, toFormValues } from '../commandFields';
import api from '../../../../services/api';

import './Command.css';

export default function Command({ match }) {
  const commandId = match.params.id;
  const { setShowRobsonStats } = useContext(LayoutContext);
  const { refreshCommands } = useContext(CommandsContext);

  const [status, setStatus] = useState('loading'); // loading | found | notFound | deleted
  const [savedCommand, setSavedCommand] = useState({});
  const [values, setValues] = useState(toFormValues());
  const [enableInputs, setEnableInputs] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [feedback, setFeedback] = useState({ message: '', err: null });

  useEffect(() => {
    setShowRobsonStats(false);
  }, []);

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

  const handleEnable = () => {
    if (enableInputs) setValues(toFormValues(savedCommand)); // cancel: undo changes
    setEnableInputs(!enableInputs);
    setShowConfirm(false);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const body = toApiBody(values);
    api
      .patch(`/commands/update/${commandId}`, body)
      .then(() => {
        setSavedCommand({ ...savedCommand, ...body });
        setFeedback({ message: 'Command updated successfully!', err: null });
        setEnableInputs(false);
        refreshCommands();
      })
      .catch((err) => setFeedback({ message: '', err }));
  };

  const handleDelete = () => {
    api
      .delete(`/commands/delete/${commandId}`)
      .then(() => {
        setFeedback({ message: 'Command deleted successfully!', err: null });
        setStatus('deleted');
        refreshCommands();
      })
      .catch((err) => setFeedback({ message: '', err }));
  };

  if (status === 'loading') {
    return (
      <>
        <ListingMenu />
        <section className="command-list"><h1>Loading...</h1></section>
      </>
    );
  }

  if (status === 'notFound') {
    return (
      <>
        <ListingMenu />
        <section className="command-list"><h1>No command found...</h1></section>
      </>
    );
  }

  return (
    <>
      <ListingMenu />
      {status === 'found' && (
        <section className="command-list">
          <h2>{`!${savedCommand.command}`}</h2>
          <form className="command-form" id="command-form" onSubmit={handleSubmit}>
            {COMMAND_FIELDS.map(({ name, type }) => (
              <label htmlFor={name} key={name}>
                {`${name}:`}
                <input
                  type={type}
                  name={name}
                  id={name}
                  value={values[name]}
                  required={name === 'command'}
                  disabled={!enableInputs}
                  onChange={handleInput}
                  style={{
                    backgroundColor: `${enableInputs ? '#c4c4c4' : ''}`,
                    color: `${enableInputs ? 'var(--black)' : ''}`,
                  }}
                />
              </label>
            ))}
          </form>
          <div className="controll-buttons">
            <div className="primary-buttons">
              <button type="button" onClick={handleEnable}>
                {enableInputs ? 'Cancel' : 'Edit'}
              </button>
              {enableInputs && (
                <button form="command-form" type="submit">
                  Save
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowConfirm(!showConfirm)}
                className={showConfirm ? 'confirm-cancel' : ''}
              >
                {showConfirm ? 'Cancel' : 'Delete'}
              </button>
            </div>
            {showConfirm && (
              <div className="confirm-delete">
                <span>Are you sure?</span>
                <button type="button" className="confirm-yes" onClick={handleDelete}>Yes</button>
              </div>
            )}
          </div>
          <AudioFile
            commandId={commandId}
            hasAudio={Boolean(savedCommand.hasAudio)}
            onChange={(hasAudio) => {
              setSavedCommand({ ...savedCommand, hasAudio });
              refreshCommands();
            }}
          />
        </section>
      )}
      <Error err={feedback.err} />
      {feedback.message && (
        <Success msg={feedback.message} link={status === 'deleted' ? '/commands' : ''} />
      )}
    </>
  );
}
Command.propTypes = {
  match: PropTypes.shape({
    params: PropTypes.shape({ id: PropTypes.string }),
  }).isRequired,
};
