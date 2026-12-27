import React, { useContext } from 'react';
import {
  Redirect, Route, Router, Switch,
} from 'react-router';
import PropTypes from 'prop-types';

import Home from '../Home';
import LoginForm from '../LoginForm';
import Users from '../Users';
import NotFound from '../NotFound';
import CommandsList from '../Commands';
import Command from '../Commands/ManageCommands/Command';
import InsertCommand from '../Commands/ManageCommands/InsertCommand';
import Expired from '../Expired';
import About from '../About';
import Header from '../Header';
import Footer from '../Footer';

import history from '../../history';

import { Context } from '../../context/AuthContext';

const CustomRoute = ({ isPrivate, ...rest }) => {
  const { loading, authenticated } = useContext(Context);
  if (loading) {
    return (
      <div className="center-page">
        <p className="mono muted">
          loading
          <span className="blink">_</span>
        </p>
      </div>
    );
  }
  if (isPrivate && !authenticated) {
    return <Redirect to="/login" />;
  }

  if (!isPrivate && authenticated) {
    return <Redirect to="/" />;
  }

  /* eslint-disable react/jsx-props-no-spreading */
  return <Route {...rest} />;
};
export default function Routes() {
  return (
    <Router history={history}>
      <Header />
      <main>
        <Switch>
          <CustomRoute component={LoginForm} exact path="/login" />
          <Redirect exact from="/register" to="/login" />
          <Route component={About} exact path="/about" />
          <CustomRoute isPrivate component={Home} exact path="/" />
          <CustomRoute isPrivate component={Command} exact path="/command/:id" />
          <CustomRoute isPrivate component={CommandsList} exact path="/commands" />
          <Redirect exact from="/commands/manage-commands" to="/commands" />
          <CustomRoute isPrivate component={InsertCommand} exact path="/commands/insert-command" />
          <CustomRoute isPrivate component={Users} exact path="/users" />
          <Redirect exact from="/commands/manage-users" to="/users" />
          <Route component={Expired} exact path="/expired" />
          <Route component={NotFound} />
        </Switch>
      </main>
      <Footer />
    </Router>
  );
}

CustomRoute.propTypes = {
  isPrivate: PropTypes.any,
}.isRequired;
