import { useCallback, useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  Bath,
  BedDouble,
  CookingPot,
  Monitor,
  Piano,
  Sofa,
  Play,
  Pause,
  CloudRain,
  Gamepad2,
  Maximize,
  Menu,
  Minimize,
  Mouse,
  MousePointer2,
  Package,
  RotateCcw,
  TerminalSquare,
  User,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { createRoom } from '../room/controller';
import type { Destination, Interaction } from '../room/scene';
import afterHours from '../assets/audio/after-hours.m4a?url';
import { rainSound } from '../room/audio';
import { useIsMobile } from '../hooks/useIsMobile';
import '@fontsource/barlow-condensed/latin-900.css';
import '@fontsource/space-grotesk/latin-500.css';
import '@fontsource/space-grotesk/latin-700.css';
import '../room/room.css';

const sections = {
  game: { name: 'Play arcade', icon: Gamepad2 },
  about: { name: 'About me', icon: User },
  gadgets: { name: 'Gadgets', icon: Package },
  terminal: { name: 'Terminal', icon: TerminalSquare },
};

const places = [
  { name: 'Lounge', icon: Sofa },
  { name: 'Piano', icon: Piano },
  { name: 'Desk', icon: Monitor },
  { name: 'Kitchen', icon: CookingPot },
  { name: 'Bedroom', icon: BedDouble },
  { name: 'Bathroom', icon: Bath },
] as const;

function PixelMark() {
  return (
    <svg viewBox="0 0 13 11" fill="currentColor" aria-hidden="true">
      <path
        fillRule="evenodd"
        d="M2 0h1v1H2zm8 0h1v1h-1zM3 1h1v1H3zm6 0h1v1H9zM2 3h2V2h5v1h2v1h1v1h1v4h-2V7h-1v2H3V7H2v2H0V5h1V4h1zm1 1v2h2V4zm5 0v2h2V4zM3 9v1H2v1h3v-1H4V9zm6 0v1H8v1h3v-1h-1V9z"
      />
    </svg>
  );
}

interface RoomProps {
  active?: Destination;
  children: ReactNode;
}

function Home({ active, children }: RoomProps) {
  const navigate = useNavigate();
  const { state } = useLocation();
  const touch = useIsMobile();
  const canvas = useRef<HTMLCanvasElement>(null);
  const room = useRef<ReturnType<typeof createRoom>>();
  const audio = useRef<AudioContext>();
  const music = useRef<HTMLAudioElement>(null);
  const [track, setTrack] = useState<'idle' | 'playing' | 'paused' | 'error'>('idle');
  const isPlaying = track === 'playing';
  const dialog = useRef<HTMLDialogElement>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'unavailable'>('loading');
  const [hover, setHover] = useState<Interaction['id']>();
  const [menu, setMenu] = useState(false);
  const [resume, setResume] = useState(false);
  const [sound, setSound] = useState(false);
  const [full, setFull] = useState(!!document.fullscreenElement);
  const playing = active === 'game';
  const pianoAction = isPlaying ? 'Pause After Hours' : 'Play After Hours';

  const exit = useCallback(() => {
    if (state?.fromRoom) navigate(-1);
    else navigate('/', { replace: true });
  }, [state, navigate]);

  function launch(id: Destination) {
    setMenu(false);
    setResume(false);
    navigate('/' + id, { state: { fromRoom: true } });
  }

  function toggleMusic() {
    const player = music.current;
    if (!player) return;
    if (!player.paused) return player.pause();
    if (player.error) player.load();
    player.volume = 0.54;
    player.play().catch((err) => {
      if (err.name !== 'AbortError') setTrack('error');
    });
  }

  function open(id: Interaction['id']) {
    if (id === 'piano') return toggleMusic();
    if (id === 'game' && Number(localStorage.getItem('gameCurrentLevel')) > 0) {
      setMenu(false);
      setResume(true);
    } else launch(id);
  }
  const activate = useRef(open);
  activate.current = open;

  useEffect(() => {
    let live = true;
    async function init() {
      try {
        const { createRoom, loadArt } = await import('../room/controller');
        if (!live) return;
        const art = await loadArt();
        if (!live || !canvas.current || !music.current) return;
        room.current = createRoom(canvas.current, art, music.current, (id) => activate.current(id), setHover);
        setStatus('ready');
      } catch (error) {
        console.error('The 3D room could not load.', error);
        if (live) setStatus('unavailable');
      }
    }
    const change = () => setFull(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', change);
    init();
    return () => {
      live = false;
      document.removeEventListener('fullscreenchange', change);
      room.current?.dispose();
      audio.current?.close();
    };
  }, []);

  useEffect(() => {
    if (active && document.activeElement === canvas.current) canvas.current?.blur();
    room.current?.setView(active, menu || resume);
    if (menu || resume) dialog.current?.showModal();
    else dialog.current?.close();
  }, [active, menu, resume, status]);

  useEffect(() => {
    if (!active) return;
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.repeat || e.defaultPrevented) return;
      exit();
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [active, exit]);

  useEffect(() => {
    if (playing) music.current?.pause();
    if (playing || !sound) audio.current?.suspend();
    else audio.current?.resume();
  }, [playing, sound]);

  function stick(e: PointerEvent<HTMLDivElement>) {
    const pad = e.currentTarget;
    if (e.type === 'pointerdown') pad.setPointerCapture(e.pointerId);
    if (!pad.hasPointerCapture(e.pointerId) && e.type !== 'lostpointercapture') return;
    const rect = pad.getBoundingClientRect();
    const dx = e.clientX - rect.x - rect.width / 2,
      dy = e.clientY - rect.y - rect.height / 2;
    const scale = e.type === 'lostpointercapture' ? 0 : 1 / Math.max(30, Math.hypot(dx, dy));
    room.current?.move(dx * scale, dy * scale);
    pad.style.setProperty('--stick-x', dx * scale * 27 + 'px');
    pad.style.setProperty('--stick-y', dy * scale * 27 + 'px');
  }
  function closeDialog() {
    setMenu(false);
    setResume(false);
  }

  const links = (Object.keys(sections) as Destination[]).map((id) => {
    const { icon: Icon, name } = sections[id];
    return (
      <button key={id} onClick={() => open(id)}>
        <Icon size={20} />
        {name}
        <ArrowUpRight size={17} />
      </button>
    );
  });

  return (
    <>
      <div className={'room room-' + status + (active ? ' room-focused' : '')} aria-hidden={!!active}>
        <audio
          ref={music}
          src={afterHours}
          preload="none"
          loop
          onPlay={() => {
            setTrack('playing');
            room.current?.refreshMusic();
          }}
          onPause={() => {
            setTrack('paused');
            room.current?.refreshMusic();
          }}
          onError={() => setTrack('error')}
        />
        <canvas
          ref={canvas}
          tabIndex={status === 'ready' && !active ? 0 : -1}
          aria-label="Carl Liu’s 3D room. Use WASD to walk, drag or use arrow keys to look, E to interact, R to reset."
        />
        <div className="room-shade" />
        {track !== 'idle' && (
          <button className="room-track" aria-label={pianoAction} onClick={toggleMusic}>
            {isPlaying ? <Pause size={15} fill="currentColor" /> : <Play size={15} fill="currentColor" />}
            {track === 'error' ? 'Retry After Hours' : 'After Hours'}
          </button>
        )}
        <header className="room-header">
          <h1>
            <PixelMark />
            <span>
              Carl Liu<small>Software Engineer</small>
            </span>
          </h1>
          <div className="room-actions">
            {typeof AudioContext !== 'undefined' && (
              <button
                title={sound ? 'Mute rain' : 'Listen to rain'}
                aria-pressed={sound}
                onClick={() => {
                  audio.current ??= rainSound();
                  setSound(!sound);
                }}
              >
                {sound ? <Volume2 /> : <VolumeX />}
              </button>
            )}
            {document.fullscreenEnabled && (
              <button
                title={full ? 'Exit fullscreen' : 'Enter fullscreen'}
                onClick={() => {
                  if (document.fullscreenElement) document.exitFullscreen();
                  else document.documentElement.requestFullscreen();
                }}
              >
                {full ? <Minimize /> : <Maximize />}
              </button>
            )}
            <button aria-label="Menu" onClick={() => setMenu(true)} aria-haspopup="dialog">
              <Menu />
              Menu
            </button>
          </div>
        </header>
        {status === 'ready' && (
          <>
            <div className={'room-aim' + (hover ? ' active' : '')} />
            {hover && !touch && (
              <div className="room-prompt">
                <kbd>E</kbd>
                {hover === 'piano' ? pianoAction : hover === 'about' ? 'Zoom in · About me' : sections[hover].name}
              </div>
            )}
            {hover === 'piano' && touch && (
              <button className="room-prompt touch-piano" onClick={toggleMusic}>
                {pianoAction}
              </button>
            )}
            <footer className="room-footer">
              <span className="room-location">
                <CloudRain size={19} />
                Hong Kong
              </span>
              {touch ? (
                <>
                  <div
                    className="room-stick"
                    onPointerDown={stick}
                    onPointerMove={stick}
                    onLostPointerCapture={stick}
                  >
                    <i />
                  </div>
                  <span className="room-instructions">Drag to look · Tap to interact</span>
                </>
              ) : (
                <div className="room-instructions">
                  <span>
                    <span>
                      {['W', 'A', 'S', 'D'].map((k) => (
                        <kbd key={k}>{k}</kbd>
                      ))}
                    </span>{' '}
                    Move
                  </span>
                  <span>
                    <Mouse size={18} /> Drag to look
                  </span>
                  <span>
                    <MousePointer2 size={17} /> Click or <kbd>E</kbd> to interact
                  </span>
                </div>
              )}
              <button title="Reset view (R)" onClick={() => room.current?.reset()}>
                <RotateCcw size={16} />
                <span>Reset view</span>
              </button>
            </footer>
          </>
        )}
        {status === 'loading' && (
          <div className="room-loading" role="status">
            <PixelMark />
            Loading room…
          </div>
        )}
        {status === 'unavailable' && (
          <div className="room-panel fallback">
            <h2>Explore the site</h2>
            <p>The 3D room is unavailable in this browser.</p>
            {links}
          </div>
        )}
        <dialog
          className="room-panel"
          aria-labelledby="room-dialog-title"
          ref={dialog}
          onCancel={closeDialog}
          onClick={(e) => {
            if (e.currentTarget === e.target) closeDialog();
          }}
        >
          <div>
            <button title="Close" onClick={closeDialog}>
              <X size={20} />
            </button>
            <h2 id="room-dialog-title">{resume ? 'Arcade' : 'Menu'}</h2>
            {resume ? (
              <>
                <button onClick={() => launch('game')}>
                  <Gamepad2 size={20} />
                  Continue game
                </button>
                <button
                  onClick={() => {
                    localStorage.removeItem('gameCurrentLevel');
                    launch('game');
                  }}
                >
                  <RotateCcw size={20} />
                  Start over
                </button>
              </>
            ) : (
              <>
                {links}
                {status === 'ready' && (
                  <div className="room-places">
                    <h3>Explore the apartment</h3>
                    {places.map(({ name, icon: Icon }) => (
                      <button
                        key={name}
                        onClick={() => {
                          if (name === 'Lounge') room.current?.reset();
                          else room.current?.visit(name);
                          closeDialog();
                        }}
                      >
                        <Icon size={18} />
                        {name}
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </dialog>
      </div>
      {playing && (
        <div className="room-arcade">
          <div className="room-display">{children}</div>
          {!touch && (
            <button className="room-exit" onClick={exit}>
              <kbd>Esc</kbd> Exit arcade
            </button>
          )}
        </div>
      )}
      {active && !playing && (
        <main className={'room-section room-section-' + active}>
          {children}
          <button className="room-back" onClick={exit} aria-label="Zoom out to room">
            {touch ? <X size={16} /> : <kbd>Esc</kbd>} Zoom out
          </button>
        </main>
      )}
    </>
  );
}
export default Home;
