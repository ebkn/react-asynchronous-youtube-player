import * as axios from 'axios';
import * as React from 'react';
import * as io from 'socket.io-client';
import config from './config';

const socket = io.connect(config.SOCKET_URL);

interface Props {
  type: string;
  videoId: string;
}
interface State {
  currentTime: number;
}

class YtPlayer extends React.Component<Props, State> {
  private yt: any;
  private player: {
    pauseVideo: () => {},
    playVideo: () => {},
    seekTo: (time: number, bool: boolean) => {},
    getDuration: () => number,
    getCurrentTime: () => number,
  };
  private interval: any;

  constructor(props: Props) {
    super(props);
    this.state = { currentTime: 0 };
    // set script tag
    const tag = document.createElement('script');
    tag.src = config.IFRAME_API_URL;
    const firstScriptTag = document.getElementsByTagName('script')[0];
    firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);
    // set player
    window['onYouTubeIframeAPIReady'] = (_: any) => {
      this.yt = window['YT'];
      this.player = new window['YT'].Player('player', {
        events: {
          onError: this.onPlayerError.bind(this),
          onStateChange: this.onPlayerStateChange.bind(this),
        },
        playerVars: {
          controls: props.type === 'host' ? 1 : 0, // show controller
          disablekb: props.type === 'member' ? 1 : 0, // disable keyboard shorcut
          fs: 0, // full screen button
        },
        videoId: props.videoId,
      });
    };
    // get currentTime
    if (props.type === 'member') {
      axios.get(`${config.API_URL}/now`)
        .then((res: any) => {
          console.log(res.body);
          this.player.seekTo(res.body.time, false);
          if (res.body.status === 'ok') {
            this.player.playVideo();
          } else {
            this.player.pauseVideo();
          }
        })
        .catch((err: any) => console.error(err));
    }
  }

  public componentDidMount() {
    switch (this.props.type) {
      case 'host':
        this.interval = setInterval(() => this.sendCurrentTime(), 1000);
        break;
      case 'member':
        socket.on('stop', (currentTime: number) => this.pauseVideo(currentTime));
        socket.on('start', (currentTime: number) => this.startVideo(currentTime));
        break;
      default: console.error('invalid type');
    }
  }

  public componentWillUnmount() {
    if (this.props.type === 'host') {
      clearInterval(this.interval);
    }
  }

  public onPlayerStateChange(event: any) {
    if (this.props.type === 'member') {
      return;
    }
    console.log(event)
    switch (event.data) {
      case this.yt.PlayerState.PLAYING:
        if (this.cleanTime() === 0) {
          console.log('started ' + this.cleanTime());
        } else {
          console.log('playing ' + this.cleanTime())
        }
        socket.emit('start', this.cleanTime());
        break;
      case this.yt.PlayerState.PAUSED:
        if (this.player.getDuration() - this.player.getCurrentTime() !== 0) {
          console.log('paused' + ' @ ' + this.cleanTime());
        }
        socket.emit('stop', this.cleanTime());
        break;
      case this.yt.PlayerState.ENDED:
        console.log('ended ');
        socket.emit('stop', this.cleanTime());
        break;
    }
  }

  public onPlayerError(event: any) {
    switch (event.data) {
      case 2:
        console.log('' + this.player);
        break;
      case 100:
        break;
      case 101 || 150:
        break;
    }
  }

  public render() {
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

  private sendCurrentTime(): void {
    const currentTime = this.cleanTime();
    this.setState({ currentTime });
    socket.emit('timesync', currentTime);
  }

  private cleanTime(): number {
    return Math.round(this.player.getCurrentTime());
  }

  private pauseVideo(currentTime: number): void {
    console.log('stopVideo()');
    this.player.seekTo(currentTime, false);
    this.player.pauseVideo();
    this.setState({ currentTime });
  }

  private startVideo(currentTime: number): void {
    console.log('startVideo()');
    this.player.seekTo(currentTime, false);
    this.player.playVideo();
    this.setState({ currentTime });
  }
}
export default YtPlayer;
