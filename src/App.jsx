import { useState, useEffect, useCallback } from 'react';
import { Routes, Route } from 'react-router-dom';
import FlipCountdown from './countdown';
import Flipclock from './clock';
import CubeClock from './cubeClock';
import Navbar from './navbar';
import Timer from './timer';
import { getThemeMode } from './utils/themeClasses';

const STORAGE_KEYS = {
  theme: 'fc_theme',
  cardTheme: 'fc_light_theme',
  clockType: 'fc_clock_type',
  hourFormat: 'fc_hour_format',
};

const VALID_CARD_THEMES = ['slate', 'wood', 'indigo', 'amber', 'emerald', 'neu', 'glass', 'clay'];
const STYLE_MODE_CLASSES = ['theme-neu', 'theme-glass', 'theme-clay'];

const META_THEME_COLORS = {
  classic: { light: '#ffffff', dark: '#0b0f19' },
  neu: { light: '#e0e5ec', dark: '#262a30' },
  glass: { light: '#e2eefb', dark: '#0b1120' },
  clay: { light: '#e9eef6', dark: '#232836' },
};

const safeGetStorage = (key, fallback = null) => {
  try {
    const val = localStorage.getItem(key);
    return val !== null ? val : fallback;
  } catch {
    return fallback;
  }
};

const safeSetStorage = (key, value) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Ignore storage errors (private mode / quota exceeded)
  }
};

