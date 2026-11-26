(() => {
  'use strict';

  const defaults = {
    rounds: 3,
    inhaleSeconds: 4,
    holdInSeconds: 4,
    exhaleSeconds: 4,
    holdOutSeconds: 4,
    accent: '#74f7e5'
  };
  const phases = [
    { key: 'inhaleSeconds', instruction: 'Einatmen', cue: 'Langsam durch die Nase' },
    { key: 'holdInSeconds', instruction: 'Halten', cue: 'Ganz ruhig bleiben' },
    { key: 'exhaleSeconds', instruction: 'Ausatmen', cue: 'Langsam durch den Mund' },
    { key: 'holdOutSeconds', instruction: 'Halten', cue: 'Entspannt warten' }
  ];
  const progressElements = phases.map((_, index) => document.getElementById(`progress-${index}`));
  const instruction = document.getElementById('instruction');
  const countdown = document.getElementById('countdown');
  const cue = document.getElementById('cue');
  const round = document.getElementById('round');
  const orb = document.getElementById('orb');
  const breathing = document.getElementById('breathing');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let settings = { ...defaults };
  let startedAt = 0;
  let endsAt = 0;
  let active = false;
  let animationFrame = 0;
  let lastPhase = -1;
  let lastSecond = -1;
  let lastRound = -1;

  function number(value, fallback, min, max) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? Math.min(max, Math.max(min, parsed)) : fallback;
  }

  function normalize(data) {
    return {
      rounds: number(data.rounds, defaults.rounds, 1, 10),
      inhaleSeconds: number(data.inhaleSeconds, defaults.inhaleSeconds, 2, 10),
      holdInSeconds: number(data.holdInSeconds, defaults.holdInSeconds, 1, 10),
      exhaleSeconds: number(data.exhaleSeconds, defaults.exhaleSeconds, 2, 10),
      holdOutSeconds: number(data.holdOutSeconds, defaults.holdOutSeconds, 1, 10),
      accent: typeof data.accent === 'string' && /^#[0-9a-f]{6}$/i.test(data.accent)
        ? data.accent : defaults.accent
    };
  }

  function setProgress(element, value, vertical) {
    element.style.transform = vertical ? `scaleY(${value})` : `scaleX(${value})`;
  }

  function stop() {
    active = false;
    breathing.hidden = true;
    animationFrame = 0;
  }

  function render() {
    if (!active) {
      animationFrame = 0;
      return;
    }
    const now = Date.now();
    if (now >= endsAt) {
      stop();
      return;
    }
    const durations = phases.map((phase) => settings[phase.key]);
    const cycleDuration = durations.reduce((sum, value) => sum + value, 0);
    const elapsed = Math.max(0, (now - startedAt) / 1000);
    const roundNumber = Math.min(settings.rounds, Math.floor(elapsed / cycleDuration) + 1);
    let position = elapsed % cycleDuration;
    let phaseIndex = 0;

    while (phaseIndex < durations.length - 1 && position >= durations[phaseIndex]) {
      position -= durations[phaseIndex];
      phaseIndex += 1;
    }

    const phaseDuration = durations[phaseIndex];
    const phaseProgress = Math.min(1, position / phaseDuration);
    const remaining = Math.max(1, Math.ceil(phaseDuration - position));

    progressElements.forEach((element, index) => {
      const fill = index < phaseIndex ? 1 : index === phaseIndex ? phaseProgress : 0;
      setProgress(element, fill, index % 2 === 1);
    });

    if (phaseIndex !== lastPhase) {
      const phase = phases[phaseIndex];
      instruction.textContent = phase.instruction;
      cue.textContent = phase.cue;
      lastPhase = phaseIndex;
    }

    if (remaining !== lastSecond) {
      countdown.textContent = String(remaining);
      lastSecond = remaining;
    }

    if (roundNumber !== lastRound) {
      round.textContent = `Runde ${roundNumber}`;
      lastRound = roundNumber;
    }

    if (!reducedMotion.matches) {
      let scale = .84;
      if (phaseIndex === 0) scale += phaseProgress * .22;
      else if (phaseIndex === 1) scale = 1.06;
      else if (phaseIndex === 2) scale = 1.06 - phaseProgress * .22;
      orb.style.transform = `scale(${scale})`;
    }

    animationFrame = requestAnimationFrame(render);
  }

  hyperate.on('message', (data) => {
    if (!data || data.type !== 'box-breathing-state') return;
    settings = normalize(data);
    document.documentElement.style.setProperty('--accent', settings.accent);
    startedAt = Number(data.startedAt) || 0;
    endsAt = Number(data.endsAt) || 0;
    lastPhase = -1;
    lastSecond = -1;
    lastRound = -1;
    active = data.active === true && startedAt > 0 && endsAt > Date.now();
    breathing.hidden = !active;
    if (active && !animationFrame) animationFrame = requestAnimationFrame(render);
  });

  hyperate.send({ type: 'box-breathing-ready' });
})();
