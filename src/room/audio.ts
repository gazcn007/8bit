// A loop of filtered white noise with a slowly shifting patter of rain.
export function rainSound() {
  const context = new AudioContext();
  const noise = context.createBuffer(1, context.sampleRate * 8, context.sampleRate);
  const channel = noise.getChannelData(0);
  for (let i = 0; i < channel.length; i++) channel[i] = Math.random() * 2 - 1;
  const source = context.createBufferSource();
  source.buffer = noise;
  source.loop = true;
  const low = context.createBiquadFilter();
  low.type = 'lowpass';
  low.frequency.value = 920;
  const gain = context.createGain();
  gain.gain.value = 0.19;
  const wind = context.createOscillator();
  wind.frequency.value = 0.17;
  const depth = context.createGain();
  depth.gain.value = 186;
  wind.connect(depth).connect(low.frequency);
  wind.start();
  source.connect(low).connect(gain).connect(context.destination);
  source.start();
  return context;
}
