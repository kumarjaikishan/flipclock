import { THEME_CLASSES } from '../utils/themeClasses';

export const FlipUnit = ({ label, unitClass, themeMode = 'classic' }) => {
  const styles = THEME_CLASSES[themeMode];
  return (
    <div className={`flex flex-col items-center gap-2.5 bloc-time ${unitClass}`}>
      <span className={styles.unitLabel}>{label}</span>
      <div className={`flex items-center ${themeMode === 'classic' ? 'gap-1.5 sm:gap-2.5' : 'gap-2 sm:gap-3'}`}>
        <div className={`flip-figure figure ${unitClass}-1`}>
          <span className="top">0</span>
          <span className="top-back"><span>0</span></span>
          <span className="bottom"><span>0</span></span>
          <span className="bottom-back"><span>0</span></span>
        </div>
        <div className={`flip-figure figure ${unitClass}-2`}>
          <span className="top">0</span>
          <span className="top-back"><span>0</span></span>
          <span className="bottom"><span>0</span></span>
          <span className="bottom-back"><span>0</span></span>
        </div>
      </div>
    </div>
  );
};

export const CubeDigit = ({ digitClass, initialDigit = '0' }) => {
  return (
    <div className={`cube-container ${digitClass}`}>
      <div className="cube-rotor">
        <div className="cube-face face-front">
          <span>{initialDigit}</span>
        </div>
        <div className="cube-face face-top">
          <span>{initialDigit}</span>
        </div>
        <div className="cube-face face-back">
          <span>{initialDigit}</span>
        </div>
        <div className="cube-face face-bottom">
          <span>{initialDigit}</span>
        </div>
      </div>
    </div>
  );
};

export const CubeUnit = ({ label, unitClass, themeMode = 'classic' }) => {
  const styles = THEME_CLASSES[themeMode];
  return (
    <div className={`flex flex-col items-center gap-2.5 ${unitClass}`}>
      <span className={styles.unitLabel}>{label}</span>
      <div className="flex items-center gap-2 sm:gap-3.5">
        <CubeDigit digitClass={`${unitClass}-1`} initialDigit="0" />
        <CubeDigit digitClass={`${unitClass}-2`} initialDigit="0" />
      </div>
    </div>
  );
};

export const ClockColon = ({ isCube = false, themeMode = 'classic' }) => {
  if (themeMode !== 'classic') {
    const dotSize = isCube ? 'w-2.5 h-2.5 sm:w-3.5 sm:h-3.5' : 'w-2.5 h-2.5 sm:w-3 sm:h-3';
    return (
      <div className="flex flex-col gap-3 sm:gap-4 pt-6 animate-pulse">
        <div className={`${themeMode}-colon-dot ${dotSize} rounded-full`} />
        <div className={`${themeMode}-colon-dot ${dotSize} rounded-full`} />
      </div>
    );
  }

  const dotSize = isCube ? 'w-2.5 h-2.5 sm:w-3.5 sm:h-3.5' : 'w-2 h-2 sm:w-3 sm:h-3';
  return (
    <div className="flex flex-col gap-2.5 sm:gap-3.5 pt-6 text-slate-400 dark:text-slate-500 animate-pulse">
      <div className={`${dotSize} rounded-full bg-current shadow-xs`} />
      <div className={`${dotSize} rounded-full bg-current shadow-xs`} />
    </div>
  );
};
