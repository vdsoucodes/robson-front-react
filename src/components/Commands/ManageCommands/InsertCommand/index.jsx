// New command: create a command, optionally with its audio file.
/* eslint no-underscore-dangle: 0 */
import React, { useContext, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus } from '@fortawesome/free-solid-svg-icons';
import { Context as CommandsContext } from '../../../../context/CommandsContext';
import Error from '../../../Error';
import Success from '../../../Success';
import CommandFields from '../CommandFields';
import { Breadcrumb } from '../Command';
import AudioDropzone from '../AudioFile/AudioDropzone';
import { toApiBody, toFormValues } from '../commandFields';
import api, { errorMessage } from '../../../../services/api';
import { AUDIO_HINT, checkAudioFile, uploadAudio } from '../AudioFile';

export default function InsertCommand() {
  const { refreshCommands } = useContext(CommandsContext);
  const [newCommand, setNewCommand] = useState(toFormValues());
  const [insertData, setInsertData] = useState({ message: '', err: null });
  const [audioFile, setAudioFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const fileInput = useRef(null);

  const handleInputs = (event) => {
    const { name, value } = event.target;
    setNewCommand({ ...newCommand, [name]: value });
  };

  const clearForm = () => {
    setNewCommand(toFormValues());
    setAudioFile(null);
    if (fileInput.current) fileInput.current.value = '';
  };

  const handleFile = (file) => {
    setAudioFile(file);
    setInsertData({ message: '', err: checkAudioFile(file) || null });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const fileProblem = checkAudioFile(audioFile);
    if (fileProblem) {
      setInsertData({ message: '', err: fileProblem });
      return;
    }
    const body = toApiBody(newCommand);
    if (body.count === null) delete body.count; // no counter
    setBusy(true);
    try {
      const { data } = await api.post('/commands/insert', body);
      if (audioFile) {
        try {
          await uploadAudio(data.saveCommand._id, audioFile);
        } catch (err) {
          // The command exists already; the audio can be uploaded again on its page.
          setInsertData({
            message: '',
            err: `Command created, but the audio upload failed: ${errorMessage(err)}`,
          });
          clearForm();
          refreshCommands();
          return;
        }
      }
      setInsertData({ message: `!${body.command} created successfully`, err: null });
      clearForm();
      refreshCommands();
    } catch (err) {
      setInsertData({ message: '', err });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="page">
      <Breadcrumb current="New command" />
      <div className="page-header">
        <div className="title">
          <h1>New command</h1>
        </div>
        <div className="actions">
          <Link to="/commands" className="btn btn-ghost">Cancel</Link>
          <button type="submit" form="insert-command-form" className="btn btn-primary" disabled={busy}>
            <FontAwesomeIcon icon={faPlus} />
            {busy ? 'Saving…' : 'Save command'}
          </button>
        </div>
      </div>
      <Error err={insertData.err} />
      {insertData.message && <Success msg={insertData.message} link="/commands" />}
      <div className="columns">
        <form className="card" id="insert-command-form" onSubmit={handleSubmit}>
          <h3>Details</h3>
          <CommandFields values={newCommand} onChange={handleInputs} />
        </form>
        <section className="card">
          <div className="card-header">
            <h3>Audio file</h3>
            <span className="muted small">Optional</span>
          </div>
          <AudioDropzone
            id="audio"
            file={audioFile}
            onFile={handleFile}
            disabled={busy}
            inputRef={fileInput}
            hint={AUDIO_HINT}
          />
          {audioFile && (
            <button type="button" className="btn btn-ghost" onClick={() => handleFile(null)}>
              Remove file
            </button>
          )}
        </section>
      </div>
    </div>
  );
}
