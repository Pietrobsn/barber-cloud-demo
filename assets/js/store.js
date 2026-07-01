import { createDemoState, DEMO_ACCESS } from "./mock-data.js";

const STORAGE_KEY = "barber-cloud-demo-state-v1";
const SESSION_KEY = "barber-cloud-demo-session";

const clone = (value) => JSON.parse(JSON.stringify(value));
const makeId = (prefix) => `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;

function loadState() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (parsed?.version === 1 && Array.isArray(parsed.clients) && Array.isArray(parsed.services) && Array.isArray(parsed.appointments)) {
      return parsed;
    }
  } catch {
    // Dados locais invalidos sao substituidos pelo conjunto demonstrativo.
  }
  const initial = createDemoState();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
  return initial;
}

let state = loadState();

function persist() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export const DemoStore = {
  access: DEMO_ACCESS,

  authenticate(login, passcode) {
    const valid = login.trim().toLowerCase() === DEMO_ACCESS.login && passcode === DEMO_ACCESS.passcode;
    if (valid) sessionStorage.setItem(SESSION_KEY, "active");
    return valid;
  },

  hasSession() {
    return sessionStorage.getItem(SESSION_KEY) === "active";
  },

  endSession() {
    sessionStorage.removeItem(SESSION_KEY);
  },

  snapshot() {
    return clone(state);
  },

  reset() {
    state = createDemoState();
    persist();
    return this.snapshot();
  },

  addClient(values) {
    const client = {
      id: makeId("cli"),
      name: values.name.trim(),
      email: values.email.trim().toLowerCase(),
      phone: values.phone.replace(/\D/g, "") || "00000000000",
      visits: 0,
      lastVisit: null,
      status: "active"
    };
    state.clients.unshift(client);
    persist();
    return clone(client);
  },

  addService(values) {
    const service = {
      id: makeId("srv"),
      name: values.name.trim(),
      duration: Number(values.duration),
      price: Number(values.price),
      active: true
    };
    state.services.unshift(service);
    persist();
    return clone(service);
  },

  toggleService(serviceId) {
    const service = state.services.find((item) => item.id === serviceId);
    if (!service) return null;
    service.active = !service.active;
    persist();
    return clone(service);
  },

  addAppointment(values) {
    const appointment = {
      id: makeId("apt"),
      clientId: values.clientId,
      serviceId: values.serviceId,
      date: values.date,
      time: values.time,
      professional: values.professional.trim(),
      status: "confirmed"
    };
    state.appointments.push(appointment);
    persist();
    return clone(appointment);
  },

  updateAppointmentStatus(appointmentId, status) {
    const appointment = state.appointments.find((item) => item.id === appointmentId);
    if (!appointment) return null;
    appointment.status = status;
    persist();
    return clone(appointment);
  }
};
