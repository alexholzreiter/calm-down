(() => {
  const notice = document.getElementById('notice');
  const details = document.getElementById('details');
  let timer;
  hyperate.on('message', data => {
    if (!data || data.type !== 'calm-state') return;
    clearTimeout(timer);
    const remaining = Number(data.until) - Date.now();
    notice.hidden = !(remaining > 0);
    if (remaining > 0) {
      details.textContent = `${data.bpm} BPM  ·  ${data.change >= 0 ? '+' : ''}${data.change}% zum Ø`;
      timer = setTimeout(() => { notice.hidden = true; }, Math.min(remaining, 30000));
    }
  });
  hyperate.send({ type: 'calm-ready' });
})();
