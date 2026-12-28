// CommandFields: the inputs of a command, used to create and to edit one.
import React from 'react';
import PropTypes from 'prop-types';
import { COMMAND_FIELDS } from './commandFields';

// The "!" is shown in front of the command name, so people don't type it (the bot adds it).
const withoutBang = (event) => {
  if (event.target.name === 'command') {
    // eslint-disable-next-line no-param-reassign
    event.target.value = event.target.value.replace(/^!+/, '');
  }
  return event;
};

export default function CommandFields({ values, onChange, disabled }) {
  return COMMAND_FIELDS.map(({
    name, label, type, placeholder,
  }) => {
    const input = (
      <input
        className={`input ${name === 'command' ? 'mono' : ''}`}
        type={type}
        name={name}
        id={name}
        placeholder={disabled ? '' : placeholder}
        value={values[name]}
        required={name === 'command'}
        disabled={disabled}
        onChange={(event) => onChange(withoutBang(event))}
        autoCapitalize="off"
        autoComplete="off"
      />
    );
    return (
      <label className="field" htmlFor={name} key={name}>
        {label}
        {name === 'command' ? (
          <span className="input-prefix">
            <span className="prefix mono" aria-hidden="true">!</span>
            {input}
          </span>
        ) : input}
      </label>
    );
  });
}
CommandFields.propTypes = {
  values: PropTypes.objectOf(PropTypes.string).isRequired,
  onChange: PropTypes.func.isRequired,
  disabled: PropTypes.bool,
};
CommandFields.defaultProps = {
  disabled: false,
};
