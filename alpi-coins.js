(() => {
  "use strict";

  const STORAGE = "alpiProfileV1";

  function loadProfile() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE)) || {};
    } catch (e) {
      return {};
    }
  }

  let profile = loadProfile();
  profile.coins = Number(profile.coins || 0);
  profile.skin = profile.skin || "neon";
  profile.ownedSkins = profile.ownedSkins || ["neon"];
  profile.stats = profile.stats || {};

  const games = {
    "geometry.html": "Geometry Dash",
    "football.html": "Alpi Football",
    "pingpong.html": "Alpi Tischtennis",
    "alpi-fortnite.html": "Alpi Battle Royale",
    "alpi-kart.html": "Alpi Kart",
    "alpi-rider.html": "Alpi Rider",
    "alpi-subway.html": "Alpi Subway",
    "alpi-snake.html": "Alpi Snake",
    "alpi-blockblast.html": "Alpi Block Blast",
    "alpi-draft.html": "Alpi Football Draft",
    "alpi-draw.html": "Alpi Draw",
    "alpi-2player.html": "Alpi 2 Player",
    "alpi-gta6.html": "Alpi GTA 6"
  };

  const filename = location.pathname.split("/").pop().toLowerCase();
  const gameName = games[filename];

  // Auf Seiten ohne registriertes Spiel nichts verändern.
  if (!gameName) return;

  const now = new Date();
  const today = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0")
  ].join("-");

  if (!profile.stats[gameName]) {
    profile.stats[gameName] = {
      seconds: 0,
      sessions: 0,
      bonusDay: "",
      bestScore: 0
    };
  }

  const stat = profile.stats[gameName];
  stat.seconds = Number(stat.seconds || 0);
  stat.sessions = Number(stat.sessions || 0);

  // Spielstart zählen
  stat.sessions++;

  function save() {
    localStorage.setItem(STORAGE, JSON.stringify(profile));
    updateBalance();
  }

  function updateBalance() {
    const balance = document.getElementById("alpiBalance");
    if (balance) balance.textContent = profile.coins;

    const shopBalance = document.getElementById("coinBalance");
    if (shopBalance) shopBalance.textContent = profile.coins;
  }

  function showMessage(message) {
    const old = document.getElementById("alpiCoinNotice");
    if (old) old.remove();

    const notice = document.createElement("div");
    notice.id = "alpiCoinNotice";
    notice.textContent = message;
    notice.style.cssText =
      "position:fixed;z-index:99999;top:58px;left:50%;" +
      "transform:translateX(-50%);background:#173d2c;color:#fff;" +
      "padding:11px 16px;border:1px solid #65ed91;border-radius:12px;" +
      "font-weight:bold;box-shadow:0 5px 20px #0008;" +
      "font-family:Arial,sans-serif;text-align:center;max-width:90vw";

    document.body.appendChild(notice);
    setTimeout(() => notice.remove(), 3000);
  }

  // Tagesbonus nur einmal pro Spiel und Tag
  if (stat.bonusDay !== today) {
    profile.coins += 5;
    stat.bonusDay = today;
    save();
    showMessage("🎁 Tagesbonus: +5 Alpi Coins!");
  }

  const skins = {
    neon: {
      accent: "#45d9ff",
      background: "linear-gradient(135deg,#10152d,#202c52)"
    },
    sunset: {
      accent: "#ff9060",
      background: "linear-gradient(135deg,#35152c,#713b45)"
    },
    emerald: {
      accent: "#65ed91",
      background: "linear-gradient(135deg,#09291d,#20523a)"
    },
    gold: {
      accent: "#ffd447",
      background: "linear-gradient(135deg,#30230b,#59451a)"
    },
    galaxy: {
      accent: "#c49aff",
      background: "linear-gradient(135deg,#17102e,#39245f)"
    }
  };

  function applySkin() {
    const skin = skins[profile.skin] || skins.neon;
    const style = document.createElement("style");

    style.textContent = `
      body {
        background: ${skin.background} !important;
      }
      body h1 {
        color: ${skin.accent};
      }
      #alpiCoinBar {
        border-color: ${skin.accent} !important;
      }
    `;

    document.head.appendChild(style);
  }

  function createBar() {
    if (document.getElementById("alpiCoinBar")) return;

    const bar = document.createElement("div");
    bar.id = "alpiCoinBar";

    bar.innerHTML = `
      <span>🪙 <b id="alpiBalance">${profile.coins}</b> Coins</span>
      <span class="alpiGameName">${gameName}</span>
      <span class="alpiLinks">
        <a href="index.html#shop">🛍️ Shop</a>
        <a href="rangliste.html">🏆 Rangliste</a>
      </span>
    `;

    bar.style.cssText =
      "display:flex;justify-content:space-between;align-items:center;" +
      "flex-wrap:wrap;gap:9px;padding:9px 13px;margin:8px auto;" +
      "max-width:950px;background:#101b2c;color:white;" +
      "border:2px solid #45d9ff;border-radius:13px;" +
      "font-size:13px;font-family:Arial,sans-serif;";

    bar.querySelectorAll("a").forEach(a => {
      a.style.cssText =
        "color:#ffe66b;font-weight:bold;margin-left:9px;text-decoration:none";
    });

    document.body.prepend(bar);
  }

  function addCoins(amount, reason) {
    const value = Math.max(0, Math.floor(Number(amount) || 0));
    if (!value) return;

    profile.coins += value;
    save();

    showMessage(
      "🪙 +" + value + " Alpi Coins" +
      (reason ? " – " + reason : "")
    );
  }

  function recordScore(score) {
    const value = Math.max(0, Number(score) || 0);
    stat.bestScore = Math.max(Number(stat.bestScore || 0), value);
    save();
  }

  applySkin();
  createBar();
  save();

  // Eine Münze pro aktiver Spielminute
  let secondsSinceCoin = 0;

  setInterval(() => {
    if (document.hidden) return;

    stat.seconds++;
    secondsSinceCoin++;

    if (secondsSinceCoin >= 60) {
      secondsSinceCoin = 0;
      addCoins(1, "Spielzeit");
    } else {
      save();
    }
  }, 1000);

  window.AlpiCoins = {
    add: addCoins,
    recordScore: recordScore,
    getBalance: () => profile.coins
  };

  window.addEventListener("pagehide", save);
})();
