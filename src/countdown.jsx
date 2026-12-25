import { useEffect, useState, useRef, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Play, Pause, RotateCcw, Sparkles, Bell } from 'lucide-react';
import { FlipUnit, CubeUnit, ClockColon } from './components/ClockUnits';
import { checkFlipTime, checkCubeTime, resetCubeStateMap } from './utils/clockAnimations';
import { THEME_CLASSES } from './utils/themeClasses';

const clampInt = (val, min, max) => {
  const num = parseInt(val, 10);
  if (Number.isNaN(num)) return min;
  return Math.min(max, Math.max(min, num));
};

const playCompletionChime = () => {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.14);
      gain.gain.setValueAtTime(0.12, now + i * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.14 + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.14);
      osc.stop(now + i * 0.14 + 0.36);
    });
  } catch {
    // Ignore audio errors if blocked by browser autoplay policy
  }
};

const FlipCountdown = ({ clockType = 'flip', themeMode = 'classic' }) => {
  const styles = THEME_CLASSES[themeMode];
  const location = useLocation();
  const navigate = useNavigate();

  const [initial] = useState(() => {
    const queryParams = new URLSearchParams(location.search);
    const hasAny = queryParams.has('hh') || queryParams.has('mm') || queryParams.has('ss');
    return {
      h: clampInt(queryParams.get('hh'), 0, 99),
      m: hasAny ? clampInt(queryParams.get('mm'), 0, 59) : 5,
      s: clampInt(queryParams.get('ss'), 0, 59),
    };
  });

  const [inputH, setInputH] = useState(initial.h);
  const [inputM, setInputM] = useState(initial.m);
  const [inputS, setInputS] = useState(initial.s);
  // Keep string drafts so users can freely clear and retype digits
  const [draft, setDraft] = useState({
    h: String(initial.h),
    m: String(initial.m),
    s: String(initial.s),
  });

  const [remainingSeconds, setRemainingSeconds] = useState(
    () => initial.h * 3600 + initial.m * 60 + initial.s
  );
  const remainingRef = useRef(remainingSeconds);

  const time = {
    hours: Math.floor(remainingSeconds / 3600),
    minutes: Math.floor((remainingSeconds % 3600) / 60),
    seconds: remainingSeconds % 60,
  };

  const [isRunning, setIsRunning] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);

  const cubeStateRef = useRef({});

  const presets = [
    { label: '1 Min', h: 0, m: 1, s: 0 },
    { label: '5 Mins', h: 0, m: 5, s: 0 },
    { label: '15 Mins', h: 0, m: 15, s: 0 },
    { label: '25m Pomodoro', h: 0, m: 25, s: 0 },
    { label: '1 Hour', h: 1, m: 0, s: 0 },
  ];

  const applyTime = useCallback(
    (h, m, s) => {
      const total = h * 3600 + m * 60 + s;
      setIsRunning(false);
      setIsCompleted(false);
      setInputH(h);
      setInputM(m);
      setInputS(s);
      setDraft({ h: String(h), m: String(m), s: String(s) });
      remainingRef.current = total;
      setRemainingSeconds(total);
      navigate(`/countdown?hh=${h}&mm=${m}&ss=${s}`, { replace: true });
    },
    [navigate]
  );

  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      const next = remainingRef.current - 1;
      if (next <= 0) {
        remainingRef.current = 0;
        setRemainingSeconds(0);
        setIsRunning(false);
        setIsCompleted(true);
        playCompletionChime();
        clearInterval(interval);
      } else {
        remainingRef.current = next;
        setRemainingSeconds(next);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [isRunning]);

  useEffect(() => {
    if (clockType !== 'cube') {
      resetCubeStateMap(cubeStateRef.current);
    }
  }, [clockType]);

  useEffect(() => {
    if (clockType === 'cube') {
      checkCubeTime(cubeStateRef.current, time.hours, 'cd-hours');
      checkCubeTime(cubeStateRef.current, time.minutes, 'cd-min');
      checkCubeTime(cubeStateRef.current, time.seconds, 'cd-sec');
    } else {
      checkFlipTime(time.hours, document.querySelector('.cd-hours-1'), document.querySelector('.cd-hours-2'));
      checkFlipTime(time.minutes, document.querySelector('.cd-min-1'), document.querySelector('.cd-min-2'));
      checkFlipTime(time.seconds, document.querySelector('.cd-sec-1'), document.querySelector('.cd-sec-2'));
    }
  }, [time.hours, time.minutes, time.seconds, clockType]);

  const isZero = time.hours === 0 && time.minutes === 0 && time.seconds === 0;

  const handleToggleRun = useCallback(() => {
    if (!isRunning && remainingRef.current === 0) {
      return;
    }
    setIsCompleted(false);
    setIsRunning((prev) => !prev);
  }, [isRunning]);

  const handleReset = useCallback(() => {
    const total = inputH * 3600 + inputM * 60 + inputS;
    setIsRunning(false);
    setIsCompleted(false);
    remainingRef.current = total;
    setRemainingSeconds(total);
  }, [inputH, inputM, inputS]);

  // Keyboard shortcuts: Space (Start/Pause), R (Reset)
  useEffect(() => {
    const handleKeyDown = (e) => {
      const tag = e.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.code === 'Space' && tag !== 'BUTTON' && tag !== 'A') {
        e.preventDefault();
        handleToggleRun();
      } else if (e.key === 'r' || e.key === 'R') {
        handleReset();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleToggleRun, handleReset]);

  const handleInputChange = (field, max, rawVal) => {
    if (isRunning) return;
    if (rawVal === '') {
      setDraft((prev) => ({ ...prev, [field]: '' }));
      return;
    }
    const clamped = clampInt(rawVal, 0, max);
    const nextH = field === 'h' ? clamped : inputH;
    const nextM = field === 'm' ? clamped : inputM;
    const nextS = field === 's' ? clamped : inputS;
    applyTime(nextH, nextM, nextS);
  };

  const handleInputBlur = (field, max) => {
    const clamped = clampInt(draft[field], 0, max);
    const nextH = field === 'h' ? clamped : inputH;
    const nextM = field === 'm' ? clamped : inputM;
    const nextS = field === 's' ? clamped : inputS;
    applyTime(nextH, nextM, nextS);
  };

  return (
    <div className="flex flex-col items-center justify-center gap-4 md:gap-5 w-full max-w-4xl mx-auto py-2">
      {/* Title */}
      <div className="flex flex-col items-center gap-1 text-center">
        <h1 className={styles.title}>
          {clockType === 'cube' ? 'Cube' : 'Flip'}{' '}
          {themeMode === 'classic' ? (
            <span className="bg-gradient-to-r from-indigo-500 to-cyan-500 bg-clip-text text-transparent">
              Countdown
            </span>
          ) : (
            <span className={`${styles.mutedText} font-medium`}>Countdown</span>
          )}
        </h1>
        <p className={styles.subtitle}>
          {clockType === 'cube'
            ? 'Set timer and watch each 3D dice cube tumble'
            : 'Set timer and watch each flap fold in 3D'}
        </p>
      </div>

      {/* Completion Alert */}
      {isCompleted && (
        <div role="status" className={styles.completedBanner}>
          <Bell className="w-4 h-4" />
          <span>Countdown finished!</span>
        </div>
      )}

      {/* Board Container */}
      <div className="relative py-2 sm:py-3 flex items-center justify-center">
        <div className="flex items-center gap-3 sm:gap-6 md:gap-8">
          {clockType === 'cube' ? (
            <>
              <CubeUnit label="Hours" unitClass="cd-hours" themeMode={themeMode} />
              <ClockColon isCube themeMode={themeMode} />
              <CubeUnit label="Minutes" unitClass="cd-min" themeMode={themeMode} />
              <ClockColon isCube themeMode={themeMode} />
              <CubeUnit label="Seconds" unitClass="cd-sec" themeMode={themeMode} />
            </>
          ) : (
            <>
              <FlipUnit label="Hours" unitClass="cd-hours" themeMode={themeMode} />
              <ClockColon themeMode={themeMode} />
              <FlipUnit label="Minutes" unitClass="cd-min" themeMode={themeMode} />
              <ClockColon themeMode={themeMode} />
              <FlipUnit label="Seconds" unitClass="cd-sec" themeMode={themeMode} />
            </>
          )}
        </div>
      </div>

      {/* Custom Time Inputs */}
      <div className={styles.inputBar}>
        {[
          { id: 'h', label: 'HR', max: 99 },
          { id: 'm', label: 'MIN', max: 59 },
          { id: 's', label: 'SEC', max: 59 },
        ].map((unit) => (
          <label key={unit.id} className={styles.inputLabel}>
            <span className={themeMode === 'classic' ? 'font-display tracking-wider' : 'tracking-wider'}>
              {unit.label}
            </span>
            <input
              type="number"
              inputMode="numeric"
              min={0}
              max={unit.max}
              disabled={isRunning}
              value={draft[unit.id]}
              onFocus={(e) => e.target.select()}
              onChange={(e) => handleInputChange(unit.id, unit.max, e.target.value)}
              onBlur={() => handleInputBlur(unit.id, unit.max)}
              className={styles.input}
            />
          </label>
        ))}
      </div>

      {/* Action Controls */}
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={handleToggleRun}
          disabled={!isRunning && isZero}
          className={isRunning ? styles.btnPauseCountdown : styles.btnStartCountdown}
        >
          {isRunning ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
          <span>{isRunning ? 'Pause' : 'Start Countdown'}</span>
        </button>

        <button type="button" onClick={handleReset} className={styles.btnSecondary}>
          <RotateCcw className="w-4 h-4" />
          <span>Reset</span>
        </button>
      </div>

      {/* Quick Presets */}
      <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
        {themeMode === 'classic' ? (
          <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 flex items-center gap-1 mr-1">
            <Sparkles className="w-3.5 h-3.5 text-indigo-500" /> Presets:
          </span>
        ) : (
          <span className={`text-xs font-semibold uppercase tracking-wider mr-1 ${styles.mutedText}`}>
            Presets
          </span>
        )}
        {presets.map((p) => {
          const isActive = inputH === p.h && inputM === p.m && inputS === p.s;
          return (
            <button
              key={p.label}
              type="button"
              onClick={() => applyTime(p.h, p.m, p.s)}
              className={isActive ? styles.presetActive : styles.preset}
            >
              {p.label}
            </button>
          );
        })}
      </div>

      {/* Subtle Keyboard Shortcut Hint (desktop) */}
      <p className={`hidden sm:block text-[11px] font-mono ${styles.mutedText} opacity-75`}>
        Space: Start / Pause · R: Reset
      </p>
    </div>
  );
};

export default FlipCountdown;
