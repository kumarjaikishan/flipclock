import { useEffect, useState, useRef, useCallback } from 'react';
import { Play, Pause, RotateCcw, Flag } from 'lucide-react';
import { FlipUnit, CubeUnit, ClockColon } from './components/ClockUnits';
import { checkFlipTime, checkCubeTime, resetCubeStateMap } from './utils/clockAnimations';
import { THEME_CLASSES } from './utils/themeClasses';

const splitMilliseconds = (totalMs) => {
  const clamped = Math.max(0, Math.floor(totalMs));
  const hours = Math.floor(clamped / 3600000);
  const minutes = Math.floor((clamped % 3600000) / 60000);
  const seconds = Math.floor((clamped % 60000) / 1000);
  const milliseconds = clamped % 1000;
  return { hours, minutes, seconds, milliseconds };
};

const formatLapTime = (ms) => {
  const { hours, minutes, seconds, milliseconds } = splitMilliseconds(ms);
  const hh = hours > 0 ? `${hours.toString().padStart(2, '0')}:` : '';
  const mm = minutes.toString().padStart(2, '0');
  const ss = seconds.toString().padStart(2, '0');
  const cs = Math.floor(milliseconds / 10).toString().padStart(2, '0');
  return `${hh}${mm}:${ss}.${cs}`;
};

