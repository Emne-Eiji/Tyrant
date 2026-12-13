// TYRANT Prompt 1 — WebAudio chiptune + SFX synth. All original, no files.
window.TYRANT_AUDIO = (() => {
  "use strict";
  let ctx = null, master = null, musicGain = null, sfxGain = null;
  let muted = false, musicVol = 0.5, sfxVol = 0.8, masterVol = 1;
  let musicTimer = null, step = 0, nextNoteTime = 0, bossMode = false, playing = false;

  // 16-step loops at tempo (8th notes). Tracks: explore (driving A minor),
  // shop (slower, relaxed), boss = explore + percussion layer via bossMode.
  const TRACKS = {
    explore: { bpm: 150, bass: [55, 55, 0, 55, 82.4, 0, 55, 55, 65.4, 65.4, 0, 65.4, 98, 0, 82.4, 0], lead: [220, 0, 261.6, 329.6, 0, 261.6, 220, 0, 196, 0, 246.9, 293.7, 0, 329.6, 392, 0] },
    shop: { bpm: 96, bass: [110, 0, 0, 164.8, 0, 0, 98, 0, 87.3, 0, 0, 130.8, 0, 0, 146.8, 0], lead: [440, 0, 523.3, 659.3, 0, 587.3, 523.3, 0, 392, 0, 440, 0, 329.6, 0, 392, 0] },
  };
  let trackName = "explore";
  let BASS = TRACKS.explore.bass, LEAD = TRACKS.explore.lead, STEP_SEC = 60 / 150 / 2;
  let intensity = 0;

  function ensure() {
    if (ctx) { if (ctx.state === "suspended") ctx.resume().catch(() => {}); return true; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = muted ? 0 : masterVol;
    master.connect(ctx.destination);
    musicGain = ctx.createGain(); musicGain.gain.value = musicVol; musicGain.connect(master);
    sfxGain = ctx.createGain(); sfxGain.gain.value = sfxVol; sfxGain.connect(master);
    return true;
  }

  function tone(freq, t, dur, type, vol, dest) {
    if (!freq) return;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(dest || sfxGain);
    o.start(t); o.stop(t + dur + 0.02);
  }

  function noise(t, dur, vol, dest) {
    const len = Math.max(1, (ctx.sampleRate * dur) | 0);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource(); src.buffer = buf;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    const f = ctx.createBiquadFilter(); f.type = "highpass"; f.frequency.value = 4000;
    src.connect(f); f.connect(g); g.connect(dest || sfxGain);
    src.start(t);
  }

  function schedule() {
    if (!playing) return;
    while (nextNoteTime < ctx.currentTime + 0.15) {
      const t = nextNoteTime, s = step % 16;
      tone(BASS[s], t, STEP_SEC * 0.95, "triangle", 0.30, musicGain);
      if (step % 2 === 0) tone(LEAD[s >> 1] || LEAD[s] , t, STEP_SEC * 0.8, "square", 0.10, musicGain);
      if (bossMode || intensity > 0 || s % 4 === 0) noise(t, 0.04, bossMode ? 0.16 : intensity > 0 ? 0.1 : 0.06, musicGain);
      if (bossMode && s % 8 === 4) tone(55, t, 0.18, "sine", 0.5, musicGain);
      step++; nextNoteTime += STEP_SEC;
    }
  }

  return {
    unlock() { return ensure(); },
    setMuted(m) { muted = m; if (master) master.gain.value = m ? 0 : masterVol; },
    setMasterVolume(v) { masterVol = v; if (master && !muted) master.gain.value = v; },
    setTrack(name) {
      trackName = TRACKS[name] ? name : "explore";
      BASS = TRACKS[trackName].bass; LEAD = TRACKS[trackName].lead;
      STEP_SEC = 60 / TRACKS[trackName].bpm / 2;
    },
    getTrack() { return trackName; },
    setIntensity(i) { intensity = i; },
    previewTrack(name) { this.setTrack(name); this.startMusic(); },
    stopPreview() { this.setTrack("explore"); this.stopMusic(); },
    isMuted() { return muted; },
    setMusicVolume(v) { musicVol = v; if (musicGain) musicGain.gain.value = v; },
    setSfxVolume(v) { sfxVol = v; if (sfxGain) sfxGain.gain.value = v; },
    getMusicVolume() { return musicVol; },
    getSfxVolume() { return sfxVol; },
    startMusic() {
      if (!ensure() || playing) return;
      playing = true; step = 0; nextNoteTime = ctx.currentTime + 0.06;
      musicTimer = setInterval(schedule, 40);
    },
    stopMusic() { playing = false; if (musicTimer) { clearInterval(musicTimer); musicTimer = null; } },
    pauseMusic() { if (playing) this.stopMusic(); },
    resumeMusic() { if (!playing && ctx) this.startMusic(); },
    setBossMode(b) { bossMode = b; },
    isBossMode() { return bossMode; },
    // distinct SFX pitch per hit type (Prompt 1 §11)
    laser() { if (!ctx || muted) return; const t = ctx.currentTime; tone(880 - Math.random() * 120, t, 0.07, "square", 0.08); },
    enemyShoot() {}, // quiet by omission: player laser dominates, avoids clutter
    explosion(big) {
      if (!ctx || muted) return; const t = ctx.currentTime;
      noise(t, big ? 0.7 : 0.25, big ? 0.5 : 0.3);
      tone(big ? 60 : 110, t, big ? 0.6 : 0.2, "sine", 0.5);
    },
    playerHit(shielded) {
      if (!ctx || muted) return; const t = ctx.currentTime;
      tone(shielded ? 520 : 160, t, 0.15, "square", 0.25);
      if (!shielded) noise(t, 0.15, 0.2);
    },
    shieldHit() { this.playerHit(true); },
    pickup() { if (!ctx || muted) return; const t = ctx.currentTime; tone(1320, t, 0.08, "square", 0.12); tone(1760, t + 0.05, 0.1, "square", 0.1); },
    carrierAlarm() { if (!ctx || muted) return; const t = ctx.currentTime; tone(990, t, 0.09, "square", 0.14); tone(990, t + 0.14, 0.09, "square", 0.14); },
    dryFire() { if (!ctx || muted) return; const t = ctx.currentTime; tone(140, t, 0.06, "square", 0.12); },
    powerUp() { if (!ctx || muted) return; const t = ctx.currentTime; [523, 659, 784, 1046].forEach((f, i) => tone(f, t + i * 0.07, 0.12, "square", 0.14)); },
  };
})();
