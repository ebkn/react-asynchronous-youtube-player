import React, { Component } from 'react';
import YtPlayer from './YtPlayer';

class Member extends Component {
  render() {
    return (
      <div>
        <p>I'm a member</p>
        <YtPlayer
          type="member"
          videoId="mv8UW58c5jg"
        />
      </div>
    );
  }
}
export default Member;
