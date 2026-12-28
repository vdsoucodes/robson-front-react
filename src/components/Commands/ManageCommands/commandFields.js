// Fields of a command that can be created and edited through the web page.
export const COMMAND_FIELDS = [
  {
    name: 'command', label: 'Command', type: 'text', placeholder: 'name, without the !',
  },
  {
    name: 'cmdReturn', label: 'Command Return', type: 'text', placeholder: 'message to return in Discord',
  },
  {
    name: 'count', label: 'Counter', type: 'number', placeholder: 'insert number to start a counter',
  },
  {
    name: 'image', label: 'Image', type: 'url', placeholder: 'place a image web URL',
  },
  {
    name: 'audioYt', label: 'Youtube Link', type: 'url', placeholder: 'place a Youtube URL',
  },
];

// Values for the form inputs (inputs can't hold null/undefined).
export function toFormValues(command = {}) {
  return COMMAND_FIELDS.reduce((values, { name }) => {
    const value = command[name];
    return { ...values, [name]: value === null || value === undefined ? '' : String(value) };
  }, {});
}

// Body sent to the API. An empty counter means "no counter".
export function toApiBody(values) {
  const body = {};
  COMMAND_FIELDS.forEach(({ name }) => {
    let value = (values[name] || '').trim();
    if (name === 'command') value = value.replace(/^!+/, ''); // the bot adds the "!"
    if (name === 'count') {
      body.count = value === '' ? null : Number(value);
    } else {
      body[name] = value;
    }
  });
  return body;
}
