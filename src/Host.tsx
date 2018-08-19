import * as React from 'react';
import YtPlayer from './YtPlayer';

const Host = () => (
  <div>
    <p>I'm a host</p>
    <YtPlayer
      type="host"
      videoId="mv8UW58c5jg"
    />
  </div>
);
export default Host;
