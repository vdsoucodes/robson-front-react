// AudioDropzone: pick an audio file by clicking or by dropping it here.
import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faUpload } from '@fortawesome/free-solid-svg-icons';

export const AUDIO_ACCEPT = 'audio/*,video/*,.opus,.ogg';

export default function AudioDropzone({
  id, file, onFile, disabled, inputRef, hint,
}) {
  const [dragging, setDragging] = useState(false);

  const drop = (event) => {
    event.preventDefault();
    setDragging(false);
    if (disabled) return;
    const chosen = event.dataTransfer.files[0];
    if (chosen) onFile(chosen);
  };

  return (
    <label
      htmlFor={id}
      className={`dropzone ${dragging ? 'dragging' : ''} ${disabled ? 'disabled' : ''}`}
      onDragOver={(event) => { event.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={drop}
    >
      <span className="dropzone-icon"><FontAwesomeIcon icon={faUpload} /></span>
      {file ? (
        <span className="dropzone-file mono">{file.name}</span>
      ) : (
        <span>
          <strong>Choose a file</strong>
          {' or drop it here'}
        </span>
      )}
      <small className="muted">{hint}</small>
      <input
        ref={inputRef}
        type="file"
        id={id}
        accept={AUDIO_ACCEPT}
        disabled={disabled}
        onChange={(event) => onFile(event.target.files[0] || null)}
      />
    </label>
  );
}
AudioDropzone.propTypes = {
  id: PropTypes.string.isRequired,
  file: PropTypes.shape({ name: PropTypes.string }),
  onFile: PropTypes.func.isRequired,
  disabled: PropTypes.bool,
  inputRef: PropTypes.shape({ current: PropTypes.instanceOf(Element) }),
  hint: PropTypes.string,
};
AudioDropzone.defaultProps = {
  file: null,
  disabled: false,
  inputRef: undefined,
  hint: '',
};
