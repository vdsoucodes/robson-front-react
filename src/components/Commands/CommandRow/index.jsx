// CommandRow: one command in a list, linking to its page.
/* eslint no-underscore-dangle: 0 */
import React from 'react';
import { Link } from 'react-router-dom';
import PropTypes from 'prop-types';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronRight } from '@fortawesome/free-solid-svg-icons';
import CommandBadges from './CommandBadges';
import './CommandRow.css';

export default function CommandRow({ command }) {
  return (
    <li>
      <Link to={`/command/${command._id}`} className="command-row">
        <span className="command-name mono">{`!${command.command}`}</span>
        <span className="command-return muted">{command.cmdReturn || ''}</span>
        <CommandBadges command={command} />
        <FontAwesomeIcon icon={faChevronRight} className="command-chevron" />
      </Link>
    </li>
  );
}
CommandRow.propTypes = {
  command: PropTypes.shape({
    _id: PropTypes.string,
    command: PropTypes.string,
    cmdReturn: PropTypes.string,
  }).isRequired,
};
