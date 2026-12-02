// =========================================================
// api.js — every call from the pages to the Express server
// goes through apiRequest() so errors are handled the same way.
// =========================================================

// Some routes can hang (no response sent). After this time we stop waiting.
const REQUEST_TIMEOUT_MS = 10000;

async function apiRequest(url, method, body) {
  const controller = new AbortController();
  const timer = setTimeout(function () {
    controller.abort();
  }, REQUEST_TIMEOUT_MS);

  const options = {
    method: method || 'GET',
    headers: {},
    credentials: 'include', // send the userId cookie
    signal: controller.signal
  };

  if (body) {
    options.headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(body);
  }

  let res;
  try {
    res = await fetch(url, options);
  } catch (err) {
    if (err.name === 'AbortError') {
      throw new Error('The server did not respond in time.');
    }
    throw new Error('Cannot reach the server. Is it running?');
  } finally {
    clearTimeout(timer);
  }

  let data = null;
  try {
    data = await res.json();
  } catch (err) {
    data = null;
  }

  if (!res.ok) {
    const msg = (data && (data.error || data.message)) || 'Request failed (' + res.status + ')';
    const error = new Error(msg);
    error.status = res.status;
    throw error;
  }

  return data;
}

// ---------- Users ----------

async function apiLogin(username, password) {
  return apiRequest('/api/users/login', 'POST', { username: username, password: password });
}

async function apiRegister(username, email, firstname, lastname, password) {
  return apiRequest('/api/users/register', 'POST', {
    username: username,
    email: email,
    firstname: firstname,
    lastname: lastname,
    password: password
  });
}

async function apiLogout() {
  return apiRequest('/api/users/logout', 'POST');
}

async function apiGetMe() {
  return apiRequest('/api/users/me');
}

async function apiGetUser(id) {
  return apiRequest('/api/users/' + encodeURIComponent(id));
}

// returns true if the username is free, false if taken
async function apiIsUsernameAvailable(username) {
  try {
    await apiRequest('/api/users/check-username?username=' + encodeURIComponent(username));
    return true;
  } catch (err) {
    if (err.status === 409) {
      return false;
    }
    throw err;
  }
}

// ---------- Trainers ----------

async function apiGetTrainers() {
  return apiRequest('/api/trainer');
}

async function apiGetTrainer(id) {
  return apiRequest('/api/trainer/' + encodeURIComponent(id));
}

async function apiAddTrainer(userId, specialization, bio, experienceYears) {
  return apiRequest('/api/trainer', 'POST', {
    user_id: userId,
    specialization: specialization,
    bio: bio,
    experience_years: experienceYears
  });
}

async function apiUpdateTrainer(id, specialization, bio, experienceYears) {
  return apiRequest('/api/trainer/' + encodeURIComponent(id), 'PUT', {
    specialization: specialization,
    bio: bio,
    experience_years: experienceYears
  });
}

async function apiRemoveTrainer(id) {
  return apiRequest('/api/trainer/' + encodeURIComponent(id), 'DELETE');
}

// ---------- Classes ----------

async function apiGetClasses() {
  return apiRequest('/api/classes');
}

async function apiGetClass(id) {
  return apiRequest('/api/classes/' + encodeURIComponent(id));
}

async function apiCreateClass(name, trainerId, startTime, endTime, capacity) {
  return apiRequest('/api/classes', 'POST', {
    name: name,
    trainer_id: trainerId,
    start_time: startTime,
    end_time: endTime,
    capacity: capacity
  });
}

// ---------- Bookings ----------

// The route returns every booking, so pages filter by member_id themselves.
async function apiGetBookings(memberId) {
  return apiRequest('/api/bookings/member/' + encodeURIComponent(memberId));
}

async function apiCreateBooking(memberId, classId, bookingDate) {
  return apiRequest('/api/bookings', 'POST', {
    member_id: memberId,
    class_id: classId,
    booking_date: bookingDate
  });
}

// ---------- Payments ----------

async function apiGetPayments(memberId) {
  return apiRequest('/api/payments/member/' + encodeURIComponent(memberId));
}

async function apiCreatePayment(memberId, amount, paymentType, notes) {
  return apiRequest('/api/payments', 'POST', {
    memberId: memberId,
    amount: amount,
    paymentType: paymentType,
    notes: notes
  });
}
