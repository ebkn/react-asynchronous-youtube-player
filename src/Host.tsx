import React, { Component } from 'react';
import YtPlayer from './YtPlayer';

class Host extends Component {
  render() {
    return (
      <div>
        <p>I'm a host</p>
        <YtPlayer
          type="host"
          videoId="mv8UW58c5jg"
        />
      </div>
    );
  }
}
export default Host;
