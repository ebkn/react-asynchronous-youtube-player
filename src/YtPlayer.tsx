import axios from 'axios';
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
declare var window: {
  YT: any, // TODO: set correct type
  onYouTubeIframeAPIReady: () => void,
};

class YtPlayer extends React.Component<Props, State> {
  private yt: any; // TODO: set correct type
  private player: any; // TODO: set correct type
  private interval: any;

  constructor(props: Props) {
    super(props);
    this.state = { currentTime: 0 };
    // set player
    window.onYouTubeIframeAPIReady = () => {
      this.yt = window.YT;
      this.player = new window.YT.Player('player', {
        events: {
          onError: this.onPlayerError.bind(this),
          onStateChange: this.onPlayerStateChange.bind(this),
        },
        playerVars: {
          controls: props.type === 'host' ? 1 : 0, // show controller
          disablekb: 1, // disable keyboard shorcut
          fs: 0, // not show full screen button
          iv_load_policy: 3, // not show annotation
          modestbranding: 1, // not show youtube logo in control bar
        },
        videoId: props.videoId,
      });
    };
    // get currentTime
    if (props.type === 'member') {
      axios.get(`${config.API_URL}/now`)
        .then((res: any) => {
          /* console.log(res.body); */
          this.player.seekTo(res.body.time, false);
          if (res.body.status === 'ok') {
            this.player.playVideo();
          } else {
            this.player.pauseVideo();
          }
        })
        .catch(() => {
          /* console.error(err); */
        });
    }
  }

  public componentDidMount() {
    switch (this.props.type) {
      case 'host':
        this.interval = setInterval(() => this.sendCurrentTime(), 1000);
        break;
      case 'member':
        socket.on('stop', (data: {time: number, playing: boolean}) => {
          this.pauseVideo(data.time);
        });
        socket.on('start', (data: {time: number, playing: boolean}) => {
          this.playVideo(data.time);
        });
        break;
      default:
        /* console.error('invalid type'); */
    }
  }

  public componentWillUnmount() {
    if (this.props.type === 'host') {
      clearInterval(this.interval);
    }
  }

  public onPlayerStateChange(event: any) { // TODO: set correct type
    if (this.props.type === 'member') {
      return;
    }
    /* console.log(event); */
    switch (event.data) {
      case this.yt.PlayerState.PLAYING:
        if (this.cleanTime() === 0) {
          /* console.log('started ' + this.cleanTime()); */
        } else {
          /* console.log('playing ' + this.cleanTime()); */
        }
        socket.emit('start', this.cleanTime());
        break;
      case this.yt.PlayerState.PAUSED:
        if (this.player.getDuration() - this.player.getCurrentTime() !== 0) {
          /* console.log('paused' + ' @ ' + this.cleanTime()); */
        }
        socket.emit('stop', this.cleanTime());
        break;
      case this.yt.PlayerState.ENDED:
        /* console.log('ended '); */
        socket.emit('stop', this.cleanTime());
        break;
    }
  }

  public onPlayerError(event: any) {
    switch (event.data) {
      case 2:
        /* console.log('' + this.player); */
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
        <div id="player" />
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

  private pauseVideo(time: number): void {
    const currentTime = Math.round(time);
    // console.log('stopVideo()');
    // console.log(time);
    this.player.seekTo(currentTime, true);
    this.player.pauseVideo();
    this.setState({ currentTime });
  }

  private playVideo(time: number): void {
    const currentTime = Math.round(time);
    // console.log('playVideo()');
    // console.log(time);
    this.player.seekTo(currentTime, true);
    this.player.playVideo();
    this.setState({ currentTime });
  }
}
export default YtPlayer;
