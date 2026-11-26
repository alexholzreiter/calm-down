(() => {
  const defaults = { percent: 20, windowSeconds: 30, direction: 'Beide Richtungen', duration: 10, cooldown: 60 };
  let settings = { ...defaults };
  let samples = [];
  let lastAlert = -Infinity;
  let latched = false;
  let state = { type: 'calm-state', until: 0 };
  let settingsRevision = 0;
  const number = (value, fallback, min, max) => Number.isFinite(Number(value)) ? Math.min(max, Math.max(min, Number(value))) : fallback;
  function configure(values) {
    const v = values || {};
    settings = {
      percent: number(v.percent, 20, 1, 200),
      windowSeconds: number(v.windowSeconds, 30, 10, 120),
      direction: ['Beide Richtungen', 'Nur Anstieg', 'Nur Abfall'].includes(v.direction) ? v.direction : defaults.direction,
      duration: number(v.duration, 10, 4, 30),
      cooldown: number(v.cooldown, 60, 15, 600)
    };
    samples = [];
    latched = false;
    state = { type: 'calm-state', until: 0 };
    hyperate.send(state);
  }
  hyperate.on('settings', values => { settingsRevision++; configure(values); });
  const revision = settingsRevision;
  hyperate.settings.get().then(values => { if (settingsRevision === revision) configure(values); }).catch(error => hyperate.log(String(error)));
  hyperate.on('message', data => { if (data && data.type === 'calm-ready') hyperate.send(state); });
  hyperate.on('heartRate', data => {
    const bpm = data && data.bpm;
    if (typeof bpm !== 'number' || !Number.isFinite(bpm) || bpm <= 0) return;
    const now = Date.now();
    // Over the internet a value comes about every 5 s, with gaps of up to 30 s: only a
    // minute of silence is a pause.
    if (samples.length && now - samples[samples.length - 1].time > 60000) {
      samples = [];
      latched = false;
      state = { type: 'calm-state', until: 0 };
      hyperate.send(state);
    }
    samples = samples.filter(sample => now - sample.time <= settings.windowSeconds * 1000);
    if (samples.length >= 2 && now - samples[0].time >= 10000) {
      const baseline = samples.reduce((sum, sample) => sum + sample.bpm, 0) / samples.length;
      const change = (bpm - baseline) / baseline * 100;
      const amount = settings.direction === 'Nur Anstieg' ? change : settings.direction === 'Nur Abfall' ? -change : Math.abs(change);
      if (amount < settings.percent * 0.7) latched = false;
      if (!latched && amount >= settings.percent && now - lastAlert >= settings.cooldown * 1000) {
        latched = true;
        lastAlert = now;
        state = { type: 'calm-state', until: now + settings.duration * 1000, bpm: Math.round(bpm), change: Math.round(change) };
        hyperate.send(state);
      }
    }
    samples.push({ time: now, bpm });
    // Bound memory even if a source emits much faster than once a second.
    if (samples.length > 600) samples.shift();
  });
  hyperate.log('Calm Down bereit. Sammle zunächst 10 Sekunden Vergleichsdaten.');
})();
