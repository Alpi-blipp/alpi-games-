/* ALPI GAMES - EINHEITLICHER COIN-SPEICHER */

const AlpiCoins = {
  KEY: "alpiProfileV1",

  getProfile() {
    try {
      return JSON.parse(localStorage.getItem(this.KEY)) || {
        name: "Spieler",
        coins: 0
      };
    } catch {
      return {
        name: "Spieler",
        coins: 0
      };
    }
  },

  getCoins() {
    return Number(this.getProfile().coins) || 0;
  },

  saveCoins(amount) {
    const profile = this.getProfile();
    profile.coins = Math.max(0, Math.floor(Number(amount) || 0));

    localStorage.setItem(this.KEY, JSON.stringify(profile));

    window.dispatchEvent(new Event("alpiCoinsChanged"));

    return profile.coins;
  },

  addCoins(amount) {
    return this.saveCoins(this.getCoins() + Number(amount));
  },

  spendCoins(amount) {
    amount = Math.floor(Number(amount) || 0);

    if (amount <= 0 || this.getCoins() < amount) {
      return false;
    }

    this.saveCoins(this.getCoins() - amount);
    return true;
  }
};

window.AlpiCoins = AlpiCoins;
