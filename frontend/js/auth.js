/* auth.js - registration and login forms (demo, browser-only) */
function initPage() {
  if (Auth.current()) { location.href = param('next') || 'profile.html'; return; }
  const reg = $('#registerForm'), log = $('#loginForm');
  if (reg) reg.addEventListener('submit', onRegister);
  if (log) log.addEventListener('submit', onLogin);
  const tog = $('#togglePw');
  if (tog) tog.addEventListener('click', () => {
    const i = $('#password'); const show = i.type === 'password';
    i.type = show ? 'text' : 'password'; tog.textContent = show ? 'Hide' : 'Show';
  });
}

function onRegister(e) {
  e.preventDefault();
  const f = e.target, v = n => f.elements[n].value.trim(), err = {};
  if (v('name').length < 2) err.name = 'Enter your full name.';
  if (!/^\S+@\S+\.\S+$/.test(v('email'))) err.email = 'Enter a valid email address.';
  else if (Auth.users().some(u => u.email === v('email').toLowerCase())) err.email = 'This email is already registered. Try logging in.';
  if (!/^[6-9]\d{9}$/.test(v('phone'))) err.phone = 'Enter a 10-digit Indian mobile number.';
  const pw = f.elements.password.value;
  if (pw.length < 8 || !/[A-Za-z]/.test(pw) || !/\d/.test(pw)) err.password = 'Use at least 8 characters with a letter and a number.';
  if (f.elements.confirm.value !== pw) err.confirm = 'Passwords do not match.';
  if (!f.elements.terms.checked) err.terms = 'Please accept the terms to continue.';
  if (!showErrors(f, err)) return;

  const users = Auth.users();
  users.push({name: v('name'), email: v('email').toLowerCase(), phone: v('phone'), password: pw, address: null});
  store.set('sn_users', users);
  Auth.login(v('email'), pw);
  location.href = param('next') || 'catalogue.html';
}

function onLogin(e) {
  e.preventDefault();
  const f = e.target, err = {};
  if (!f.elements.email.value.trim()) err.email = 'Enter your email.';
  if (!f.elements.password.value) err.password = 'Enter your password.';
  if (!showErrors(f, err)) return;
  if (Auth.login(f.elements.email.value.trim(), f.elements.password.value)) {
    location.href = param('next') || 'index.html';
  } else {
    $('#loginAlert').hidden = false;
  }
}
