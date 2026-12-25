import { useState, useEffect, useRef } from 'react';
import { NavLink } from 'react-router-dom';
import {
  Clock,
  Hourglass,
  Timer as TimerIcon,
  Sun,
  Moon,
  Box,
  Layers,
  ChevronDown,
  Check,
} from 'lucide-react';

const HEADER_STYLES = {
  classic: (theme) =>
    `fixed top-0 left-0 right-0 z-50 flex items-center justify-between gap-2 px-3 sm:px-6 lg:px-8 py-2.5 backdrop-blur-md border-b shadow-sm transition-colors duration-300 ${
      theme === 'dark' ? 'bg-slate-900/95 border-slate-800' : 'bg-white/95 border-slate-200'
    }`,
  neu: () => 'neu-header fixed top-0 left-0 right-0 z-50 flex items-center justify-between gap-2 px-3 sm:px-6 lg:px-8 py-2.5 sm:py-3',
  glass: () => 'glass-header fixed top-0 left-0 right-0 z-50 flex items-center justify-between gap-2 px-3 sm:px-6 lg:px-8 py-2.5 sm:py-3',
  clay: () => 'clay-header fixed top-0 left-0 right-0 z-50 flex items-center justify-between gap-2 px-3 sm:px-6 lg:px-8 py-2.5 sm:py-3',
};

const TROUGH_STYLES = {
  classic: (theme) =>
    `flex items-center gap-0.5 sm:gap-1 p-0.5 sm:p-1 rounded-xl border shrink-0 ${
      theme === 'dark' ? 'bg-slate-800/90 border-slate-700' : 'bg-slate-200/90 border-slate-300'
    }`,
  neu: () => 'neu-inset-sm flex items-center gap-1 p-1 rounded-xl shrink-0',
  glass: () => 'glass-well flex items-center gap-1 p-1 rounded-xl shrink-0',
  clay: () => 'clay-well flex items-center gap-1 p-1 shrink-0',
};

const NAV_TAB_CLASS = {
  neu: (isActive) =>
    `flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-lg text-xs sm:text-[13px] font-semibold transition-all duration-150 whitespace-nowrap ${
      isActive ? 'neu-btn-primary' : 'neu-nav-item'
    }`,
  glass: (isActive) =>
    `flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-lg text-xs sm:text-[13px] font-semibold transition-all duration-150 whitespace-nowrap ${
      isActive ? 'glass-btn-primary' : 'glass-nav-item'
    }`,
  clay: (isActive) =>
    `flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 text-xs sm:text-[13px] font-semibold transition-all duration-150 whitespace-nowrap ${
      isActive ? 'clay-btn-primary' : 'clay-nav-item'
    }`,
};

const STYLE_THEMES = [
  {
    id: 'slate',
    name: 'Classic',
    short: 'Classic',
    desc: 'Default clean finish',
    lightBg: '#ffffff',
    lightDot: '#0f172a',
    darkBg: '#0f172a',
    darkDot: '#818cf8',
  },
  {
    id: 'neu',
    name: 'Neumorphism',
    short: 'Soft UI',
    desc: 'Sculpted tactile depth',
    lightBg: '#e0e5ec',
    lightDot: '#1f2735',
    darkBg: '#262a30',
    darkDot: '#e6ebf3',
  },
  {
    id: 'glass',
    name: 'Glassmorphism',
    short: 'Glass',
    desc: 'Translucent frosted blur',
    lightBg: 'linear-gradient(135deg, #bae6fd, #ffffff)',
    lightDot: '#0284c7',
    darkBg: 'linear-gradient(135deg, #0f172a, #1e3a5f)',
    darkDot: '#38bdf8',
  },
  {
    id: 'clay',
    name: 'Claymorphism',
    short: 'Clay',
    desc: 'Soft 3D pillowy feel',
    lightBg: 'linear-gradient(145deg, #f8fbff, #d6e1f4)',
    lightDot: '#3b4b6b',
    darkBg: 'linear-gradient(145deg, #373f55, #232836)',
    darkDot: '#e2e8f6',
  },
];

