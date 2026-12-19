// Insert a command
import React, {
  useContext, useEffect, useRef, useState,
} from 'react';
import { LayoutContext } from '../../../../context/LayoutContext';
import { Context as CommandsContext } from '../../../../context/CommandsContext';
import ListingMenu from '../../../ListingMenu';
import Error from '../../../Error';
import Success from '../../../Success';
import { COMMAND_FIELDS, toApiBody, toFormValues } from '../commandFields';
import api, { errorMessage } from '../../../../services/api';
import { checkAudioFile, MAX_AUDIO_MB, uploadAudio } from '../AudioFile';
import './InsertCommand.css';

export default function InsertCommad() {
  const { setShowRobsonStats } = useContext(LayoutContext);
  const { refreshCommands } = useContext(CommandsContext);
  const [newCommand, setNewCommand] = useState(toFormValues());
  const [insertData, setInsertData] = useState({ message: '', err: null });
  const [audioFile, setAudioFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const fileInput = useRef(null);

  useEffect(() => {
    setShowRobsonStats(false);
  }, []);

  const handleInputs = (event) => {
    const { name, value } = event.target;
    setNewCommand({ ...newCommand, [name]: value });
  };

  const clearForm = () => {
    setNewCommand(toFormValues());
    setAudioFile(null);
    if (fileInput.current) fileInput.current.value = '';
  };

  const handleFile = (event) => {
    const file = event.target.files[0] || null;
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
      setInsertData({ message: 'Command inserted successfully', err: null });
      clearForm();
      refreshCommands();
    } catch (err) {
      setInsertData({ message: '', err });
    } finally {
      setBusy(false);
    }
  };

  const handleCancel = clearForm;

  return (
    <>
      <ListingMenu />
      <section className="insert-command">
        <h1>Create a New Command</h1>
        <form onSubmit={handleSubmit} className="insert-command-form">
          {COMMAND_FIELDS.map(({
            name, label, type, placeholder,
          }) => (
            <label htmlFor={name} key={name}>
              {label}
              <input
                type={type}
                name={name}
                placeholder={placeholder}
                id={name}
                value={newCommand[name]}
                required={name === 'command'}
                onChange={handleInputs}
              />
            </label>
          ))}
          <label htmlFor="audio">
            Audio File
            <input
              ref={fileInput}
              type="file"
              name="audio"
              id="audio"
              accept="audio/*,video/*,.opus,.ogg"
              onChange={handleFile}
            />
            <small>{`Optional. Any audio or video file up to ${MAX_AUDIO_MB} MB; only the first 2 minutes are kept.`}</small>
          </label>
          <button type="submit" disabled={busy}>{busy ? 'Saving...' : 'Insert'}</button>
          <button type="button" onClick={handleCancel}>Cancel</button>
        </form>
      </section>
      <Error err={insertData.err} />
      {insertData.message && <Success msg={insertData.message} />}
    </>
  );
}
