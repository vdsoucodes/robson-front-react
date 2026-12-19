// AudioFile: play, upload and remove the audio file of a command.
import React, { useRef, useState } from 'react';
import PropTypes from 'prop-types';
import Error from '../../../Error';
import api from '../../../../services/api';
import './AudioFile.css';

export const MAX_AUDIO_MB = 10;

/** Uploads `file` as the audio of the command `commandId`. */
export function uploadAudio(commandId, file) {
  const form = new FormData();
  form.append('audio', file);
  return api.put(`/commands/${commandId}/audio`, form);
}

/** Checks a chosen file before uploading it; returns an error message or ''. */
export function checkAudioFile(file) {
  if (!file) return '';
  if (file.size > MAX_AUDIO_MB * 1024 * 1024) return `The audio file must be at most ${MAX_AUDIO_MB} MB`;
  return '';
}

export default function AudioFile({ commandId, hasAudio, onChange }) {
  const input = useRef(null);
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  // Changes after each upload, so the player loads the new file instead of a cached one.
  const [version, setVersion] = useState(Date.now());

  const pickFile = (event) => {
    const chosen = event.target.files[0] || null;
    setErr(checkAudioFile(chosen) || null);
    setFile(chosen);
  };

  const reset = () => {
    setFile(null);
    if (input.current) input.current.value = '';
  };

  const handleUpload = () => {
    if (!file || checkAudioFile(file)) return;
    setBusy(true);
    setErr(null);
    uploadAudio(commandId, file)
      .then(() => {
        reset();
        setVersion(Date.now());
        onChange(true);
      })
      .catch(setErr)
      .finally(() => setBusy(false));
  };

  const handleRemove = () => {
    setBusy(true);
    setErr(null);
    api
      .delete(`/commands/${commandId}/audio`)
      .then(() => onChange(false))
      .catch(setErr)
      .finally(() => setBusy(false));
  };

  return (
    <div className="audio-file">
      <h3>Audio file</h3>
      {hasAudio ? (
        // eslint-disable-next-line jsx-a11y/media-has-caption
        <audio controls preload="none" src={`${api.defaults.baseURL}/commands/${commandId}/audio?v=${version}`} />
      ) : (
        <p>No audio file. Upload one to play it with this command and in the soundboard.</p>
      )}
      <label htmlFor="audio-upload">
        {hasAudio ? 'Replace with:' : 'Upload:'}
        <input
          ref={input}
          type="file"
          id="audio-upload"
          accept="audio/*,video/*,.opus,.ogg"
          onChange={pickFile}
          disabled={busy}
        />
      </label>
      <p className="hint">{`Any audio or video file up to ${MAX_AUDIO_MB} MB; only the first 2 minutes are kept.`}</p>
      <div className="audio-buttons">
        <button type="button" onClick={handleUpload} disabled={!file || busy}>
          {busy ? 'Working...' : 'Upload'}
        </button>
        {hasAudio && (
          <button type="button" onClick={handleRemove} disabled={busy}>
            Remove audio
          </button>
        )}
      </div>
      <Error err={err} />
    </div>
  );
}
AudioFile.propTypes = {
  commandId: PropTypes.string.isRequired,
  hasAudio: PropTypes.bool,
  onChange: PropTypes.func,
};
AudioFile.defaultProps = {
  hasAudio: false,
  onChange: () => {},
};
