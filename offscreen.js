let audioCtx = null, masterGain = null, noiseNode = null, oscLeft = null, oscRight = null, currentMode = '';

chrome.runtime.onMessage.addListener((msg) => {
  if (msg.action === 'syncAudio') updateAudio(msg.settings);
});

function updateAudio(settings) {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === 'suspended') audioCtx.resume();
  if (!masterGain) {
    masterGain = audioCtx.createGain();
    masterGain.connect(audioCtx.destination);
  }
  masterGain.gain.setValueAtTime(settings.audioVolume, audioCtx.currentTime);

  if (currentMode !== settings.audioMode) {
    stopAudio();
    currentMode = settings.audioMode;
    startAudioNodes(settings);
  }
}

function startAudioNodes(settings) {
  if (settings.audioMode === 'brown' || settings.audioMode === 'mix') {
    const size = audioCtx.sampleRate * 2;
    const buffer = audioCtx.createBuffer(1, size, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0.0;
    for (let i = 0; i < size; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (last + 0.02 * white) / 1.02;
      last = data[i];
      data[i] *= 3.5;
    }
    noiseNode = audioCtx.createBufferSource();
    noiseNode.buffer = buffer;
    noiseNode.loop = true;
    const g = audioCtx.createGain();
    g.gain.setValueAtTime(settings.audioMode === 'mix' ? 0.35 : 0.65, audioCtx.currentTime);
    noiseNode.connect(g).connect(masterGain);
    noiseNode.start(0);
  }

  if (settings.audioMode === 'sine' || settings.audioMode === 'mix') {
    oscLeft = audioCtx.createOscillator();
    oscRight = audioCtx.createOscillator();
    oscLeft.frequency.setValueAtTime(200, audioCtx.currentTime);
    oscRight.frequency.setValueAtTime(200 + (settings.audioFreq || 40), audioCtx.currentTime);
    const g = audioCtx.createGain();
    g.gain.setValueAtTime(settings.audioMode === 'mix' ? 0.25 : 0.55, audioCtx.currentTime);
    const pL = audioCtx.createStereoPanner ? audioCtx.createStereoPanner() : null;
    const pR = audioCtx.createStereoPanner ? audioCtx.createStereoPanner() : null;

    if (pL && pR) {
      pL.pan.setValueAtTime(-1, audioCtx.currentTime);
      pR.pan.setValueAtTime(1, audioCtx.currentTime);
      oscLeft.connect(pL).connect(g);
      oscRight.connect(pR).connect(g);
    } else {
      oscLeft.connect(g);
      oscRight.connect(g);
    }
    g.connect(masterGain);
    oscLeft.start(0);
    oscRight.start(0);
  }
}

function stopAudio() {
  if (noiseNode) { try { noiseNode.stop(); } catch(e){} noiseNode.disconnect(); noiseNode = null; }
  if (oscLeft) { try { oscLeft.stop(); } catch(e){} oscLeft.disconnect(); oscLeft = null; }
  if (oscRight) { try { oscRight.stop(); } catch(e){} oscRight.disconnect(); oscRight = null; }
  currentMode = '';
}