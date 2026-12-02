// =========================================================
// layout.js — navbar, login check and small helpers
// shared by every page. Load it AFTER api.js.
// =========================================================

let currentUser = null;

// Call this at the start of every page.
// activePage: 'home' | 'dashboard' | 'classes' | 'trainers' | 'bookings' | 'payments'
// requireLogin: true = send the visitor to login.html if not logged in
async function initPage(activePage, requireLogin) {
  try {
    currentUser = await apiGetMe();
  } catch (err) {
    currentUser = null;
  }

  if (requireLogin && !currentUser) {
    const here = window.location.pathname.split('/').pop() + window.location.search;
    window.location.href = 'login.html?next=' + encodeURIComponent(here);
    return null;
  }

  renderNavbar(currentUser, activePage);
  return currentUser;
}

function isAdmin(user) {
  return !!user && String(user.role).toLowerCase() === 'admin';
}

function isTrainer(user) {
  return !!user && String(user.role).toLowerCase() === 'trainer';
}

// admin or trainer
function isStaff(user) {
  return isAdmin(user) || isTrainer(user);
}

function renderNavbar(user, activePage) {
  const header = document.getElementById('navbar');
  if (!header) return;

  let links = [];
  if (user) {
    links = [
      { key: 'dashboard', href: 'dashboard.html', label: 'Dashboard' },
      { key: 'classes', href: 'classes.html', label: 'Classes' },
      { key: 'trainers', href: 'trainers.html', label: 'Trainers' },
      { key: 'bookings', href: 'bookings.html', label: isAdmin(user) ? 'All Bookings' : 'My Bookings' },
      { key: 'payments', href: 'payments.html', label: 'Payments' }
    ];
  } else {
    links = [
      { key: 'home', href: 'index.html', label: 'Home' },
      { key: 'classes', href: 'classes.html', label: 'Classes' },
      { key: 'trainers', href: 'trainers.html', label: 'Trainers' }
    ];
  }

  let linksHtml = '';
  for (const link of links) {
    const cls = link.key === activePage ? 'active' : '';
    linksHtml += '<a href="' + link.href + '" class="' + cls + '">' + link.label + '</a>';
  }

  let userHtml = '';
  if (user) {
    userHtml =
      '<div class="user-chip">' +
        '<div class="avatar">' + escapeHtml(getInitials(user.first_name, user.last_name)) + '</div>' +
        '<div>' +
          '<div>' + escapeHtml(user.first_name || user.username) + '</div>' +
          '<div class="muted" style="font-size:0.75rem;text-transform:capitalize">' + escapeHtml(user.role || 'member') + '</div>' +
        '</div>' +
      '</div>' +
      '<button class="btn btn-ghost btn-sm" id="logoutBtn">Log out</button>';
  } else {
    userHtml =
      '<a href="login.html" class="btn btn-ghost btn-sm">Log in</a>' +
      '<a href="register.html" class="btn btn-primary btn-sm">Join now</a>';
  }

  header.className = 'navbar';
  header.innerHTML =
    '<div class="container">' +
      '<a href="' + (user ? 'dashboard.html' : 'index.html') + '" class="brand">' +
        '<span class="brand-mark">⚡</span>IRON<span>CORE</span>' +
      '</a>' +
      '<button class="btn btn-ghost btn-sm nav-toggle" id="navToggle">Menu</button>' +
      '<nav class="nav-links">' + linksHtml + '</nav>' +
      '<div class="nav-user">' + userHtml + '</div>' +
    '</div>';

  document.getElementById('navToggle').addEventListener('click', function () {
    header.classList.toggle('open');
  });

  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', async function () {
      try {
        await apiLogout();
      } catch (err) {
        // even if it fails we still leave the page
      }
      window.location.href = 'login.html';
    });
  }
}

// ---------- Text helpers ----------

function escapeHtml(value) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getInitials(firstName, lastName) {
  const a = firstName ? firstName.charAt(0) : '';
  const b = lastName ? lastName.charAt(0) : '';
  return (a + b).toUpperCase() || '?';
}

function fullName(person) {
  if (!person) return '';
  const name = ((person.first_name || '') + ' ' + (person.last_name || '')).trim();
  return name || person.username || '';
}

// ---------- Date / time helpers ----------
// The DB pool uses timezone 'Z', so dates are shown in UTC to match what is stored.

// "2026-12-05T00:00:00.000Z" -> "2026-12-05"
function toDateKey(value) {
  if (!value) return '';
  return String(value).substring(0, 10);
}

// today's date in the visitor's calendar as "YYYY-MM-DD"
function todayKey() {
  const d = new Date();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return d.getFullYear() + '-' + month + '-' + day;
}

