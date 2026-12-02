/* Local browser storage helpers. This demo stores data only in this browser. */
const ZWS = {
  USERS: "zws_users",
  MESSAGES: "zws_messages",
  SESSION: "zws_session",
  get(key, fallback) {
    try { const value = localStorage.getItem(key); return value ? JSON.parse(value) : fallback; }
    catch { return fallback; }
  },
  set(key, value) { localStorage.setItem(key, JSON.stringify(value)); },
  users() { return this.get(this.USERS, []); },
  messages() { return this.get(this.MESSAGES, []); },
  session() { return this.get(this.SESSION, null); },
  saveUser(user) { const users = this.users(); users.push(user); this.set(this.USERS, users); },
  saveMessage(message) { const messages = this.messages(); messages.push(message); this.set(this.MESSAGES, messages); },
  updateMessage(id, changes) {
    const messages = this.messages().map(m => m.id === id ? {...m, ...changes} : m);
    this.set(this.MESSAGES, messages);
  },
  logout() { localStorage.removeItem(this.SESSION); }
};
