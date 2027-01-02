let audio: AudioContext | undefined;

// Browsers can require a fresh gesture to resume audio after a reload.
export function enableChime() {
  if (!window.AudioContext) return;
  try {
    audio ??= new AudioContext();
    if (audio.state === "suspended") void audio.resume().catch(() => {});
  } catch {
    // A visual notification is always shown, even when audio is unavailable.
  }
}

export function ring() {
  if (!audio) return;
  for (const [delay, frequency] of [[0, 523.25], [0.23, 659.25], [0.48, 783.99]]) {
    const start = audio.currentTime + delay;
    const tone = audio.createOscillator();
    const gain = audio.createGain();
    tone.frequency.value = frequency;
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(0.14, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.5);
    tone.connect(gain).connect(audio.destination);
    tone.start(start);
    tone.stop(start + 1.5);
  }
}
