// CommandFields: the inputs of a command, used to create and to edit one.
import React from 'react';
import PropTypes from 'prop-types';
import { COMMAND_FIELDS } from './commandFields';

export default function CommandFields({ values, onChange, disabled }) {
  return COMMAND_FIELDS.map(({
    name, label, type, placeholder,
  }) => (
    <label className="field" htmlFor={name} key={name}>
      {label}
      <input
        className={`input ${name === 'command' ? 'mono' : ''}`}
        type={type}
        name={name}
        id={name}
        placeholder={disabled ? '' : placeholder}
        value={values[name]}
        required={name === 'command'}
        disabled={disabled}
        onChange={onChange}
        autoCapitalize="off"
        autoComplete="off"
      />
    </label>
  ));
}
CommandFields.propTypes = {
  values: PropTypes.objectOf(PropTypes.string).isRequired,
  onChange: PropTypes.func.isRequired,
  disabled: PropTypes.bool,
};
CommandFields.defaultProps = {
  disabled: false,
};
