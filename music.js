(() => {
  const path = location.pathname.toLowerCase();
  let game = "world";

  if (path.includes("geometry")) game = "geometry";
  else if (path.includes("football")) game = "football";
  else if (path.includes("racing")) game = "racing";
  else if (path.includes("pingpong")) game = "pingpong";
  else if (path.includes("fortnite")) game = "battle";
  else if (path.includes("kart")) game = "kart";
  else if (path.includes("rider")) game = "rider";

  const songs = {
    geometry: { bpm: 145, notes: [392,494,587,659,587,494,392,330,392,494,659,784] },
    football: { bpm: 120, notes: [262,330,392,440,392,330,262,294,349,440,523,440] },
    racing: { bpm: 150, notes: [110,165,220,261,220,165,130,196,261,330,261,196] },
    world: { bpm: 85, notes: [262,330,392,523,659,523,392,330,294,349,440,523] },
    pingpong: { bpm: 135, notes: [523,659,784,880,784,659,523,587,698,880,1046,880] },
    battle: { bpm: 128, notes: [196,262,311,392,440,392,311,220,293,349,440,523] },
    kart: { bpm: 140, notes: [392,523,659,784,659,523,392,330,440,587,784,587] },
    rider: { bpm: 138, notes: [220,277,330,440,523,440,330,196,247,294,392,494] }
  };

  const song = songs[game];
  let audio;
  let playing = false;
  let step = 0;
  let timer;
  let volume = 0.35;

  const box = document.createElement("div");
  box.style.cssText = `
    position:fixed;top:10px;right:10px;
    background:#15152a;color:white;
    padding:8px;border:2px solid #00ffff;
    border-radius:12px;z-index:99999;
    font-family:Arial,sans-serif;
    box-shadow:0 0 10px #00ffff;
    display:flex;align-items:center;gap:6px;
    flex-wrap:wrap;max-width:230px;
  `;

  box.innerHTML = `
    <button id="toggle" style="cursor:pointer;border:0;border-radius:8px;padding:8px">
      🎵 Musik an
    </button>
    <button id="hide" style="cursor:pointer;border:0;border-radius:8px;padding:8px">
      ✖
    </button>
    <div id="volBox" style="display:none;width:100%">
      <label style="font-size:12px">Lautstärke</label>
      <input id="vol" type="range" min="0" max="1" step="0.05" value="0.35" style="width:100%">
    </div>
  `;

  document.body.appendChild(box);

  const button = box.querySelector("#toggle");
  const hide = box.querySelector("#hide");
  const volBox = box.querySelector("#volBox");
  const slider = box.querySelector("#vol");

  function note(freq, duration=0.25) {
    if (!audio || !playing) return;

    const osc = audio.createOscillator();
    const gain = audio.createGain();

    osc.type = "triangle";
    osc.frequency.value = freq;

    gain.gain.setValueAtTime(0.001,audio.currentTime);
    gain.gain.linearRampToValueAtTime(volume,audio.currentTime+0.03);
    gain.gain.exponentialRampToValueAtTime(0.001,audio.currentTime+duration);

    osc.connect(gain);
    gain.connect(audio.destination);

    osc.start();
    osc.stop(audio.currentTime+duration);
  }

  function tick() {
    if(!playing)return;
    const freq=song.notes[step%song.notes.length];
    note(freq,0.28);
    if(step%2===0)note(freq/2,0.35);
    step++;
  }

  button.onclick = async () => {
    if(!audio)audio=new(window.AudioContext||window.webkitAudioContext)();
    if(audio.state==="suspended")await audio.resume();

    playing=!playing;
    volBox.style.display="block";

    if(playing){
      button.textContent="⏸ Musik aus";
      tick();
      timer=setInterval(tick,60000/song.bpm);
    }else{
      button.textContent="🎵 Musik an";
      clearInterval(timer);
    }
  };

  slider.oninput=()=>volume=Number(slider.value);

  hide.onclick=()=>{
    if(playing){
      playing=false;
      clearInterval(timer);
    }
    box.remove();
  };
})();
