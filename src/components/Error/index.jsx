import React from 'react';
import PropTypes from 'prop-types';
import { errorMessage } from '../../services/api';

export default function Error({ err }) {
  if (!err) return null;
  return (
    <div className="alert alert-error" role="alert" id="error-message">
      <strong>Something went wrong</strong>
      <span>{errorMessage(err)}</span>
    </div>
  );
}
Error.propTypes = {
  err: PropTypes.oneOfType([PropTypes.string, PropTypes.object]),
};
Error.defaultProps = {
  err: null,
};
