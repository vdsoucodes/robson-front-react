// Insert a command
import React, { useContext, useEffect, useState } from 'react';
import { LayoutContext } from '../../../../context/LayoutContext';
import { Context as CommandsContext } from '../../../../context/CommandsContext';
import ListingMenu from '../../../ListingMenu';
import Error from '../../../Error';
import Success from '../../../Success';
import { COMMAND_FIELDS, toApiBody, toFormValues } from '../commandFields';
import api from '../../../../services/api';
import './InsertCommand.css';

export default function InsertCommad() {
  const { setShowRobsonStats } = useContext(LayoutContext);
  const { refreshCommands } = useContext(CommandsContext);
  const [newCommand, setNewCommand] = useState(toFormValues());
  const [insertData, setInsertData] = useState({ message: '', err: null });

  useEffect(() => {
    setShowRobsonStats(false);
  }, []);

  const handleInputs = (event) => {
    const { name, value } = event.target;
    setNewCommand({ ...newCommand, [name]: value });
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const body = toApiBody(newCommand);
    if (body.count === null) delete body.count; // no counter
    api
      .post('/commands/insert', body)
      .then(() => {
        setInsertData({ message: 'Command inserted successfully', err: null });
        setNewCommand(toFormValues());
        refreshCommands();
      })
      .catch((err) => {
        setInsertData({ message: '', err });
      });
  };

  const handleCancel = () => {
    setNewCommand(toFormValues());
  };

  return (
    <>
      <ListingMenu />
      <section className="insert-command">
        <h1>Create a New Command</h1>
        <form onSubmit={handleSubmit} className="insert-command-form">
          {COMMAND_FIELDS.map(({
            name, label, type, placeholder,
          }) => (
            <label htmlFor={name} key={name}>
              {label}
              <input
                type={type}
                name={name}
                placeholder={placeholder}
                id={name}
                value={newCommand[name]}
                required={name === 'command'}
                onChange={handleInputs}
              />
            </label>
          ))}
          <button type="submit">Insert</button>
          <button type="button" onClick={handleCancel}>Cancel</button>
        </form>
      </section>
      <Error err={insertData.err} />
      {insertData.message && <Success msg={insertData.message} />}
    </>
  );
}
