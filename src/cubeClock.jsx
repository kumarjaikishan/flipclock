import { useEffect, useRef } from 'react';
import { CubeUnit, ClockColon } from './components/ClockUnits';
import { rotateCube, checkCubeTime } from './utils/clockAnimations';
import { THEME_CLASSES } from './utils/themeClasses';

const CubeClock = ({ time, themeMode = 'classic', is24Hour = false, setIs24Hour }) => {
  const styles = THEME_CLASSES[themeMode];
  const cubeStateRef = useRef({});

  useEffect(() => {
    const stateMap = cubeStateRef.current;
    checkCubeTime(stateMap, time.hours, 'hours');
    checkCubeTime(stateMap, time.minutes, 'min');
    checkCubeTime(stateMap, time.seconds, 'sec');

    if (time.dayName) rotateCube(stateMap, 'cal-cube-day', time.dayName);
    if (time.monthName) rotateCube(stateMap, 'cal-cube-month', time.monthName);
    if (time.dayNumber) {
      rotateCube(stateMap, 'cal-cube-date-1', time.dayNumber[0]);
      rotateCube(stateMap, 'cal-cube-date-2', time.dayNumber[1]);
    }
    if (time.year) {
      const yrStr = time.year.toString().padStart(4, '0');
      rotateCube(stateMap, 'cal-cube-year-1', yrStr[0]);
      rotateCube(stateMap, 'cal-cube-year-2', yrStr[1]);
      rotateCube(stateMap, 'cal-cube-year-3', yrStr[2]);
      rotateCube(stateMap, 'cal-cube-year-4', yrStr[3]);
    }
  }, [time.hours, time.minutes, time.seconds, time.dayName, time.monthName, time.dayNumber, time.year]);

  return (
    <div className="flex flex-col items-center justify-center gap-5 md:gap-7 w-full max-w-4xl mx-auto py-2 sm:py-4">
      {/* 3D Dice Calendar Strip */}
      <div className={styles.tray} title={time.dateStr} aria-label={time.dateStr}>
        <div className="flex flex-col items-center gap-1.5">
          <span className={styles.pageLabel}>Day</span>
          <div className="cube-container cube-mini cube-wide cal-cube-day">
            <div className="cube-rotor">
              <div className="cube-face face-front"><span>{time.dayName || '---'}</span></div>
              <div className="cube-face face-top"><span>{time.dayName || '---'}</span></div>
              <div className="cube-face face-back"><span>{time.dayName || '---'}</span></div>
              <div className="cube-face face-bottom"><span>{time.dayName || '---'}</span></div>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center gap-1.5">
          <span className={styles.pageLabel}>Month</span>
          <div className="cube-container cube-mini cube-wide cal-cube-month">
            <div className="cube-rotor">
              <div className="cube-face face-front"><span>{time.monthName || '---'}</span></div>
              <div className="cube-face face-top"><span>{time.monthName || '---'}</span></div>
              <div className="cube-face face-back"><span>{time.monthName || '---'}</span></div>
              <div className="cube-face face-bottom"><span>{time.monthName || '---'}</span></div>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center gap-1.5">
          <span className={styles.pageLabel}>Date</span>
          <div className="flex items-center gap-1 sm:gap-1.5">
            {['cal-cube-date-1', 'cal-cube-date-2'].map((cls, idx) => (
              <div key={cls} className={`cube-container cube-mini ${cls}`}>
                <div className="cube-rotor">
                  <div className="cube-face face-front"><span>{(time.dayNumber || '00')[idx]}</span></div>
                  <div className="cube-face face-top"><span>{(time.dayNumber || '00')[idx]}</span></div>
                  <div className="cube-face face-back"><span>{(time.dayNumber || '00')[idx]}</span></div>
                  <div className="cube-face face-bottom"><span>{(time.dayNumber || '00')[idx]}</span></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col items-center gap-1.5">
          <span className={styles.pageLabel}>Year</span>
          <div className="flex items-center gap-1 sm:gap-1.5">
            {['cal-cube-year-1', 'cal-cube-year-2', 'cal-cube-year-3', 'cal-cube-year-4'].map((cls, idx) => (
              <div key={cls} className={`cube-container cube-mini ${cls}`}>
                <div className="cube-rotor">
                  <div className="cube-face face-front"><span>{(time.year || '2026')[idx]}</span></div>
                  <div className="cube-face face-top"><span>{(time.year || '2026')[idx]}</span></div>
                  <div className="cube-face face-back"><span>{(time.year || '2026')[idx]}</span></div>
                  <div className="cube-face face-bottom"><span>{(time.year || '2026')[idx]}</span></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Cube Clock Board */}
      <div className="relative py-2 sm:py-4 flex items-center justify-center">
        <div className="flex items-center gap-3 sm:gap-6 md:gap-8">
          <CubeUnit label="Hours" unitClass="hours" themeMode={themeMode} />
          <ClockColon isCube themeMode={themeMode} />
          <CubeUnit label="Minutes" unitClass="min" themeMode={themeMode} />
          <ClockColon isCube themeMode={themeMode} />
          <CubeUnit label="Seconds" unitClass="sec" themeMode={themeMode} />

          {time.period && (
            <div className="self-end pb-1 sm:pb-3 pl-1 sm:pl-2">
              <span className={styles.periodBadge}>{time.period}</span>
            </div>
          )}
        </div>
      </div>

      {/* 12H / 24H Format Toggle (lives with Live Clock so navbar never shifts) */}
      {setIs24Hour && (
        <button
          type="button"
          onClick={() => setIs24Hour((prev) => !prev)}
          title={is24Hour ? 'Switch to 12-hour format' : 'Switch to 24-hour format'}
          className={styles.formatToggle}
        >
          {is24Hour ? '24-Hour Format' : '12-Hour Format'}
        </button>
      )}
    </div>
  );
};

export default CubeClock;
