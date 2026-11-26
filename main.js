(() => {
  'use strict';

  const defaults = {
    percent: 20,
    windowSeconds: 30,
    rounds: 3,
    cooldown: 60,
    inhaleSeconds: 4,
    holdInSeconds: 4,
    exhaleSeconds: 4,
    holdOutSeconds: 4,
    accent: '#74f7e5'
  };
  let settings = { ...defaults };
  let settingsRevision = 0;
  let samples = [];
  let latched = false;
  let lastStart = -Infinity;
  let session = 0;
  let endTimer;
  let state = { type: 'box-breathing-state', active: false, session: 0 };

  function number(value, fallback, min, max) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? Math.min(max, Math.max(min, parsed)) : fallback;
  }

  function color(value) {
    return typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value) ? value : defaults.accent;
  }

  function normalize(values) {
    const v = values && typeof values === 'object' ? values : {};
    return {
      percent: number(v.percent, defaults.percent, 1, 200),
      windowSeconds: number(v.windowSeconds, defaults.windowSeconds, 10, 120),
      rounds: number(v.rounds, defaults.rounds, 1, 10),
      cooldown: number(v.cooldown, defaults.cooldown, 15, 600),
      inhaleSeconds: number(v.inhaleSeconds, defaults.inhaleSeconds, 2, 10),
      holdInSeconds: number(v.holdInSeconds, defaults.holdInSeconds, 1, 10),
      exhaleSeconds: number(v.exhaleSeconds, defaults.exhaleSeconds, 2, 10),
      holdOutSeconds: number(v.holdOutSeconds, defaults.holdOutSeconds, 1, 10),
      accent: color(v.accent)
    };
  }

  function cycleSeconds() {
    return settings.inhaleSeconds + settings.holdInSeconds
      + settings.exhaleSeconds + settings.holdOutSeconds;
  }

  function sendState() {
    hyperate.send({ ...state, ...settings });
  }

  function stopSession() {
    clearTimeout(endTimer);
    state = { type: 'box-breathing-state', active: false, session };
    sendState();
  }

  function startSession(now, bpm, change) {
    clearTimeout(endTimer);
    session += 1;
    lastStart = now;
    latched = true;
    const duration = cycleSeconds() * settings.rounds * 1000;
    state = {
      type: 'box-breathing-state',
      active: true,
      session,
      startedAt: now,
      endsAt: now + duration,
      bpm: Math.round(bpm),
      change: Math.round(change)
    };
    sendState();
    endTimer = setTimeout(stopSession, duration);
    hyperate.log(`Box Breathing gestartet: ${Math.round(bpm)} BPM, +${Math.round(change)} %.`);
  }

  function configure(values) {
    settings = normalize(values);
    samples = [];
    latched = false;
    stopSession();
  }

  hyperate.on('settings', (values) => {
    settingsRevision += 1;
    configure(values);
  });

  hyperate.on('message', (data) => {
    if (data && data.type === 'box-breathing-ready') {
      if (state.active && Date.now() >= state.endsAt) stopSession();
      else sendState();
    }
  });

  hyperate.on('heartRate', (data) => {
    const bpm = data && data.bpm;
    if (typeof bpm !== 'number' || !Number.isFinite(bpm) || bpm <= 0 || bpm > 300) return;
    const now = Date.now();

    // Real sources can pause for 10–30 seconds. Only a full minute without data resets
    // the comparison baseline.
    if (samples.length && now - samples[samples.length - 1].time >= 60000) {
      samples = [];
      latched = false;
    }

    samples = samples.filter((sample) => now - sample.time <= settings.windowSeconds * 1000);
    if (samples.length >= 2 && now - samples[0].time >= 10000) {
      const baseline = samples.reduce((sum, sample) => sum + sample.bpm, 0) / samples.length;
      const change = (bpm - baseline) / baseline * 100;
      if (change < settings.percent * .7) latched = false;
      if (!state.active && !latched && change >= settings.percent
        && now - lastStart >= settings.cooldown * 1000) {
        startSession(now, bpm, change);
      }
    }

    samples.push({ time: now, bpm });
    if (samples.length > 600) samples.shift();
  });

  const initialRevision = settingsRevision;
  Promise.resolve().then(() => hyperate.settings.get()).then((values) => {
    if (settingsRevision === initialRevision) {
      configure(values);
    }
  }).catch((error) => {
    hyperate.log(`Einstellungen konnten nicht geladen werden: ${String(error)}`);
    sendState();
  });

  sendState();
  hyperate.log('Box Breathing bereit. Sammle zunächst 10 Sekunden Vergleichsdaten.');
})();
