// Smart Grocery - Auth Module
const Auth = {
  key: 'sg_user',
  redirectKey: 'sg_redirect',

  login(email, password) {
    // Demo auth - accepts any email/password
    const user = { email, name: email.split('@')[0], loggedIn: true };
    localStorage.setItem(this.key, JSON.stringify(user));
    const redirect = sessionStorage.getItem(this.redirectKey);
    sessionStorage.removeItem(this.redirectKey);
    window.location.href = redirect || 'index.html';
  },

  logout() {
    localStorage.removeItem(this.key);
    window.location.href = 'index.html';
  },

  isLoggedIn() {
    try {
      const user = JSON.parse(localStorage.getItem(this.key));
      return user && user.loggedIn;
    } catch { return false; }
  },

  getUser() {
    try { return JSON.parse(localStorage.getItem(this.key)); }
    catch { return null; }
  },

  requireLogin() {
    if (!this.isLoggedIn()) {
      sessionStorage.setItem(this.redirectKey, window.location.href);
      window.location.href = 'login.html';
      return false;
    }
    return true;
  },

  updateNav() {
    const user = this.getUser();
    const authLinks = document.querySelectorAll('.auth-link');
    authLinks.forEach(link => {
      if (user) {
        link.innerHTML = `<span>Hi, ${user.name}</span> <a href="#" onclick="Auth.logout();return false;" style="color:#e74c3c">Logout</a>`;
      } else {
        link.innerHTML = `<a href="login.html">Login</a>`;
      }
    });
  }
};
