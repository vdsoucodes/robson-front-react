// CommandBadges: what a command does (audio, image, text, YouTube link).
import React from 'react';
import PropTypes from 'prop-types';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faComment, faImage, faVolumeUp } from '@fortawesome/free-solid-svg-icons';
import { faYoutube } from '@fortawesome/free-brands-svg-icons';

/** The kinds of a command, used by the badges and the filters of the list. */
export function commandKinds(command) {
  const kinds = [];
  if (command.hasAudio) kinds.push('audio');
  if (command.audioYt) kinds.push('youtube');
  if (command.image) kinds.push('image');
  if (command.cmdReturn) kinds.push('text');
  return kinds;
}

const BADGES = {
  audio: { label: 'Audio', icon: faVolumeUp, className: 'badge-audio' },
  youtube: { label: 'YouTube', icon: faYoutube, className: 'badge-youtube' },
  image: { label: 'Image', icon: faImage, className: '' },
  text: { label: 'Text', icon: faComment, className: '' },
};

export default function CommandBadges({ command }) {
  return (
    <span className="command-badges">
      {commandKinds(command).map((kind) => (
        <span key={kind} className={`badge ${BADGES[kind].className}`}>
          <FontAwesomeIcon icon={BADGES[kind].icon} />
          {BADGES[kind].label}
        </span>
      ))}
    </span>
  );
}
CommandBadges.propTypes = {
  command: PropTypes.shape({}).isRequired,
};
