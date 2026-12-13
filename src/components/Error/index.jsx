import React from 'react';
import PropTypes from 'prop-types';
import { errorMessage } from '../../services/api';
import './Error.css';

export default function Error({ err }) {
  if (!err) return null;
  return (
    <div className="container" id="error-message">
      <h3>Something went wrong! Try again.</h3>
      <p>{errorMessage(err)}</p>
    </div>
  );
}
Error.propTypes = {
  err: PropTypes.oneOfType([PropTypes.string, PropTypes.object]),
};
Error.defaultProps = {
  err: null,
};
