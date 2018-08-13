import React, { Component } from 'react';
import ReactDOM, { render } from 'react-dom';
import { BrowserRouter, Route } from 'react-router-dom';
import Host from './Host';
import Member from './Member';

const App = () => (
  <BrowserRouter>
    <div>
      <Route exact path="/host" component={Host} />
      <Route exact path="/member" component={Member} />
    </div>
  </BrowserRouter>
);

render(
  <App />,
  document.getElementById("root"),
);