function formatDate(value) {
  if (!value) return '—';
  const d = new Date(toDateKey(value) + 'T00:00:00Z');
  if (isNaN(d)) return String(value);
  return d.toLocaleDateString('en-GB', {
    weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC'
  });
}

// pieces used by the small calendar tile
function dateParts(value) {
  const d = new Date(toDateKey(value) + 'T00:00:00Z');
  if (isNaN(d)) return { day: '?', month: '' };
  return {
    day: d.getUTCDate(),
    month: d.toLocaleDateString('en-GB', { month: 'short', timeZone: 'UTC' })
  };
}

// works for a TIME column ("09:30:00") and for a DATETIME column (ISO string)
function formatTime(value) {
  if (!value) return '—';
  const text = String(value);
  if (/^\d{1,2}:\d{2}/.test(text)) {
    return text.substring(0, 5);
  }
  const d = new Date(text);
  if (isNaN(d)) return text;
  return d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' });
}

// true if the value also holds a date (DATETIME), not just a time
function hasDatePart(value) {
  return !!value && /^\d{4}-\d{2}-\d{2}/.test(String(value));
}

function formatMoney(amount) {
  const n = Number(amount);
  if (isNaN(n)) return String(amount);
  return '$' + n.toFixed(2);
}

// ---------- Messages ----------

function setMessage(element, text, type) {
  if (!element) return;
  element.textContent = text || '';
  element.className = 'message ' + (type || 'info');
}

function showToast(text, type) {
  let box = document.getElementById('toast-container');
  if (!box) {
    box = document.createElement('div');
    box.id = 'toast-container';
    document.body.appendChild(box);
  }
  const toast = document.createElement('div');
  toast.className = 'toast ' + (type || '');
  toast.textContent = text;
  box.appendChild(toast);
  setTimeout(function () {
    toast.remove();
  }, 4000);
}

// ---------- Dialogs ----------

// closes a <dialog> when clicking outside it or on any [data-close] button
function setupDialog(dialog) {
  dialog.addEventListener('click', function (e) {
    if (e.target === dialog) dialog.close();
  });
  const closers = dialog.querySelectorAll('[data-close]');
  for (const btn of closers) {
    btn.addEventListener('click', function () {
      dialog.close();
    });
  }
}

// a nicer replacement for window.confirm(); resolves true / false
function confirmDialog(title, text, okLabel) {
  return new Promise(function (resolve) {
    const dialog = document.createElement('dialog');
    dialog.innerHTML =
      '<div class="modal-head"><h3>' + escapeHtml(title) + '</h3></div>' +
      '<div class="modal-body"><p class="muted" style="margin:0">' + escapeHtml(text) + '</p></div>' +
      '<div class="modal-foot">' +
        '<button class="btn btn-ghost" data-answer="no">Cancel</button>' +
        '<button class="btn btn-danger" data-answer="yes">' + escapeHtml(okLabel || 'Confirm') + '</button>' +
      '</div>';
    document.body.appendChild(dialog);

    let answer = false;
    dialog.querySelector('[data-answer="yes"]').addEventListener('click', function () {
      answer = true;
      dialog.close();
    });
    dialog.querySelector('[data-answer="no"]').addEventListener('click', function () {
      dialog.close();
    });
    dialog.addEventListener('close', function () {
      dialog.remove();
      resolve(answer);
    });
    dialog.showModal();
  });
}

// ---------- Shared render pieces ----------

function emptyState(icon, title, text) {
  return (
    '<div class="empty">' +
      '<div class="big">' + icon + '</div>' +
      '<div style="color:var(--text);font-weight:600">' + escapeHtml(title) + '</div>' +
      (text ? '<div style="font-size:0.88rem;margin-top:0.25rem">' + escapeHtml(text) + '</div>' : '') +
    '</div>'
  );
}

function skeletons(count) {
  let html = '';
  for (let i = 0; i < count; i++) {
    html += '<div class="skeleton"></div>';
  }
  return html;
}

// a class can have a "day" column depending on the database
function getClassDay(cls) {
  return cls.day || cls.day_of_week || cls.class_day || '';
}

function getClassTimeText(cls) {
  return formatTime(cls.start_time) + ' – ' + formatTime(cls.end_time);
}

// trainer_id -> "First Last"
function trainerNameById(trainers, trainerId) {
  for (const t of trainers) {
    if (String(t.trainer_id) === String(trainerId)) {
      return fullName(t);
    }
  }
  return trainerId ? 'Trainer #' + trainerId : 'No trainer';
}
