(() => {
  const name = location.pathname.toLowerCase();

  let game = "world";
  if (name.includes("geometry")) game = "geometry";
  else if (name.includes("football")) game = "football";
  else if (name.includes("racing")) game = "racing";
  else if (name.includes("pingpong")) game = "pingpong";
  else if (name.includes("fortnite")) game = "battle";
  else if (name.includes("kart")) game = "kart";
  else if (name.includes("rider")) game = "rider";
  else if (name.includes("world")) game = "world";

  const songs = {
    geometry: { bpm: 145, notes: [392,494,587,494,392,330,392,494,659,587,494,392] },
    football: { bpm: 120, notes: [262,330,392,330,440,392,330,262,294,349,440,349] },
    racing: { bpm: 150, notes: [110,165,220,165,130,196,261,196,110,165,220,261] },
    world: { bpm: 85, notes: [262,330,392,523,392,330,294,349,440,349,294,262] },
    pingpong: { bpm: 135, notes: [523,659,784,659,523,587,698,587,523,659,880,659] },
    battle: { bpm: 128, notes: [196,262,311,392,311,262,220,293,349,440,349,293] },
    kart: { bpm: 140, notes: [392,523,659,523,392,330,440,587,440,330,392,523] },
    rider: { bpm: 138, notes: [220,277,330,440,330,277,196,247,294,392,294,247] }
  };

  const song = songs[game];
  let audio = null;
  let playing = false;
  let step = 0;
  let timer = null;
  let volume = 0.18;

  const box = document.createElement("div");
  box.style.cssText = `
    position:fixed;bottom:12px;left:50%;transform:translateX(-50%);
    background:#15152a;color:white;padding:12px 16px;
    border:2px solid #00ffff;border-radius:14px;
    z-index:99999;font-family:Arial,sans-serif;
    box-shadow:0 0 15px #00ffff;display:flex;
    align-items:center;gap:8px;flex-wrap:wrap;
    justify-content:center;max-width:95vw;
  `;

  box.innerHTML = `
    <span style="font-weight:bold">🎵 ALPI MUSIC</span>
    <button id="musicToggle" style="padding:8px;border-radius:8px;cursor:pointer">
      ▶ Musik
    </button>
    <input id="musicVolume" type="range" min="0" max="1" step="0.05" value="0.18"
      style="width:90px">
  `;

  document.body.appendChild(box);

  const button = box.querySelector("#musicToggle");
  const slider = box.querySelector("#musicVolume");

  function playNote(freq) {
    if (!audio || !playing) return;

    const osc = audio.createOscillator();
    const gain = audio.createGain();

    osc.type = game === "world" ? "sine" : "triangle";
    osc.frequency.value = freq;

    gain.gain.setValueAtTime(0.0001, audio.currentTime);
    gain.gain.linearRampToValueAtTime(volume, audio.currentTime + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.28);

    osc.connect(gain);
    gain.connect(audio.destination);

    osc.start();
    osc.stop(audio.currentTime + 0.3);
  }

  function tick() {
    if (!playing) return;
    playNote(song.notes[step % song.notes.length]);
    step++;
  }

  button.onclick = async () => {
    if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === "suspended") await audio.resume();

    playing = !playing;

    if (playing) {
      button.textContent = "⏸ Pause";
      tick();
      timer = setInterval(tick, 60000 / song.bpm);
    } else {
      button.textContent = "▶ Musik";
      clearInterval(timer);
    }
  };

  slider.oninput = () => {
    volume = Number(slider.value);
  };
})();