const LIGHT_CARD_THEMES = [
  { id: 'wood', name: 'Rustic Wood', desc: 'Warm walnut finish', bg: '#7c3a14', dot: '#fef3c7' },
  { id: 'indigo', name: 'Electric Indigo', desc: 'Crisp indigo cards', bg: '#4f46e5', dot: '#ffffff' },
  { id: 'amber', name: 'Retro Amber', desc: 'Vintage dark gold', bg: '#2f2a27', dot: '#fbbf24' },
  { id: 'emerald', name: 'Emerald Mint', desc: 'Deep green cards', bg: '#059669', dot: '#ffffff' },
];

const Navbar = ({
  theme,
  toggleTheme,
  lightTheme,
  setLightTheme,
  clockType,
  setClockType,
  themeMode = 'classic',
}) => {
  const isCustomMode = themeMode !== 'classic';

  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handlePointerDown = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  const navItems = [
    { to: '/', label: 'Live Clock', icon: Clock },
    { to: '/countdown', label: 'Countdown', icon: Hourglass },
    { to: '/timer', label: 'Stopwatch', icon: TimerIcon },
  ];

  // Resolve currently active swatch/label for the Theme Picker trigger button
  const activeStyleItem = STYLE_THEMES.find((t) => t.id === (themeMode === 'classic' ? 'slate' : themeMode));
  const activeCardItem = theme === 'light' ? LIGHT_CARD_THEMES.find((t) => t.id === lightTheme) : null;

  const activeSwatchBg = activeCardItem
    ? activeCardItem.bg
    : theme === 'dark'
      ? activeStyleItem.darkBg
      : activeStyleItem.lightBg;

  const activeSwatchDot = activeCardItem
    ? activeCardItem.dot
    : theme === 'dark'
      ? activeStyleItem.darkDot
      : activeStyleItem.lightDot;

  const activeThemeLabel = activeCardItem ? activeCardItem.name : activeStyleItem.short;

  const brandMarkClass =
    themeMode === 'neu'
      ? 'neu-brand-mark w-8 h-8 rounded-lg flex items-center justify-center'
      : themeMode === 'glass'
        ? 'glass-brand-mark w-8 h-8 rounded-lg flex items-center justify-center'
        : themeMode === 'clay'
          ? 'clay-brand-mark w-8 h-8 flex items-center justify-center'
          : 'w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white shadow-xs';

  const brandTextPrimary =
    isCustomMode ? `${themeMode}-text-primary` : theme === 'dark' ? 'text-white' : 'text-slate-900';

  const brandTextMuted =
    isCustomMode ? `${themeMode}-text-muted font-medium` : 'text-indigo-600 dark:text-indigo-400';

  const getModelBtnClass = (isActive) => {
    if (isCustomMode) {
      return `flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 text-xs font-semibold transition-all duration-150 cursor-pointer whitespace-nowrap ${
        isActive ? `${themeMode}-btn-primary` : `${themeMode}-nav-item`
      } ${themeMode === 'clay' ? '' : 'rounded-lg'}`;
    }
    return `flex items-center gap-1 px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-lg text-xs font-bold transition-all duration-150 cursor-pointer ${
      isActive
        ? 'bg-indigo-600 text-white shadow-xs'
        : theme === 'dark'
          ? 'text-slate-300 hover:text-white'
          : 'text-slate-700 hover:text-indigo-600'
    }`;
  };

  const controlBtnClass = isCustomMode
    ? `${themeMode}-btn flex items-center gap-1.5 px-2.5 py-1.5 ${
        themeMode === 'clay' ? 'rounded-xl' : 'rounded-lg'
      } text-xs font-semibold cursor-pointer`
    : `flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-colors duration-150 cursor-pointer ${
        theme === 'dark'
          ? 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700'
          : 'bg-slate-200/80 border-slate-300 text-slate-800 hover:bg-slate-300/80'
      }`;

  const popoverClass = isCustomMode
    ? `${themeMode}-popover absolute right-0 top-full mt-2 w-60 p-2 ${
        themeMode === 'clay' ? '' : 'rounded-xl'
      } z-50 animate-popover-in`
    : `absolute right-0 top-full mt-2 w-60 p-2 rounded-xl border shadow-lg z-50 animate-popover-in ${
        theme === 'dark'
          ? 'bg-slate-900 border-slate-700 text-slate-100'
          : 'bg-white border-slate-200 text-slate-800'
      }`;

  const menuItemClass = (isSelected) => {
    if (isCustomMode) {
      return `w-full flex items-center gap-2.5 px-2.5 py-2 text-left transition-all duration-150 cursor-pointer ${
        themeMode === 'clay' ? 'rounded-2xl' : 'rounded-lg'
      } ${
        isSelected
          ? themeMode === 'neu'
            ? 'neu-inset-xs neu-text-primary'
            : `${themeMode}-well ${themeMode}-text-primary`
          : `${themeMode}-nav-item`
      }`;
    }
    return `w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-left transition-colors duration-150 cursor-pointer ${
      isSelected
        ? theme === 'dark'
          ? 'bg-slate-800 text-white'
          : 'bg-slate-100 text-slate-900'
        : theme === 'dark'
          ? 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
          : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
    }`;
  };

  const sectionLabelClass = isCustomMode
    ? `px-2.5 pt-1.5 pb-1 text-[10px] font-semibold uppercase tracking-wider ${themeMode}-text-muted`
    : 'px-2.5 pt-1.5 pb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500';

  const handleSelectTheme = (id) => {
    setLightTheme(id);
    setMenuOpen(false);
  };

  return (
    <header className={HEADER_STYLES[themeMode](theme)}>
      {/* Brand logo / title */}
      <div className="flex items-center gap-2 shrink-0">
        <div className={brandMarkClass}>
          <Clock className="w-4 h-4" />
        </div>
        <div className="hidden md:block">
          {isCustomMode ? (
            <span className={`font-semibold tracking-tight text-sm ${brandTextPrimary}`}>
              Flip<span className={brandTextMuted}>Chrono</span>
            </span>
          ) : (
            <span className={`font-extrabold tracking-wide text-sm font-display ${brandTextPrimary}`}>
              FLIP<span className={brandTextMuted}>CHRONO</span>
            </span>
          )}
        </div>
      </div>

      {/* Center: Navigation tabs & Clock Type Toggle */}
      <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0 overflow-x-auto no-scrollbar py-0.5 px-0.5">
        <nav className={TROUGH_STYLES[themeMode](theme)}>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                title={item.label}
                style={
                  isCustomMode
                    ? undefined
                    : ({ isActive }) =>
                        isActive
                          ? { backgroundColor: '#4f46e5', color: '#ffffff' }
                          : { color: theme === 'dark' ? '#f1f5f9' : '#334155' }
                }
                className={({ isActive }) =>
                  isCustomMode
                    ? NAV_TAB_CLASS[themeMode](isActive)
                    : `flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition-all duration-150 whitespace-nowrap ${
                        isActive
                          ? 'shadow-sm font-extrabold'
                          : theme === 'dark'
                            ? 'hover:bg-slate-700/80 hover:text-white'
                            : 'hover:bg-white/80 hover:text-indigo-600'
                      }`
                }
              >
                <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.3]" />
                <span className="hidden sm:inline">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* 3D Clock Model Switcher: Flip vs Cube */}
        <div className={TROUGH_STYLES[themeMode](theme)}>
          <button
            type="button"
            onClick={() => setClockType('flip')}
            title="Classic 3D Flip Clock"
            aria-label="Classic 3D Flip Clock"
            aria-pressed={clockType === 'flip'}
            className={getModelBtnClass(clockType === 'flip')}
          >
            <Layers className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">Flip</span>
          </button>

          <button
            type="button"
            onClick={() => setClockType('cube')}
            title="3D Rolling Dice Cube Clock"
            aria-label="3D Rolling Dice Cube Clock"
            aria-pressed={clockType === 'cube'}
            className={getModelBtnClass(clockType === 'cube')}
          >
            <Box className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">3D Cube</span>
          </button>
        </div>
      </div>

      {/* Right controls: Theme Dropdown & Dark/Light Toggle (constant width across all routes) */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        {/* Theme Picker Popover */}
        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            aria-label={`Choose theme (current: ${activeThemeLabel})`}
            title={`Theme: ${activeThemeLabel}`}
            className={controlBtnClass}
          >
            <span
              className="w-4 h-4 rounded-full flex items-center justify-center border border-black/15 shrink-0"
              style={{ background: activeSwatchBg }}
            >
              <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: activeSwatchDot }} />
            </span>
            <span className="hidden md:inline max-w-[96px] truncate">{activeThemeLabel}</span>
            <ChevronDown
              className={`w-3.5 h-3.5 opacity-70 transition-transform duration-150 ${
                menuOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {menuOpen && (
            <div role="menu" aria-label="Theme options" className={popoverClass}>
              <div className={sectionLabelClass}>Style Themes</div>
              <div className="space-y-0.5">
                {STYLE_THEMES.map((opt) => {
                  const isSelected =
                    opt.id === 'slate'
                      ? theme === 'dark'
                        ? themeMode === 'classic'
                        : lightTheme === 'slate'
                      : lightTheme === opt.id;
                  const swatchBg = theme === 'dark' ? opt.darkBg : opt.lightBg;
                  const swatchDot = theme === 'dark' ? opt.darkDot : opt.lightDot;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      role="menuitemradio"
                      aria-checked={isSelected}
                      onClick={() => handleSelectTheme(opt.id)}
                      className={menuItemClass(isSelected)}
                    >
                      <span
                        className="w-6 h-6 rounded-lg flex items-center justify-center border border-black/12 shrink-0"
                        style={{ background: swatchBg }}
                      >
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: swatchDot }} />
                      </span>
                      <span className="flex-1 min-w-0">
                        <span className="block text-xs font-semibold leading-tight truncate">{opt.name}</span>
                        <span
                          className={`block text-[10px] leading-tight truncate ${
                            isCustomMode ? `${themeMode}-text-muted` : 'text-slate-400 dark:text-slate-500'
                          }`}
                        >
                          {opt.desc}
                        </span>
                      </span>
                      {isSelected && <Check className="w-3.5 h-3.5 shrink-0" />}
                    </button>
                  );
                })}
              </div>

              {theme === 'light' && (
                <>
                  <div
                    className={`my-1.5 ${
                      isCustomMode
                        ? `${themeMode}-row-divider`
                        : 'border-t border-slate-200 dark:border-slate-800'
                    }`}
                  />
                  <div className={sectionLabelClass}>Card Colors</div>
                  <div className="space-y-0.5">
                    {LIGHT_CARD_THEMES.map((opt) => {
                      const isSelected = lightTheme === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          role="menuitemradio"
                          aria-checked={isSelected}
                          onClick={() => handleSelectTheme(opt.id)}
                          className={menuItemClass(isSelected)}
                        >
                          <span
                            className="w-6 h-6 rounded-lg flex items-center justify-center border border-black/12 shrink-0"
                            style={{ backgroundColor: opt.bg }}
                          >
                            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: opt.dot }} />
                          </span>
                          <span className="flex-1 min-w-0">
                            <span className="block text-xs font-semibold leading-tight truncate">{opt.name}</span>
                            <span
                              className={`block text-[10px] leading-tight truncate ${
                                isCustomMode ? `${themeMode}-text-muted` : 'text-slate-400 dark:text-slate-500'
                              }`}
                            >
                              {opt.desc}
                            </span>
                          </span>
                          {isSelected && <Check className="w-3.5 h-3.5 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {/* Dark / Light Mode Toggle */}
        {themeMode === 'neu' ? (
          <button
            type="button"
            onClick={toggleTheme}
            role="switch"
            aria-checked={theme === 'dark'}
            aria-label="Toggle dark mode"
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="neu-theme-toggle w-[52px] h-7 rounded-full p-0.5 flex items-center shrink-0 cursor-pointer"
          >
            <span className="neu-theme-thumb w-6 h-6 rounded-full flex items-center justify-center">
              {theme === 'dark' ? (
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
                </svg>
              ) : (
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l1.41 1.41" />
                </svg>
              )}
            </span>
          </button>
        ) : (
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className={
              isCustomMode
                ? `${themeMode}-btn relative group p-2 ${themeMode === 'clay' ? 'rounded-xl' : 'rounded-lg'} cursor-pointer`
                : `relative group p-2 rounded-lg border hover:scale-105 active:scale-95 transition-all duration-150 shadow-2xs cursor-pointer ${
                    theme === 'dark'
                      ? 'bg-slate-800 border-slate-700 text-slate-100'
                      : 'bg-slate-200 border-slate-300 text-slate-900'
                  }`
            }
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-400 group-hover:rotate-45 transition-transform duration-300 stroke-[2.5]" />
            ) : (
              <Moon className="w-4 h-4 text-indigo-600 group-hover:-rotate-12 transition-transform duration-300 stroke-[2.5]" />
            )}
          </button>
        )}
      </div>
    </header>
  );
};

export default Navbar;
