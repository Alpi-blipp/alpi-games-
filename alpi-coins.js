(() => {
  const STORAGE = "alpiProfileV1";

  function load() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE)) || {};
    } catch {
      return {};
    }
  }

  let profile = load();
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

  const filename = location.pathname.split("/").pop();
  const gameName = games[filename];

  // Racing und World bleiben wie bisher vom Coin-System ausgeschlossen.
  if (!gameName) return;

  const premium = sessionStorage.getItem("alpiEditionV1") === "premium";

  const today = [
    new Date().getFullYear(),
    String(new Date().getMonth() + 1).padStart(2, "0"),
    String(new Date().getDate()).padStart(2, "0")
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
  stat.sessions++;

  function save() {
    localStorage.setItem(STORAGE, JSON.stringify(profile));
    updateBalance();
  }

  function updateBalance() {
    const balance = document.getElementById("alpiBalance");
    if (balance) balance.textContent = profile.coins;
  }

  function showMessage(message) {
    const notice = document.createElement("div");
    notice.textContent = message;
    notice.style.cssText =
      "position:fixed;z-index:99999;top:65px;left:50%;" +
      "transform:translateX(-50%);background:#173d2c;color:#fff;" +
      "padding:12px 18px;border:1px solid #65ed91;border-radius:12px;" +
      "font-weight:bold;box-shadow:0 5px 20px #0008";
    document.body.appendChild(notice);
    setTimeout(() => notice.remove(), 3500);
  }

  if (stat.bonusDay !== today) {
    profile.coins += 5;
    stat.bonusDay = today;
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
    },
    diamond: {
      accent: "#9df5ff",
      background: "linear-gradient(135deg,#123b55,#54c9e8)"
    },
    fire: {
      accent: "#ff7544",
      background: "linear-gradient(135deg,#46120b,#a83216)"
    },
    royal: {
      accent: "#ffe27a",
      background: "linear-gradient(135deg,#302052,#7953a8)"
    }
  };

  const premiumSkins = ["diamond", "fire", "royal"];

  function applySkin() {
    let selected = profile.skin || "neon";

    // Premium-Skins funktionieren nur mit aktivem Premium-Zugang.
    if (premiumSkins.includes(selected) && !premium) {
      selected = "neon";
    }

    if (!profile.ownedSkins.includes(selected)) {
      selected = "neon";
    }

    const skin = skins[selected] || skins.neon;
    const style = document.createElement("style");

    style.textContent = `
      body {
        background: ${skin.background} !important;
      }
      body h1 {
        color: ${skin.accent} !important;
      }
      body canvas {
        border-color: ${skin.accent} !important;
      }
      #alpiCoinBar {
        border-color: ${skin.accent} !important;
      }
    `;

    document.head.appendChild(style);
  }

  function createBar() {
    const bar = document.createElement("div");
    bar.id = "alpiCoinBar";

    bar.innerHTML = `
      <span>🪙 <b id="alpiBalance">${profile.coins}</b> Coins</span>
      <span>${gameName}${premium ? " 👑 PREMIUM" : ""}</span>
      <span>
        <a href="index.html#shop">🛍️ Shop</a>
        <a href="rangliste.html">🏆 Rangliste</a>
      </span>
    `;

    bar.style.cssText =
      "display:flex;justify-content:space-between;align-items:center;" +
      "flex-wrap:wrap;gap:10px;padding:12px 15px;margin:8px auto;" +
      "max-width:950px;background:#101b2c;color:white;" +
      "border:2px solid #45d9ff;border-radius:13px;font-size:14px";

    bar.querySelectorAll("a").forEach(a => {
      a.style.cssText =
        "color:#ffe66b;font-weight:bold;margin-left:10px";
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
    stat.bestScore = Math.max(
      Number(stat.bestScore || 0),
      value
    );
    save();
  }

  applySkin();
  createBar();
  save();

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
    recordScore,
    getBalance: () => profile.coins
  };

  window.addEventListener("pagehide", save);
})();
