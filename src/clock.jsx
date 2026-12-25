import { useEffect, useState } from 'react';
import { FlipUnit, ClockColon } from './components/ClockUnits';
import { animateDigit, checkFlipTime } from './utils/clockAnimations';
import { THEME_CLASSES } from './utils/themeClasses';

const FlipClock = ({ externalTime, themeMode = 'classic', is24Hour = false, setIs24Hour }) => {
  const styles = THEME_CLASSES[themeMode];

  const [internalTime, setInternalTime] = useState(() => {
    const now = new Date();
    const hours = now.getHours();
    return {
      hours: hours % 12 || 12,
      minutes: now.getMinutes(),
      seconds: now.getSeconds(),
      period: hours >= 12 ? 'PM' : 'AM',
      dateStr: now.toLocaleDateString(undefined, {
        weekday: 'long',
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      }),
    };
  });

  useEffect(() => {
    if (externalTime) return;
    const interval = setInterval(() => {
      const now = new Date();
      const hours = now.getHours();
      setInternalTime({
        hours: hours % 12 || 12,
        minutes: now.getMinutes(),
        seconds: now.getSeconds(),
        period: hours >= 12 ? 'PM' : 'AM',
        dateStr: now.toLocaleDateString(undefined, {
          weekday: 'long',
          year: 'numeric',
          month: 'short',
          day: 'numeric',
        }),
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [externalTime]);

  const time = externalTime || internalTime;

  useEffect(() => {
    checkFlipTime(time.hours, document.querySelector('.hours-1'), document.querySelector('.hours-2'));
    checkFlipTime(time.minutes, document.querySelector('.min-1'), document.querySelector('.min-2'));
    checkFlipTime(time.seconds, document.querySelector('.sec-1'), document.querySelector('.sec-2'));

    const elDay = document.querySelector('.cal-day');
    const elMonth = document.querySelector('.cal-month');

    if (elDay && time.dayName) {
      const top = elDay.querySelector('.top');
      if (top && top.textContent !== time.dayName) animateDigit(elDay, time.dayName);
    }
    if (elMonth && time.monthName) {
      const top = elMonth.querySelector('.top');
      if (top && top.textContent !== time.monthName) animateDigit(elMonth, time.monthName);
    }
    if (time.dayNumber) {
      checkFlipTime(time.dayNumber, document.querySelector('.cal-date-1'), document.querySelector('.cal-date-2'));
    }
    if (time.year) {
      const yrStr = time.year.toString().padStart(4, '0');
      ['cal-year-1', 'cal-year-2', 'cal-year-3', 'cal-year-4'].forEach((cls, idx) => {
        const el = document.querySelector(`.${cls}`);
        if (el) {
          const top = el.querySelector('.top');
          if (top && top.textContent !== yrStr[idx]) animateDigit(el, yrStr[idx]);
        }
      });
    }
  }, [time]);

  return (
    <div className="flex flex-col items-center justify-center gap-5 md:gap-7 w-full max-w-4xl mx-auto py-2 sm:py-4">
      {/* Calendar Strip */}
      <div className={styles.tray} title={time.dateStr} aria-label={time.dateStr}>
        <div className="flex flex-col items-center gap-1.5">
          <span className={styles.pageLabel}>Day</span>
          <div className="flip-figure flip-mini flip-wide cal-day">
            <span className="top">{time.dayName || '---'}</span>
            <span className="top-back"><span>{time.dayName || '---'}</span></span>
            <span className="bottom"><span>{time.dayName || '---'}</span></span>
            <span className="bottom-back"><span>{time.dayName || '---'}</span></span>
          </div>
        </div>

        <div className="flex flex-col items-center gap-1.5">
          <span className={styles.pageLabel}>Month</span>
          <div className="flip-figure flip-mini flip-wide cal-month">
            <span className="top">{time.monthName || '---'}</span>
            <span className="top-back"><span>{time.monthName || '---'}</span></span>
            <span className="bottom"><span>{time.monthName || '---'}</span></span>
            <span className="bottom-back"><span>{time.monthName || '---'}</span></span>
          </div>
        </div>

        <div className="flex flex-col items-center gap-1.5">
          <span className={styles.pageLabel}>Date</span>
          <div className="flex items-center gap-1 sm:gap-1.5">
            {['cal-date-1', 'cal-date-2'].map((cls, idx) => (
              <div key={cls} className={`flip-figure flip-mini ${cls}`}>
                <span className="top">{(time.dayNumber || '00')[idx]}</span>
                <span className="top-back"><span>{(time.dayNumber || '00')[idx]}</span></span>
                <span className="bottom"><span>{(time.dayNumber || '00')[idx]}</span></span>
                <span className="bottom-back"><span>{(time.dayNumber || '00')[idx]}</span></span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col items-center gap-1.5">
          <span className={styles.pageLabel}>Year</span>
          <div className="flex items-center gap-1 sm:gap-1.5">
            {['cal-year-1', 'cal-year-2', 'cal-year-3', 'cal-year-4'].map((cls, idx) => (
              <div key={cls} className={`flip-figure flip-mini ${cls}`}>
                <span className="top">{(time.year || '2026')[idx]}</span>
                <span className="top-back"><span>{(time.year || '2026')[idx]}</span></span>
                <span className="bottom"><span>{(time.year || '2026')[idx]}</span></span>
                <span className="bottom-back"><span>{(time.year || '2026')[idx]}</span></span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Flip Clock Board */}
      <div className="relative py-2 sm:py-4 flex items-center justify-center">
        <div className="flex items-center gap-2 sm:gap-4 md:gap-6">
          <FlipUnit label="Hours" unitClass="hours" themeMode={themeMode} />
          <ClockColon themeMode={themeMode} />
          <FlipUnit label="Minutes" unitClass="min" themeMode={themeMode} />
          <ClockColon themeMode={themeMode} />
          <FlipUnit label="Seconds" unitClass="sec" themeMode={themeMode} />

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

export default FlipClock;