function App() {
  const [theme, setTheme] = useState(() => {
    const saved = safeGetStorage(STORAGE_KEYS.theme);
    if (saved === 'dark' || saved === 'light') return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  // Main/default theme is 'slate' (Classic). Additional themes: 'wood', 'indigo', 'amber', 'emerald', 'neu', 'glass', 'clay'
  const [lightTheme, setLightTheme] = useState(() => {
    const saved = safeGetStorage(STORAGE_KEYS.cardTheme, 'slate');
    return VALID_CARD_THEMES.includes(saved) ? saved : 'slate';
  });

  // Choose clock display type: 'flip' (classic split-flap) or 'cube' (3D rolling dice)
  const [clockType, setClockType] = useState(() => {
    const saved = safeGetStorage(STORAGE_KEYS.clockType, 'flip');
    return saved === 'cube' ? 'cube' : 'flip';
  });

  // 12-hour vs 24-hour format for Live Clock
  const [is24Hour, setIs24Hour] = useState(() => {
    return safeGetStorage(STORAGE_KEYS.hourFormat) === '24';
  });

  const themeMode = getThemeMode(lightTheme);

  const formatTimeObj = useCallback((now, use24Hour) => {
    const rawHours = now.getHours();
    const period = use24Hour ? null : (rawHours >= 12 ? 'PM' : 'AM');
    const adjustedHours = use24Hour ? rawHours : (rawHours % 12 || 12);

    const weekdayShort = now.toLocaleDateString(undefined, { weekday: 'short' }).toUpperCase();
    const monthShort = now.toLocaleDateString(undefined, { month: 'short' }).toUpperCase();
    const dayNum = now.getDate().toString().padStart(2, '0');
    const yearNum = now.getFullYear().toString();

    return {
      hours: adjustedHours,
      minutes: now.getMinutes(),
      seconds: now.getSeconds(),
      period,
      dayName: weekdayShort,
      monthName: monthShort,
      dayNumber: dayNum,
      year: yearNum,
      dateStr: now.toLocaleDateString(undefined, {
        weekday: 'long',
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      }),
    };
  }, []);

  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const interval = setInterval(() => {
      setNow(new Date());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Cross-tab localStorage sync for every user choice
  useEffect(() => {
    const handleStorage = (e) => {
      if (e.key === STORAGE_KEYS.theme && (e.newValue === 'light' || e.newValue === 'dark')) {
        setTheme(e.newValue);
      } else if (e.key === STORAGE_KEYS.cardTheme && e.newValue && VALID_CARD_THEMES.includes(e.newValue)) {
        setLightTheme(e.newValue);
      } else if (e.key === STORAGE_KEYS.clockType && (e.newValue === 'flip' || e.newValue === 'cube')) {
        setClockType(e.newValue);
      } else if (e.key === STORAGE_KEYS.hourFormat && (e.newValue === '12' || e.newValue === '24')) {
        setIs24Hour(e.newValue === '24');
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const currentTime = formatTimeObj(now, is24Hour);

  useEffect(() => {
    safeSetStorage(STORAGE_KEYS.theme, theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light');
    }
  }, [theme]);

  useEffect(() => {
    safeSetStorage(STORAGE_KEYS.cardTheme, lightTheme);
    STYLE_MODE_CLASSES.forEach((cls) => document.documentElement.classList.remove(cls));
    if (themeMode !== 'classic') {
      document.documentElement.classList.add(`theme-${themeMode}`);
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', META_THEME_COLORS[themeMode][theme]);
    }
  }, [lightTheme, themeMode, theme]);

  useEffect(() => {
    safeSetStorage(STORAGE_KEYS.clockType, clockType);
  }, [clockType]);

  useEffect(() => {
    safeSetStorage(STORAGE_KEYS.hourFormat, is24Hour ? '24' : '12');
  }, [is24Hour]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Classic color themes apply in light mode; neu/glass/clay apply via html.theme-* in both light & dark modes
  const activeThemeClass =
    theme === 'dark' || themeMode !== 'classic' || lightTheme === 'slate'
      ? ''
      : `theme-${lightTheme}`;

  const rootBgClass =
    themeMode === 'neu'
      ? 'neu-body'
      : themeMode === 'glass'
        ? 'glass-body'
        : themeMode === 'clay'
          ? 'clay-body'
          : theme === 'dark'
            ? 'bg-[#0b0f19] text-slate-100'
            : 'bg-[#ffffff] text-slate-800';

  return (
    <div
      className={`min-h-dvh w-full flex flex-col font-sans transition-colors duration-500 relative overflow-x-clip ${activeThemeClass} ${rootBgClass}`}
    >
      {/* Dynamic ambient backdrop illumination (main classic theme only) */}
      {themeMode === 'classic' && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {theme === 'dark' ? (
            <>
              <div className="absolute top-[45%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[350px] rounded-full bg-indigo-600/15 blur-[100px]" />
              <div className="absolute top-[25%] left-1/4 w-[400px] h-[300px] rounded-full bg-cyan-500/10 blur-[90px]" />
              <div className="absolute top-[55%] right-1/4 w-[400px] h-[300px] rounded-full bg-purple-600/10 blur-[90px]" />
            </>
          ) : (
            <>
              <div className="absolute top-[45%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[750px] h-[400px] rounded-full bg-indigo-50/80 blur-[120px]" />
              <div className="absolute top-[20%] left-1/5 w-[450px] h-[350px] rounded-full bg-slate-50 blur-[100px]" />
            </>
          )}

          {/* Subtle dot grid texture */}
          <div
            className="absolute inset-0 opacity-[0.03] dark:opacity-[0.05]"
            style={{
              backgroundImage: `radial-gradient(circle, currentColor 1px, transparent 1px)`,
              backgroundSize: '24px 24px',
            }}
          />
        </div>
      )}

      {/* Atmospheric refracting shapes for Glassmorphism backdrop depth */}
      {themeMode === 'glass' && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {theme === 'dark' ? (
            <>
              <div className="absolute -top-24 left-[12%] w-[480px] h-[480px] rounded-full bg-sky-500/20 blur-[110px]" />
              <div className="absolute top-[35%] right-[10%] w-[460px] h-[460px] rounded-full bg-cyan-400/15 blur-[120px]" />
              <div className="absolute -bottom-32 left-[38%] w-[520px] h-[420px] rounded-full bg-blue-600/20 blur-[120px]" />
            </>
          ) : (
            <>
              <div className="absolute -top-20 left-[10%] w-[460px] h-[460px] rounded-full bg-sky-300/45 blur-[100px]" />
              <div className="absolute top-[30%] right-[12%] w-[420px] h-[420px] rounded-full bg-cyan-200/50 blur-[100px]" />
              <div className="absolute -bottom-24 left-[36%] w-[500px] h-[400px] rounded-full bg-blue-200/45 blur-[110px]" />
            </>
          )}
        </div>
      )}

      <Navbar
        theme={theme}
        toggleTheme={toggleTheme}
        lightTheme={lightTheme}
        setLightTheme={setLightTheme}
        clockType={clockType}
        setClockType={setClockType}
        themeMode={themeMode}
      />

      <main className="flex-1 flex items-center justify-center pt-[68px] sm:pt-[74px] pb-4 sm:pb-6 px-4 z-10">
        <Routes>
          <Route
            path="/"
            element={
              clockType === 'cube'
                ? (
                  <CubeClock
                    time={currentTime}
                    themeMode={themeMode}
                    is24Hour={is24Hour}
                    setIs24Hour={setIs24Hour}
                  />
                )
                : (
                  <Flipclock
                    externalTime={currentTime}
                    themeMode={themeMode}
                    is24Hour={is24Hour}
                    setIs24Hour={setIs24Hour}
                  />
                )
            }
          />
          <Route path="/countdown" element={<FlipCountdown clockType={clockType} themeMode={themeMode} />} />
          <Route path="/timer" element={<Timer clockType={clockType} themeMode={themeMode} />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
