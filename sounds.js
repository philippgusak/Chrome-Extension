export const SOUNDS = [
  {id:'rain',name:'Soft rain',file:'audio/rain.wav'},
  {id:'birds',name:'Morning birds',file:'audio/birds.wav'},
  {id:'stream',name:'Flowing stream',file:'audio/stream.wav'},
  {id:'wind',name:'Whistling wind',file:'audio/wind.wav'},
  {id:'waves',name:'Gentle waves',file:'audio/waves.wav'}
];
export const soundDefaults = () => ({track:'rain',volume:0.35});
export function validateSound(settings) {
  if(!SOUNDS.some(s=>s.id===settings.track))throw Error('Choose one of the five nature sounds.');
  if(!Number.isFinite(settings.volume)||settings.volume<0||settings.volume>1)throw Error('Volume must be between 0 and 100 percent.');
  return {track:settings.track,volume:settings.volume};
}
