// AudioEditor: pick the part of the original that plays, its volume and even volume.
import React, { useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlay, faStop, faUndo } from '@fortawesome/free-solid-svg-icons';
import Error from '../../../Error';
import api from '../../../../services/api';

export const MAX_SECONDS = 120; // same rule as the API
const MAX_GAIN_DB = 20;
// Audios that were never edited play exactly as uploaded.
const UNEDITED = {
  start: 0, end: null, gain: 0, normalize: false,
};

// 65.3 -> "1:05.3"
export const formatTime = (seconds) => {
  if (!Number.isFinite(seconds)) return '–';
  const m = Math.floor(seconds / 60);
  const s = (seconds - m * 60).toFixed(1).padStart(4, '0');
  return `${m}:${s}`;
};

const round = (n) => Math.round(n * 10) / 10;

export default function AudioEditor({
  commandId, settings: saved, version, onSaved,
}) {
  const initial = saved || UNEDITED;
  const player = useRef(null);
  const [duration, setDuration] = useState(NaN);
  const [start, setStart] = useState(initial.start);
  const [end, setEnd] = useState(initial.end);
  const [gain, setGain] = useState(initial.gain);
  const [normalize, setNormalize] = useState(initial.normalize);
  const [previewing, setPreviewing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  const [done, setDone] = useState(false);

  // null end: the end of the original, at most MAX_SECONDS after the start.
  const shownEnd = end === null ? Math.min(duration, start + MAX_SECONDS) : end;
  const length = shownEnd - start;
  const tooLong = length > MAX_SECONDS + 0.05;
  const invalid = !(length > 0) || tooLong;
  const changed = start !== initial.start || end !== initial.end
    || gain !== initial.gain || normalize !== initial.normalize;

  const reset = () => {
    setStart(initial.start);
    setEnd(initial.end);
    setGain(initial.gain);
    setNormalize(initial.normalize);
    setErr(null);
  };
  // New saved settings (after an upload, for example): show them.
  useEffect(reset, [saved]);

  const changeStart = (value) => {
    const next = Math.max(0, Math.min(round(value), (duration || Infinity) - 0.1));
    setStart(next);
    if (end !== null && end <= next) setEnd(null);
    setDone(false);
  };
  const changeEnd = (value) => {
    const next = round(value);
    setEnd(Number.isFinite(duration) && next >= duration - 0.05 ? null : next);
    setDone(false);
  };

  const stopPreview = () => {
    if (player.current) player.current.pause();
    setPreviewing(false);
  };
  const preview = () => {
    const audio = player.current;
    if (!audio) return;
    if (previewing) {
      stopPreview();
      return;
    }
    audio.currentTime = start;
    audio.play().then(() => setPreviewing(true)).catch(() => {});
  };
  // Stop the preview at the chosen end.
  const onTimeUpdate = () => {
    if (previewing && player.current.currentTime >= shownEnd) stopPreview();
  };

  const apply = () => {
    if (invalid) return;
    // An end at the very end of the original means "until the end".
    const atTheEnd = end !== null && Number.isFinite(duration) && end >= duration - 0.05;
    const body = {
      start, end: atTheEnd ? null : end, gain, normalize,
    };
    setBusy(true);
    setErr(null);
    api
      .put(`/commands/${commandId}/audio/settings`, body)
      .then(({ data }) => {
        setDone(true);
        onSaved(data.audioSettings);
      })
      .catch(setErr)
      .finally(() => setBusy(false));
  };

  const max = Number.isFinite(duration) ? duration : 0;
  return (
    <div className="audio-editor">
      <div className="editor-original">
        <span className="small muted">Original</span>
        {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
        <audio
          ref={player}
          controls
          preload="metadata"
          src={`${api.defaults.baseURL}/commands/${commandId}/audio/source?v=${version}`}
          onLoadedMetadata={(event) => setDuration(event.target.duration)}
          onTimeUpdate={onTimeUpdate}
          onPause={() => setPreviewing(false)}
        />
      </div>

      <fieldset className="editor-group">
        <legend>Part that plays</legend>
        <div className="editor-row">
          <span className="editor-label" id="trim-start-label">Start</span>
          <input
            id="trim-start"
            aria-labelledby="trim-start-label"
            type="range"
            min="0"
            max={max}
            step="0.1"
            value={Math.min(start, max)}
            onChange={(event) => changeStart(Number(event.target.value))}
            disabled={!max}
          />
          <span className="editor-value mono">{formatTime(start)}</span>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => changeStart(player.current.currentTime)} disabled={!max} title="Start where the original player is">
            Set
          </button>
        </div>
        <div className="editor-row">
          <span className="editor-label" id="trim-end-label">End</span>
          <input
            id="trim-end"
            aria-labelledby="trim-end-label"
            type="range"
            min="0"
            max={max}
            step="0.1"
            value={Number.isFinite(shownEnd) ? shownEnd : 0}
            onChange={(event) => changeEnd(Number(event.target.value))}
            disabled={!max}
          />
          <span className="editor-value mono">{formatTime(shownEnd)}</span>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => changeEnd(player.current.currentTime)} disabled={!max} title="End where the original player is">
            Set
          </button>
        </div>
        <div className="editor-summary">
          <span className={tooLong ? 'danger-text small' : 'muted small'}>
            {tooLong
              ? `${formatTime(length)} long: at most ${MAX_SECONDS / 60} minutes can play`
              : `Plays ${formatTime(length)}`}
          </span>
          <button type="button" className="btn btn-secondary btn-sm" onClick={preview} disabled={!max || invalid}>
            <FontAwesomeIcon icon={previewing ? faStop : faPlay} />
            {previewing ? 'Stop' : 'Preview part'}
          </button>
        </div>
      </fieldset>

      <fieldset className="editor-group">
        <legend>Volume</legend>
        <label className="switch" htmlFor="even-volume">
          <input
            id="even-volume"
            type="checkbox"
            checked={normalize}
            onChange={(event) => { setNormalize(event.target.checked); setDone(false); }}
          />
          <span className="switch-track" aria-hidden="true" />
          <span>
            Even volume
            <small className="muted"> as loud as the other audios</small>
          </span>
        </label>
        <div className="editor-row">
          <span className="editor-label" id="gain-label">Adjust</span>
          <input
            id="gain"
            aria-labelledby="gain-label"
            type="range"
            min={-MAX_GAIN_DB}
            max={MAX_GAIN_DB}
            step="1"
            value={gain}
            onChange={(event) => { setGain(Number(event.target.value)); setDone(false); }}
          />
          <span className="editor-value mono">{`${gain > 0 ? '+' : ''}${gain} dB`}</span>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setGain(0)} disabled={gain === 0}>
            0
          </button>
        </div>
      </fieldset>

      <Error err={err} />
      {done && !changed && <p className="success-text small">Saved. The new version plays in Discord now.</p>}
      <div className="audio-buttons">
        <button type="button" className="btn btn-primary" onClick={apply} disabled={busy || invalid || !changed}>
          {busy ? 'Saving…' : 'Save audio changes'}
        </button>
        {changed && (
          <button type="button" className="btn btn-ghost" onClick={reset} disabled={busy}>
            <FontAwesomeIcon icon={faUndo} />
            Undo changes
          </button>
        )}
      </div>
      {!saved && <p className="muted small">Never edited: it plays exactly as it was added.</p>}
    </div>
  );
}
AudioEditor.propTypes = {
  commandId: PropTypes.string.isRequired,
  settings: PropTypes.shape({
    start: PropTypes.number,
    end: PropTypes.number,
    gain: PropTypes.number,
    normalize: PropTypes.bool,
  }),
  version: PropTypes.number.isRequired,
  onSaved: PropTypes.func.isRequired,
};
AudioEditor.defaultProps = {
  settings: null,
};
