import React, { Component } from 'react';
import openSocket from 'socket.io-client';
import axios from 'axios';

const IFRAME_API_URL = 'https://www.youtube.com/iframe_api';
const API_URL = 'http://localhost:3000/api';
const socket = openSocket('http://localhost:8000');

class YtPlayer extends Component {
  constructor(props) {
    super(props);
    this.state = { currentTime: 0 };
    // set script tag
    const tag = document.createElement('script');
    tag.src = IFRAME_API_URL;
    const firstScriptTag = document.getElementsByTagName('script')[0];
    firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);
    // set player
    window['onYouTubeIframeAPIReady'] = (e) => {
      this.YT = window['YT'];
      // this.reframed = false;
      this.player = new window['YT'].Player('player', {
        videoId: props.videoId,
        playerVars: {
          controls: props.type === 'host' ? 1 : 0, // don't show controller when host
          disablekb: props.type === 'member' ? 1 : 0, // keyboard shorcut doesn't allowed when member
          fs: 0, // full screen option doesn't allowed
        },
        events: {
          'onStateChange': this.onPlayerStateChange.bind(this),
          'onError': this.onPlayerError.bind(this),
          'onReady': (e) => {
            // if (!this.reframed) {
            //   this.reframed = true;
            //   reframe(e.target.a);
            // }
          }
        }
      });
    };
    // get currentTime
    if (props.type === 'member') {
      axios.get(`${API_URL}/now`)
        .then((res) => {
          console.log(res.body);
          this.player.seekTo(res.body.time, false);
          if (res.body.status === 'ok') {
            this.player.playVideo();
          } else {
            this.player.pauseVideo();
          }
        })
        .catch(err => console.error(err));
    }
  }

  componentDidMount() {
    switch (this.props.type) {
      case 'host':
        this.interval = setInterval(() => this.sendCurrentTime(), 1000);
        break;
      case 'member':
        socket.on('stop', (currentTime) => this.pauseVideo(currentTime));
        socket.on('start', (currentTime) => this.startVideo(currentTime));
        break;
      default: console.error('invalid type');
    }
  }

  sendCurrentTime() {
    const currentTime = this.cleanTime();
    this.setState({ currentTime });
    socket.emit('timesync', currentTime);
  }

  cleanTime() {
    return Math.round(this.player.getCurrentTime());
  }

  componentWillUnmount() {
    if (this.props.type === 'host') {
      clearInterval(this.interval);
    }
  }

  pauseVideo(currentTime) {
    console.log('stopVideo()');
    this.player.seekTo(currentTime, false);
    this.player.pauseVideo();
    this.setState({ currentTime });
  }

  startVideo(currentTime) {
    console.log('startVideo()');
    this.player.seekTo(currentTime, false);
    this.player.playVideo();
    this.setState({ currentTime });
  }

  onPlayerStateChange(event) {
    if (this.props.type === 'member') {
      return;
    }
    console.log(event)
    switch (event.data) {
      case window['YT'].PlayerState.PLAYING:
        if (this.cleanTime() == 0) {
          console.log('started ' + this.cleanTime());
        } else {
          console.log('playing ' + this.cleanTime())
        };
        socket.emit('start', this.cleanTime());
        break;
      case window['YT'].PlayerState.PAUSED:
        if (this.player.getDuration() - this.player.getCurrentTime() != 0) {
          console.log('paused' + ' @ ' + this.cleanTime());
        };
        socket.emit('stop', this.cleanTime());
        break;
      case window['YT'].PlayerState.ENDED:
        console.log('ended ');
        socket.emit('stop', this.cleanTime());
        break;
    };
  }

  onPlayerError(event) {
    switch (event.data) {
      case 2:
        console.log('' + this.video)
        break;
      case 100:
        break;
      case 101 || 150:
        break;
    };
  }

  render() {
    const { currentTime } = this.state;
    return (
      <div>
        <p>{currentTime} seconds have past.</p>
        <div
          id="player"
          width="640px"
          height="390px"
        />
      </div>
    );
  }
}
export default YtPlayer;
