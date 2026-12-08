(() => {
  'use strict';
  const Context = window.AudioContext || window.webkitAudioContext;
  const root = document.createElement('div');
  root.className = 'nature-audio-control';
  root.innerHTML = '<button class="nature-audio-toggle" type="button" aria-pressed="false" data-state="off"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/><g class="nature-audio-waves"><path d="M16 8c2 2 2 6 0 8M19 5c4 4 4 10 0 14"/></g></svg><span class="nature-audio-label">自然聲音</span></button><span class="nature-audio-status" role="status" aria-live="polite"></span>';
  document.body.append(root);
  const volumePanel = document.createElement('label');
  volumePanel.className = 'nature-audio-volume';
  volumePanel.innerHTML = '<span>音量 <output>55%</output></span><input type="range" min="0" max="100" value="55" step="1" aria-label="自然聲音音量">';
  root.append(volumePanel);
  const volumeInput = volumePanel.querySelector('input');
  const volumeOutput = volumePanel.querySelector('output');
  let volume = .55;
  let normalization = 1;
  const button = root.querySelector('button');
  const label = root.querySelector('.nature-audio-label');
  const status = root.querySelector('.nature-audio-status');
  const audioUrl = new URL('assets/audio/birds-and-crickets.mp3', document.baseURI);
  let context, decoded, bufferRequest, source, gain;
  let wanted = false, starting = false, failed = false, sequence = 0;

  function blockedByPage() {
    return document.documentElement.classList.contains('intro-open') || Boolean(document.querySelector('dialog[open]'));
  }
  function allowed() { return wanted && !document.hidden && !blockedByPage(); }
  function render() {
    root.hidden = blockedByPage();
    volumePanel.hidden = !wanted;
    button.setAttribute('aria-pressed', String(wanted));
    button.dataset.state = !wanted ? 'off' : source ? 'playing' : starting ? 'loading' : 'paused';
    label.textContent = !wanted ? failed ? '重試自然聲' : '自然聲音' : starting ? '載入自然聲…' : '關閉自然聲';
  }
  function getContext() {
    if (!Context) throw new Error('AudioContext unavailable');
    if (!context || context.state === 'closed') context = new Context();
    return context;
  }
  function makeSeamless(input, ctx) {
    const fade = Math.min(Math.round(input.sampleRate * 1.2), Math.floor(input.length / 4));
    const length = input.length - fade;
    const output = ctx.createBuffer(input.numberOfChannels, length, input.sampleRate);
    for (let channel = 0; channel < input.numberOfChannels; channel++) {
      const from = input.getChannelData(channel);
      const to = output.getChannelData(channel);
      to.set(from.subarray(fade));
      for (let i = 0; i < fade; i++) {
        const theta = (i / Math.max(1, fade - 1)) * Math.PI / 2;
        to[length - fade + i] = from[input.length - fade + i] * Math.cos(theta) + from[i] * Math.sin(theta);
      }
    }
    return output;
  }
  function playbackNormalization(buffer) {
    let peak = 0, squares = 0;
    for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
      const samples = buffer.getChannelData(channel);
      for (let i = 0; i < samples.length; i++) {
        peak = Math.max(peak, Math.abs(samples[i]));
        squares += samples[i] * samples[i];
      }
    }
    const rms = Math.sqrt(squares / (buffer.length * buffer.numberOfChannels));
    // Raise this quiet field recording while retaining headroom for louder bird calls.
    return rms > 0 && peak > 0 ? Math.min(.08 / rms, .9 / peak, 8) : 1;
  }
  async function loadBuffer(ctx) {
    if (decoded) return decoded;
    if (!bufferRequest) {
      bufferRequest = fetch(audioUrl).then(response => {
        if (!response.ok) throw new Error('Audio request failed');
        return response.arrayBuffer();
      }).then(bytes => ctx.decodeAudioData(bytes)).then(buffer => {
        decoded = makeSeamless(buffer, ctx);
        normalization = playbackNormalization(decoded);
        return decoded;
      }).finally(() => { bufferRequest = undefined; });
    }
    return bufferRequest;
  }
  function stop() {
    const previous = source;
    const previousGain = gain;
    source = gain = undefined;
    if (!previous) {
      if (!wanted && context?.state === 'running') context.suspend().catch(() => {});
      return;
    }
    const now = context.currentTime;
    previousGain.gain.cancelScheduledValues(now);
    previousGain.gain.setValueAtTime(previousGain.gain.value, now);
    previousGain.gain.linearRampToValueAtTime(0, now + .16);
    previous.onended = () => {
      previous.disconnect();
      previousGain.disconnect();
      if (!wanted && !source && context?.state === 'running') context.suspend().catch(() => {});
    };
    try { previous.stop(now + .18); } catch {}
  }
  async function start() {
    if (!allowed() || source || starting) return;
    const attempt = ++sequence;
    starting = true;
    render();
    try {
      const ctx = getContext();
      await ctx.resume();
      if (attempt !== sequence || !allowed()) return;
      const buffer = await loadBuffer(ctx);
      if (attempt !== sequence || !allowed()) return;
      const next = ctx.createBufferSource();
      const level = ctx.createGain();
      next.buffer = buffer;
      next.loop = true;
      next.connect(level);
      level.connect(ctx.destination);
      level.gain.setValueAtTime(0, ctx.currentTime);
      level.gain.linearRampToValueAtTime(normalization * volume, ctx.currentTime + .8);
      source = next;
      gain = level;
      next.start();
      status.textContent = '已開啟蟲鳴鳥叫聲，再按一次即可關閉。';
    } catch {
      if (attempt === sequence) {
        wanted = false;
        failed = true;
        stop();
        status.textContent = '暫時無法播放自然聲，請再按一次重試。';
      }
    } finally {
      starting = false;
      render();
      if (attempt !== sequence && allowed() && !source) start();
    }
  }
  function sync() {
    if (!allowed()) { sequence++; stop(); render(); }
    else start();
  }
  button.addEventListener('click', () => {
    wanted = !wanted;
    failed = false;
    if (!wanted) status.textContent = '自然聲已關閉。';
    sync();
  });
  volumeInput.addEventListener('input', () => {
    volume = Number(volumeInput.value) / 100;
    volumeOutput.textContent = `${volumeInput.value}%`;
    volumeInput.setAttribute('aria-valuetext', `${volumeInput.value}%`);
    if (gain && context) {
      const now = context.currentTime;
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(gain.gain.value, now);
      gain.gain.linearRampToValueAtTime(normalization * volume, now + .12);
    }
  });
  document.addEventListener('visibilitychange', sync);
  new MutationObserver(sync).observe(document.documentElement, {attributes: true, attributeFilter: ['class']});
  new MutationObserver(sync).observe(document.body, {attributes: true, attributeFilter: ['class']});
  for (const dialog of document.querySelectorAll('dialog')) new MutationObserver(sync).observe(dialog, {attributes: true, attributeFilter: ['open']});
  window.addEventListener('pagehide', () => { wanted = false; sequence++; stop(); render(); });
  render();
})();
