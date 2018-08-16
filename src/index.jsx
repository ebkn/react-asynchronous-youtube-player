import React from 'react';
import ReactDOM, { render } from 'react-dom';
import { BrowserRouter, Route, Switch } from 'react-router-dom';
import Home from './Home';
import NotFound from './NotFound';
import Host from './Host';
import Member from './Member';

const App = () => (
  <BrowserRouter>
    <div>
      <Switch>
        <Route exact path="/" component={Home} />
        <Route path="/host" component={Host} />
        <Route path="/member" component={Member} />
        <Route component={NotFound} />
      </Switch>
    </div>
  </BrowserRouter>
);

render(
  <App />,
  document.getElementById("root"),
);