const Timer = ({ clockType = 'flip', themeMode = 'classic' }) => {
  const styles = THEME_CLASSES[themeMode];
  const [elapsedMs, setElapsedMs] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [laps, setLaps] = useState([]);

  const accumulatedMsRef = useRef(0);
  const startedAtRef = useRef(0);
  const cubeStateRef = useRef({});
  const isRunningRef = useRef(isRunning);
  const elapsedRef = useRef(elapsedMs);

  useEffect(() => {
    isRunningRef.current = isRunning;
  }, [isRunning]);

  useEffect(() => {
    elapsedRef.current = elapsedMs;
  }, [elapsedMs]);

  const time = splitMilliseconds(elapsedMs);

  useEffect(() => {
    if (!isRunning) return;

    startedAtRef.current = performance.now();
    const interval = setInterval(() => {
      const now = performance.now();
      setElapsedMs(accumulatedMsRef.current + (now - startedAtRef.current));
    }, 16);

    return () => {
      accumulatedMsRef.current += performance.now() - startedAtRef.current;
      clearInterval(interval);
    };
  }, [isRunning]);

  useEffect(() => {
    if (clockType !== 'cube') {
      resetCubeStateMap(cubeStateRef.current);
    }
  }, [clockType]);

  useEffect(() => {
    if (clockType === 'cube') {
      checkCubeTime(cubeStateRef.current, time.hours, 'tm-hours');
      checkCubeTime(cubeStateRef.current, time.minutes, 'tm-min');
      checkCubeTime(cubeStateRef.current, time.seconds, 'tm-sec');
    } else {
      checkFlipTime(time.hours, document.querySelector('.tm-hours-1'), document.querySelector('.tm-hours-2'));
      checkFlipTime(time.minutes, document.querySelector('.tm-min-1'), document.querySelector('.tm-min-2'));
      checkFlipTime(time.seconds, document.querySelector('.tm-sec-1'), document.querySelector('.tm-sec-2'));
    }
  }, [time.hours, time.minutes, time.seconds, clockType]);

  const handleStartStop = useCallback(() => {
    setIsRunning((prev) => !prev);
  }, []);

  const handleReset = useCallback(() => {
    setIsRunning(false);
    accumulatedMsRef.current = 0;
    startedAtRef.current = 0;
    setElapsedMs(0);
    setLaps([]);
  }, []);

  const handleLap = useCallback(() => {
    const currentTotal = isRunningRef.current
      ? accumulatedMsRef.current + (performance.now() - startedAtRef.current)
      : elapsedRef.current;
    if (currentTotal <= 0) return;

    setLaps((prev) => {
      const prevTotal = prev.length > 0 ? prev[0].totalMs : 0;
      const splitMs = currentTotal - prevTotal;
      return [{ id: prev.length + 1, splitMs, totalMs: currentTotal }, ...prev];
    });
  }, []);

  // Keyboard shortcuts: Space (Start/Stop), L (Lap), R (Reset)
  useEffect(() => {
    const handleKeyDown = (e) => {
      const tag = e.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.code === 'Space' && tag !== 'BUTTON' && tag !== 'A') {
        e.preventDefault();
        handleStartStop();
      } else if (e.key === 'l' || e.key === 'L') {
        handleLap();
      } else if (e.key === 'r' || e.key === 'R') {
        handleReset();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleStartStop, handleLap, handleReset]);

  const formattedMs = Math.floor(time.milliseconds / 10).toString().padStart(2, '0');

  // Identify fastest & slowest lap splits when at least 2 laps are recorded
  const hasLapComparison = laps.length >= 2;
  const fastestSplit = hasLapComparison ? Math.min(...laps.map((l) => l.splitMs)) : null;
  const slowestSplit = hasLapComparison ? Math.max(...laps.map((l) => l.splitMs)) : null;

  return (
    <div className="flex flex-col items-center justify-center gap-4 md:gap-5 w-full max-w-4xl mx-auto py-2">
      {/* Title */}
      <div className="flex flex-col items-center gap-1 text-center">
        <h1 className={styles.title}>
          {clockType === 'cube' ? 'Cube' : 'Precision'}{' '}
          {themeMode === 'classic' ? (
            <span className="bg-gradient-to-r from-emerald-500 to-teal-500 bg-clip-text text-transparent">
              Stopwatch
            </span>
          ) : (
            <span className={`${styles.mutedText} font-medium`}>Stopwatch</span>
          )}
        </h1>
        <p className={styles.subtitle}>
          {clockType === 'cube'
            ? 'Accurate millisecond tracking with 3D rolling dice cubes'
            : 'Accurate millisecond tracking with responsive flip indicators'}
        </p>
      </div>

      {/* Main Clock Container */}
      <div className="relative py-2 sm:py-3 flex flex-col items-center justify-center gap-4 sm:gap-5">
        <div className="flex items-center gap-3 sm:gap-6 md:gap-8">
          {clockType === 'cube' ? (
            <>
              <CubeUnit label="Hours" unitClass="tm-hours" themeMode={themeMode} />
              <ClockColon isCube themeMode={themeMode} />
              <CubeUnit label="Minutes" unitClass="tm-min" themeMode={themeMode} />
              <ClockColon isCube themeMode={themeMode} />
              <CubeUnit label="Seconds" unitClass="tm-sec" themeMode={themeMode} />
            </>
          ) : (
            <>
              <FlipUnit label="Hours" unitClass="tm-hours" themeMode={themeMode} />
              <ClockColon themeMode={themeMode} />
              <FlipUnit label="Minutes" unitClass="tm-min" themeMode={themeMode} />
              <ClockColon themeMode={themeMode} />
              <FlipUnit label="Seconds" unitClass="tm-sec" themeMode={themeMode} />
            </>
          )}
        </div>

        {/* Milliseconds Counter */}
        <div className={styles.msBox}>
          <span className={styles.msLabel}>MS</span>
          <span className={styles.msValue}>{formattedMs}</span>
        </div>
      </div>

      {/* Control Buttons */}
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={handleStartStop}
          className={isRunning ? styles.btnStopTimer : styles.btnStartTimer}
        >
          {isRunning ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
          <span>{isRunning ? 'Stop' : 'Start'}</span>
        </button>

        <button
          type="button"
          onClick={handleLap}
          disabled={!isRunning && elapsedMs === 0}
          className={styles.btnLap}
        >
          <Flag className="w-4 h-4" />
          <span>Lap</span>
        </button>

        <button type="button" onClick={handleReset} className={styles.btnSecondary}>
          <RotateCcw className="w-4 h-4" />
          <span>Reset</span>
        </button>
      </div>

      {/* Lap Times List */}
      {laps.length > 0 && (
        <div className={styles.lapCard}>
          <div className={styles.lapInner}>
            {laps.map((lap, index) => {
              const isFastest = hasLapComparison && lap.splitMs === fastestSplit && fastestSplit !== slowestSplit;
              const isSlowest = hasLapComparison && lap.splitMs === slowestSplit && fastestSplit !== slowestSplit;
              const splitTone = isFastest
                ? 'text-emerald-600 dark:text-emerald-400 font-semibold'
                : isSlowest
                  ? 'text-rose-600 dark:text-rose-400 font-semibold'
                  : styles.lapSplit;

              return (
                <div
                  key={lap.id}
                  className={`${styles.lapRow} ${index > 0 && styles.lapRowDivider ? styles.lapRowDivider : ''}`}
                >
                  <span className={styles.lapId}>Lap {lap.id}</span>
                  <span className={splitTone}>+{formatLapTime(lap.splitMs)}</span>
                  <span className={styles.lapTotal}>{formatLapTime(lap.totalMs)}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Subtle Keyboard Shortcut Hint (desktop) */}
      <p className={`hidden sm:block text-[11px] font-mono ${styles.mutedText} opacity-75`}>
        Space: Start / Stop · L: Lap · R: Reset
      </p>
    </div>
  );
};

export default Timer;
