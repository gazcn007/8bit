import {
  startTransition,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent,
  type ReactNode,
} from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  Bath,
  BedDouble,
  CookingPot,
  DoorOpen,
  Home as House,
  GlassWater,
  ShowerHead,
  Monitor,
  Piano,
  Sofa,
  Play,
  Pause,
  CloudRain,
  Moon,
  Sun,
  Sunrise,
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
import type { Action, createRoom, RoomEffect } from '../room/controller';
import type { MouseMode } from '../room/mouseLook';
import type { Destination } from '../room/scene';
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

const actions = {
  street: { name: 'Kowloon Walled City', icon: DoorOpen },
  home: { name: 'Return home', icon: House },
  bed: { name: 'Sleep', icon: BedDouble },
  drink: { name: 'Drink whiskey', icon: GlassWater },
  shower: { name: 'Take a shower', icon: ShowerHead },
};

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
  daylight: boolean;
  onWake: () => void;
  children: ReactNode;
}

function Home({ active: page, children, daylight, onWake }: RoomProps) {
  const navigate = useNavigate();
  const { state } = useLocation();
  const [mouseMode, setMouseMode] = useState<MouseMode>('free');
  const [dragging, setDragging] = useState(false);
  const looking = mouseMode === 'captured';
  const touch = useIsMobile() && !looking;
  const canvas = useRef<HTMLCanvasElement>(null);
  const room = useRef<ReturnType<typeof createRoom>>();
  const rain = useRef<AudioContext>();
  const background = useRef<HTMLAudioElement>(null);
  const music = useRef<HTMLAudioElement>(null);
  const [track, setTrack] = useState<'idle' | 'playing' | 'paused' | 'error'>('idle');
  const isPlaying = track === 'playing';
  const dialog = useRef<HTMLDialogElement>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'unavailable'>('loading');
  const [hover, setHover] = useState<Action>();
  const [outside, setOutside] = useState(false);
  const location = outside ? actions.street.name : 'Apartment 042';
  const [effect, setEffect] = useState<RoomEffect>();
  const [panel, setPanel] = useState<'menu' | 'arcade' | 'bed'>();
  const [sleeping, setSleeping] = useState(false);
  const modal = !!panel || sleeping;
  const [sound, setSound] = useState(false);
  const [full, setFull] = useState(!!document.fullscreenElement);
  const [viewingGallery, setViewingGallery] = useState(false);
  const active = page ?? (viewingGallery ? 'gallery' : undefined);
  const playing = active === 'game';
  const sleepAction = daylight ? 'Wake up at night' : 'Sleep until morning';
  const pianoAction = isPlaying ? 'Pause Drive' : track === 'error' ? 'Retry Drive' : 'Play Drive';
  const soundAction = sound ? 'Mute rain and Cyberpunk 2077' : 'Play rain and Cyberpunk 2077';

  const exit = useCallback(() => {
    if (active === 'gallery') return setViewingGallery(false);
    if (state?.fromRoom) navigate(-1);
    else navigate('/', { replace: true });
  }, [active, state, navigate]);

  function returnToRoom() {
    room.current?.resumeMouseLook();
    exit();
  }

  function launch(id: Destination) {
    // Keep the menu and the incoming page in one transition while it loads.
    startTransition(() => {
      setPanel(undefined);
      navigate('/' + id, { state: { fromRoom: true } });
    });
  }

  function pauseBackground() {
    background.current?.pause();
    void rain.current?.suspend();
  }

  const playBackground = useCallback(() => {
    const player = background.current;
    if (!player || !player.paused) return;
    music.current?.pause();
    if (player.error) player.load();
    player.volume = 0.3;
    if (typeof AudioContext !== 'undefined') {
      rain.current ??= rainSound();
      void rain.current.resume();
    }
    player.play().catch((err) => {
      if (err.name !== 'AbortError') {
        pauseBackground();
        setSound(false);
      }
    });
  }, []);

  function toggleBackground() {
    // Start both sources in the click event for mobile autoplay policies.
    if (sound) pauseBackground();
    else playBackground();
    setSound(!sound);
  }

  function toggleMusic() {
    const player = music.current;
    if (!player) return;
    if (!player.paused) return player.pause();
    pauseBackground();
    setSound(false);
    if (player.error) player.load();
    player.volume = 0.54;
    player.play().catch((err) => {
      if (err.name !== 'AbortError') setTrack('error');
    });
  }

  function open(id: Action) {
    if (id === 'street') return room.current?.enterStreet();
    if (id === 'home') return room.current?.returnHome();
    if (id === 'gallery') return setViewingGallery(true);
    if (id === 'bed') return setPanel('bed');
    if (id === 'drink' || id === 'shower') return room.current?.setEffect(id);
    if (id === 'piano') return toggleMusic();
    if (id === 'game' && Number(localStorage.getItem('gameCurrentLevel')) > 0) {
      setPanel('arcade');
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
        room.current = createRoom(
          canvas.current,
          art,
          music.current,
          (id) => activate.current(id),
          setHover,
          setMouseMode,
          () => setPanel('menu'),
          setEffect,
          setOutside
        );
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
      void rain.current?.close();
      rain.current = undefined;
    };
  }, []);

  useLayoutEffect(() => {
    if (status === 'ready') room.current?.setDaylight(daylight);
  }, [daylight, status]);

  useEffect(() => {
    if (active && document.activeElement === canvas.current) canvas.current?.blur();
    room.current?.setView(active, modal);
  }, [active, modal, status]);

  useEffect(() => {
    if (panel) dialog.current?.showModal();
    else dialog.current?.close();
  }, [panel]);

  useEffect(() => {
    if (mouseMode !== 'blocked') return;
    const timer = window.setTimeout(() => setMouseMode('free'), 5000);
    return () => window.clearTimeout(timer);
  }, [mouseMode]);

  useEffect(() => {
    if (!sleeping) return;
    const timer = window.setTimeout(() => {
      onWake();
      setSleeping(false);
    }, 400);
    return () => window.clearTimeout(timer);
  }, [sleeping, onWake]);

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
    if (playing) {
      music.current?.pause();
      pauseBackground();
    } else if (sound) playBackground();
  }, [playing, sound, playBackground]);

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
    // Release the dialog's focus trap before requesting pointer lock.
    dialog.current?.close();
    room.current?.resumeMouseLook();
    setPanel(undefined);
  }

  // Touch browsers can drop :active as soon as a finger starts to move.
  const touchGesture = {
    onTouchMove: () => setDragging(true),
    onTouchEnd: (event: React.TouchEvent) => {
      if (!event.touches.length) setDragging(false);
    },
    onTouchCancel: () => setDragging(false),
  };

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

  function prompt(id: Action) {
    if (id === 'bed' || id === 'drink' || id === 'shower' || id === 'street' || id === 'home') {
      const { name, icon: Icon } = actions[id];
      return (
        <button
          className="room-prompt interactive"
          aria-label={name}
          aria-haspopup={id === 'bed' ? 'dialog' : undefined}
          onClick={() => open(id)}
        >
          {!touch && <kbd>E</kbd>}
          <Icon size={18} />
          {name}
        </button>
      );
    }
    if (touch) {
      return id === 'piano' && (
        <button className="room-prompt interactive" onClick={toggleMusic}>
          {pianoAction}
        </button>
      );
    }
    return (
      <div className="room-prompt">
        <kbd>E</kbd>
        {id === 'piano' ? pianoAction : id === 'gallery' ? 'View photos' : sections[id].name}
      </div>
    );
  }

  return (
    <>
      <div
        className={`room room-${status}${active ? ' room-focused' : ''}${looking || dragging ? ' room-looking' : ''}`}
        aria-hidden={!!active}
      >
        <audio
          ref={music}
          src="/music/drive.mp3"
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
        <audio
          ref={background}
          src="/music/cyberpunk2077.mp3"
          preload="none"
          loop
          onPause={() => {
            if (!background.current?.paused) return;
            void rain.current?.suspend();
            if (!playing) setSound(false);
          }}
          onError={() => {
            pauseBackground();
            setSound(false);
          }}
        />
        <canvas
          ref={canvas}
          {...touchGesture}
          tabIndex={status === 'ready' && !active ? 0 : -1}
          aria-label={
            touch
              ? location + '. Drag to look around, use the joystick to walk and tap to interact.'
              : location + '. WASD to walk. Click for mouse look, Escape to release. Arrow keys to look, E to interact, M for menu, R to reset.'
          }
        />
        <span className="sr-only" role="status">
          {daylight ? 'Morning' : 'Night'} in {location}
        </span>
        {track !== 'idle' && (
          <button className="room-track" aria-label={pianoAction} onClick={toggleMusic}>
            {isPlaying ? <Pause size={15} fill="currentColor" /> : <Play size={15} fill="currentColor" />}
            {track === 'error' ? 'Retry Drive' : 'Drive'}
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
            <button title={soundAction} aria-pressed={sound} onClick={toggleBackground}>
              {sound ? <Volume2 /> : <VolumeX />}
            </button>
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
            <button aria-label="Menu" onClick={() => setPanel('menu')} aria-haspopup="dialog">
              <Menu />
              Menu
            </button>
          </div>
        </header>
        {status === 'ready' && (
          <>
            <div className={'room-aim' + (looking ? ' looking' : '') + (hover ? ' active' : '')} />
            {!touch && !looking && !dragging && !active && !modal && (
              <button
                className="room-look"
                title="Esc to release the mouse · M for menu"
                onClick={() => room.current?.startMouseLook()}
              >
                <Mouse size={21} aria-hidden="true" />
                {mouseMode === 'blocked' ? 'Retry mouse capture' : 'Click to look around'}
              </button>
            )}
            {hover && prompt(hover)}
            <span role="status" className="sr-only">
              {effect === 'drink' && 'Whiskey effect active. Take a shower or clear it in the menu.'}
              {effect === 'shower' && 'Refreshing shower. Vision restored.'}
            </span>
            {mouseMode === 'blocked' && !touch && !modal && (
              <div className="room-capture-error" role="status">
                Mouse capture unavailable. Use the arrow keys to look around.
              </div>
            )}
            <footer className="room-footer">
              <span className="room-location">
                {daylight ? <Sun size={19} /> : <CloudRain size={19} />}
                {location}
              </span>
              {touch ? (
                <>
                  <div
                    className="room-stick"
                    {...touchGesture}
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
                    <MousePointer2 size={17} /> Click or <kbd>E</kbd> to interact
                  </span>
                </div>
              )}
              <button title={outside ? 'Return home (R)' : 'Reset view (R)'} onClick={() => room.current?.reset()}>
                {outside ? <House size={17} /> : <RotateCcw size={16} />}
                <span>{outside ? 'Return home' : 'Reset view'}</span>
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
          onCancel={() => setPanel(undefined)}
          onClick={(e) => {
            if (e.currentTarget === e.target) closeDialog();
          }}
        >
          <div>
            <button title="Close" onClick={closeDialog}>
              <X size={20} />
            </button>
            <h2 id="room-dialog-title">
              {panel === 'bed' ? 'Sleep' : panel === 'arcade' ? 'Arcade' : 'Menu'}
            </h2>
            {panel === 'bed' ? (
              <>
                <button
                  onClick={() => {
                    closeDialog();
                    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) onWake();
                    else setSleeping(true);
                  }}
                >
                  {daylight ? <Moon size={20} /> : <Sunrise size={20} />}
                  {sleepAction}
                </button>
                <button onClick={closeDialog}>Stay awake</button>
              </>
            ) : panel === 'arcade' ? (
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
                {effect && (
                  <button
                    onClick={() => {
                      room.current?.setEffect();
                      closeDialog();
                    }}
                  >
                    <RotateCcw size={20} />
                    Clear visual effect
                  </button>
                )}
                {status === 'ready' && (
                  <button
                    onClick={() => {
                      open(outside ? 'home' : 'street');
                      closeDialog();
                    }}
                  >
                    {outside ? <House size={20} /> : <DoorOpen size={20} />}
                    {outside ? actions.home.name : actions.street.name}
                  </button>
                )}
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
        <div className={'room-sleep' + (sleeping ? ' asleep' : '')} aria-hidden="true" />
      </div>
      {playing && (
        <div className="room-arcade">
          <div className="room-display">{children}</div>
          {!touch && (
            <button className="room-exit" onClick={returnToRoom}>
              <kbd>Esc</kbd> Exit arcade
            </button>
          )}
        </div>
      )}
      {active && !playing && (
        <main className={'room-section room-section-' + active}>
          {active === 'gallery' ? <h2 className="sr-only">Travel photography</h2> : children}
          <button className="room-back" onClick={returnToRoom} aria-label="Zoom out to room">
            {touch ? <X size={16} /> : <kbd>Esc</kbd>} Zoom out
          </button>
        </main>
      )}
    </>
  );
}
export default Home;
