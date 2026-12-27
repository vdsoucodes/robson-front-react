// Success
import React from 'react';
import { Link } from 'react-router-dom';
import PropTypes from 'prop-types';

export default function Success({ msg, link }) {
  return (
    <div className="alert alert-success" role="status" id="success-message">
      <strong>{msg}</strong>
      {link && <Link to={link}>Go back to Commands</Link>}
    </div>
  );
}
Success.propTypes = {
  msg: PropTypes.string.isRequired,
  link: PropTypes.string,
};
Success.defaultProps = {
  link: '',
};
