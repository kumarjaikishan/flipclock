import gsap from 'gsap';

/**
 * Animate a single split-flap digit card to a new value using GSAP.
 */
export function animateDigit(el, nextValue) {
  if (!el) return;
  const top = el.querySelector('.top');
  const bottom = el.querySelector('.bottom span');
  const backTop = el.querySelector('.top-back');
  const backTopSpan = el.querySelector('.top-back span');
  const backBottomSpan = el.querySelector('.bottom-back span');

  if (!top || !backTop || !backTopSpan || !backBottomSpan || !bottom) return;

  backTopSpan.textContent = nextValue;
  backBottomSpan.textContent = nextValue;

  gsap.to(top, {
    rotationX: -180,
    transformPerspective: 350,
    duration: 0.75,
    ease: 'power2.inOut',
    onComplete: () => {
      top.textContent = nextValue;
      bottom.textContent = nextValue;
      gsap.set(top, { rotationX: 0 });
    },
  });

  gsap.to(backTop, {
    rotationX: 0,
    transformPerspective: 350,
    duration: 0.75,
    ease: 'power2.inOut',
    clearProps: 'all',
  });
}

/**
 * Update a 2-digit split-flap pair (e.g. hours, minutes, seconds) if its digits changed.
 */
export function checkFlipTime(value, el1, el2) {
  const valStr = value.toString().padStart(2, '0');
  const val1 = valStr.charAt(0);
  const val2 = valStr.charAt(1);

  if (el1) {
    const top1 = el1.querySelector('.top');
    if (top1 && top1.textContent !== val1) animateDigit(el1, val1);
  }
  if (el2) {
    const top2 = el2.querySelector('.top');
    if (top2 && top2.textContent !== val2) animateDigit(el2, val2);
  }
}

/**
 * Rotate a 3D tumbling cube digit to display nextDigit.
 * Uses stateMap (ref.current) to track each cube's current rotation and value.
 */
export function rotateCube(stateMap, selector, nextDigit) {
  const container = document.querySelector(`.${selector}`);
  if (!container) return;
  const rotor = container.querySelector('.cube-rotor');
  if (!rotor) return;

  let state = stateMap[selector];
  if (!state) {
    stateMap[selector] = { rotation: 0, currentVal: '' };
    state = stateMap[selector];
  }

  if (state.currentVal === '') {
    container.querySelectorAll('.cube-face span').forEach((el) => {
      el.textContent = nextDigit;
    });
    state.currentVal = nextDigit;
    return;
  }

  if (state.currentVal === nextDigit) return;

  const newRotation = state.rotation - 90;
  state.rotation = newRotation;
  state.currentVal = nextDigit;

  const normalized = Math.abs(newRotation % 360);
  let targetFaceClass = 'face-front';
  if (normalized === 90) targetFaceClass = 'face-top';
  else if (normalized === 180) targetFaceClass = 'face-back';
  else if (normalized === 270) targetFaceClass = 'face-bottom';

  const targetFace = rotor.querySelector(`.${targetFaceClass} span`);
  if (targetFace) {
    targetFace.textContent = nextDigit;
  }

  gsap.to(rotor, {
    rotationX: newRotation,
    duration: 0.65,
    ease: 'back.out(1.2)',
  });
}

/**
 * Update a 2-digit 3D cube pair.
 */
export function checkCubeTime(stateMap, value, prefix) {
  const valStr = value.toString().padStart(2, '0');
  rotateCube(stateMap, `${prefix}-1`, valStr.charAt(0));
  rotateCube(stateMap, `${prefix}-2`, valStr.charAt(1));
}

/**
 * Reset all tracked cube states so remounted cube DOM nodes re-initialize cleanly.
 */
export function resetCubeStateMap(stateMap) {
  Object.keys(stateMap).forEach((key) => {
    stateMap[key] = { rotation: 0, currentVal: '' };
  });
}
