// AudioFile: play, upload and remove the audio file of a command.
import React, { useContext, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTrash, faVolumeUp } from '@fortawesome/free-solid-svg-icons';
import Error from '../../../Error';
import AudioDropzone from './AudioDropzone';
import AudioEditor from './AudioEditor';
import api from '../../../../services/api';
import { Context as AuthContext } from '../../../../context/AuthContext';
import './AudioFile.css';

export const MAX_AUDIO_MB = 10;
export const AUDIO_HINT = `Any audio or video file up to ${MAX_AUDIO_MB} MB. Up to 10 minutes are kept; pick the part that plays (2 minutes at most) under Trim and volume.`;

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

export default function AudioFile({
  commandId, hasAudio, settings, onChange,
}) {
  const { isAdmin } = useContext(AuthContext);
  const input = useRef(null);
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  // Changes after each upload, so the player loads the new file instead of a cached one.
  const [version, setVersion] = useState(Date.now());

  const pickFile = (chosen) => {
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
      .then(({ data }) => {
        reset();
        setVersion(Date.now());
        onChange(true, data.audioSettings || null);
      })
      .catch(setErr)
      .finally(() => setBusy(false));
  };

  const handleRemove = () => {
    setBusy(true);
    setErr(null);
    api
      .delete(`/commands/${commandId}/audio`)
      .then(() => onChange(false, null))
      .catch(setErr)
      .finally(() => setBusy(false));
  };

  let uploadLabel = hasAudio ? 'Replace audio' : 'Upload audio';
  if (busy) uploadLabel = 'Working…';

  return (
    <section className="card audio-file">
      <div className="card-header">
        <h3>Audio file</h3>
        {hasAudio && (
          <span className="badge badge-audio">
            <FontAwesomeIcon icon={faVolumeUp} />
            Plays in Discord
          </span>
        )}
      </div>
      {hasAudio ? (
        <div className="editor-original">
          <span className="small muted">Plays in Discord</span>
          {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
          <audio controls preload="none" src={`${api.defaults.baseURL}/commands/${commandId}/audio?v=${version}`} />
        </div>
      ) : (
        <p className="muted small">No audio file yet. Upload one to play it with this command and in the soundboard.</p>
      )}
      {hasAudio && (
        <details className="audio-edit">
          <summary>Trim and volume</summary>
          <AudioEditor
            commandId={commandId}
            settings={settings}
            version={version}
            onSaved={(newSettings) => {
              setVersion(Date.now());
              onChange(true, newSettings);
            }}
          />
        </details>
      )}
      <AudioDropzone
        id="audio-upload"
        file={file}
        onFile={pickFile}
        disabled={busy}
        inputRef={input}
        hint={AUDIO_HINT}
      />
      <Error err={err} />
      <div className="audio-buttons">
        <button type="button" className="btn btn-primary" onClick={handleUpload} disabled={!file || busy}>
          {uploadLabel}
        </button>
        {hasAudio && isAdmin && (
          <button type="button" className="btn btn-ghost" onClick={handleRemove} disabled={busy}>
            <FontAwesomeIcon icon={faTrash} />
            Remove
          </button>
        )}
      </div>
    </section>
  );
}
AudioFile.propTypes = {
  commandId: PropTypes.string.isRequired,
  hasAudio: PropTypes.bool,
  settings: AudioEditor.propTypes.settings,
  onChange: PropTypes.func,
};
AudioFile.defaultProps = {
  hasAudio: false,
  settings: null,
  onChange: () => {},
};
