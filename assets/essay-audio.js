/* A small enhancement to the native audio controls; no autoplay or tracking. */
document.querySelectorAll('[data-essay-audio]').forEach(section => {
  const audio = section.querySelector('audio');
  const speed = section.querySelector('[data-audio-speed]');
  const error = section.querySelector('[data-audio-error]');
  if (!audio || !speed) return;

  const skips = document.createElement('div');
  skips.className = 'essay-audio-skips';
  skips.setAttribute('role', 'group');
  skips.setAttribute('aria-label', 'Skip audio');
  const skipButtons = [-10, 10].map(seconds => {
    const button = document.createElement('button');
    const direction = seconds < 0 ? 'Back' : 'Forward';
    button.type = 'button';
    button.className = 'essay-audio-skip';
    button.textContent = `${direction} 10s`;
    button.setAttribute('aria-label', `${direction} 10 seconds`);
    button.disabled = true;
    button.addEventListener('click', () => {
      if (audio.readyState === 0 || audio.error || !Number.isFinite(audio.duration) || audio.duration <= 0 || !Number.isFinite(audio.currentTime)) return;
      audio.currentTime = Math.max(0, Math.min(audio.duration, audio.currentTime + seconds));
    });
    skips.append(button);
    return button;
  });
  audio.after(skips);

  const updateSkips = () => {
    const disabled = audio.readyState === 0 || !Number.isFinite(audio.duration) || audio.duration <= 0 || Boolean(audio.error);
    skipButtons.forEach(button => { button.disabled = disabled; });
  };
  ['loadedmetadata', 'durationchange', 'emptied', 'error'].forEach(name => audio.addEventListener(name, updateSkips));
  updateSkips();
  // Opening Listen loads the timeline, without starting playback or downloading other essays.
  const loadMetadata = () => {
    if (section.open && audio.readyState === 0 && audio.preload === 'none') {
      audio.preload = 'metadata';
      audio.load();
    }
  };
  section.addEventListener('toggle', loadMetadata);
  loadMetadata();

  speed.addEventListener('change', () => {
    const rate = Number(speed.value);
    if (Number.isFinite(rate) && rate >= 0.75 && rate <= 2) audio.playbackRate = rate;
  });
  audio.addEventListener('ratechange', () => {
    const rate = String(audio.playbackRate);
    if ([...speed.options].some(option => option.value === rate)) speed.value = rate;
  });
  const showError = () => { if (error) error.hidden = false; };
  audio.addEventListener('error', showError);
  audio.querySelector('source')?.addEventListener('error', showError);
  audio.addEventListener('loadeddata', () => { if (error) error.hidden = true; });
});
