import { DemoStore } from "./store.js";

const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

const viewTitles = {
  dashboard: "Visao geral",
  appointments: "Agendamentos",
  clients: "Clientes",
  services: "Servicos"
};

const statusMeta = {
  confirmed: { label: "Confirmado", className: "status--confirmed" },
  pending: { label: "Pendente", className: "status--pending" },
  completed: { label: "Concluido", className: "status--completed" },
  cancelled: { label: "Cancelado", className: "status--cancelled" }
};

let data = DemoStore.snapshot();
let currentView = "dashboard";
let appointmentStatus = "all";

const todayIso = () => new Date().toISOString().slice(0, 10);
const currency = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const shortDate = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short" });
const longDate = new Intl.DateTimeFormat("pt-BR", { weekday: "long", day: "numeric", month: "long" });

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function dateFromIso(value) {
  return new Date(`${value}T12:00:00`);
}

function initials(name) {
  return name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
}

function clientFor(appointment) {
  return data.clients.find((client) => client.id === appointment.clientId);
}

function serviceFor(appointment) {
  return data.services.find((service) => service.id === appointment.serviceId);
}

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => { toast.hidden = true; }, 2800);
}

function refreshData() {
  data = DemoStore.snapshot();
  renderCurrentView();
}

function showApp() {
  $("#loginView").hidden = true;
  $("#appView").hidden = false;
  renderCurrentView();
}

function showLogin() {
  $("#appView").hidden = true;
  $("#loginView").hidden = false;
  $("#passcodeInput").focus();
}

function changeView(nextView) {
  if (!viewTitles[nextView]) return;
  currentView = nextView;
  $("#pageTitle").textContent = viewTitles[nextView];

  $$("[data-panel]").forEach((panel) => {
    panel.hidden = panel.dataset.panel !== nextView;
  });

  $$("[data-view]").forEach((button) => {
    const active = button.dataset.view === nextView;
    button.classList.toggle("is-active", active);
    if (button.closest(".primary-nav")) button.setAttribute("aria-current", active ? "page" : "false");
  });

  const action = $("#primaryAction");
  const actions = {
    dashboard: "Novo agendamento",
    appointments: "Novo agendamento",
    clients: "Novo cliente",
    services: "Novo servico"
  };
  action.textContent = actions[nextView];
  renderCurrentView();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderCurrentView() {
  if (currentView === "dashboard") renderDashboard();
  if (currentView === "appointments") renderAppointments();
  if (currentView === "clients") renderClients();
  if (currentView === "services") renderServices();
}

function renderDashboard() {
  const today = todayIso();
  const todayAppointments = data.appointments
    .filter((appointment) => appointment.date === today && appointment.status !== "cancelled")
    .sort((a, b) => a.time.localeCompare(b.time));
  const completed = data.appointments.filter((appointment) => appointment.status === "completed");
  const revenue = completed.reduce((sum, appointment) => sum + Number(serviceFor(appointment)?.price || 0), 0);
  const pending = data.appointments.filter((appointment) => appointment.status === "pending").length;
  const activeClients = data.clients.filter((client) => client.status === "active").length;

  $("#todayLabel").textContent = longDate.format(new Date());
  $("#metricGrid").innerHTML = [
    { label: "Agenda de hoje", value: todayAppointments.length, note: `${pending} aguardando confirmacao`, icon: "□", tone: "green" },
    { label: "Receita simulada", value: currency.format(revenue), note: "Atendimentos concluidos", icon: "↗", tone: "sand" },
    { label: "Clientes ativos", value: activeClients, note: `${data.clients.length} cadastros ficticios`, icon: "○", tone: "blue" },
    { label: "Servicos ativos", value: data.services.filter((service) => service.active).length, note: "Catalogo demonstrativo", icon: "✦", tone: "ink" }
  ].map((metric) => `
    <article class="metric-card metric-card--${metric.tone}">
      <div class="metric-card__top"><span>${metric.label}</span><i aria-hidden="true">${metric.icon}</i></div>
      <strong>${metric.value}</strong>
      <small>${metric.note}</small>
    </article>
  `).join("");

  $("#todaySchedule").innerHTML = todayAppointments.length
    ? todayAppointments.map((appointment) => {
        const client = clientFor(appointment);
        const service = serviceFor(appointment);
        const status = statusMeta[appointment.status];
        return `
          <div class="timeline-item">
            <time>${appointment.time}</time>
            <span class="timeline-line" aria-hidden="true"></span>
            <div class="timeline-avatar">${escapeHtml(initials(client?.name || "Demo"))}</div>
            <div class="timeline-copy"><strong>${escapeHtml(client?.name)}</strong><span>${escapeHtml(service?.name)} · ${escapeHtml(appointment.professional)}</span></div>
            <span class="status ${status.className}">${status.label}</span>
          </div>`;
      }).join("")
    : '<div class="empty-state"><strong>Agenda livre por aqui.</strong><span>Crie um agendamento para testar o fluxo.</span></div>';

  renderOccupancy();
}

function renderOccupancy() {
  const labels = ["S", "T", "Q", "Q", "S", "S", "D"];
  const baseValues = [42, 68, 54, 81, 72, 46, 32];
  const today = new Date();
  const bars = [];
  let total = 0;

  for (let offset = -6; offset <= 0; offset += 1) {
    const date = new Date(today);
    date.setDate(today.getDate() + offset);
    const dateIso = date.toISOString().slice(0, 10);
    const count = data.appointments.filter((appointment) => appointment.date === dateIso && appointment.status !== "cancelled").length;
    const value = Math.min(94, baseValues[offset + 6] + count * 7);
    total += count;
    bars.push(`<div class="bar-column"><div class="bar-track"><span style="height:${value}%"></span></div><small>${labels[date.getDay()]}</small></div>`);
  }

  $("#occupancyChart").innerHTML = bars.join("");
  $("#weekTotal").textContent = `${total + 19} horarios demonstrativos`;
}

function filteredAppointments() {
  const query = $("#appointmentSearch").value.trim().toLowerCase();
  return data.appointments
    .filter((appointment) => appointmentStatus === "all" || appointment.status === appointmentStatus)
    .filter((appointment) => {
      const client = clientFor(appointment)?.name.toLowerCase() || "";
      const service = serviceFor(appointment)?.name.toLowerCase() || "";
      return !query || client.includes(query) || service.includes(query);
    })
    .sort((a, b) => `${b.date}${b.time}`.localeCompare(`${a.date}${a.time}`));
}

function renderAppointments() {
  const appointments = filteredAppointments();
  const tbody = $("#appointmentsTable");
  tbody.innerHTML = appointments.map((appointment) => {
    const client = clientFor(appointment);
    const service = serviceFor(appointment);
    const status = statusMeta[appointment.status];
    const canUpdate = ["confirmed", "pending"].includes(appointment.status);
    return `
      <tr>
        <td data-label="Data e hora"><strong>${shortDate.format(dateFromIso(appointment.date))}</strong><span>${appointment.time}</span></td>
        <td data-label="Cliente"><div class="person-cell"><i>${escapeHtml(initials(client?.name || "Demo"))}</i><span><strong>${escapeHtml(client?.name)}</strong><small>Contato demonstrativo</small></span></div></td>
        <td data-label="Servico">${escapeHtml(service?.name)}</td>
        <td data-label="Profissional">${escapeHtml(appointment.professional)}</td>
        <td data-label="Status"><span class="status ${status.className}">${status.label}</span></td>
        <td class="row-actions">
          ${canUpdate ? `<button class="small-action" type="button" data-appointment-action="completed" data-id="${appointment.id}">Concluir</button><button class="small-action small-action--danger" type="button" data-appointment-action="cancelled" data-id="${appointment.id}">Cancelar</button>` : '<span class="muted">—</span>'}
        </td>
      </tr>`;
  }).join("");
  $("#appointmentsEmpty").hidden = appointments.length > 0;
  tbody.closest(".table-wrap").hidden = appointments.length === 0;
}

function renderClients() {
  const query = $("#clientSearch").value.trim().toLowerCase();
  const clients = data.clients.filter((client) => !query || client.name.toLowerCase().includes(query) || client.email.toLowerCase().includes(query));
  $("#clientsGrid").innerHTML = clients.map((client) => `
    <article class="client-card surface">
      <div class="client-card__head"><span class="avatar avatar--large">${escapeHtml(initials(client.name))}</span><span class="status ${client.status === "active" ? "status--completed" : "status--cancelled"}">${client.status === "active" ? "Ativo" : "Inativo"}</span></div>
      <div><h3>${escapeHtml(client.name)}</h3><p>${escapeHtml(client.email)}</p><p>Contato demonstrativo</p></div>
      <div class="client-stats"><span><strong>${client.visits}</strong> visitas</span><span><strong>${client.lastVisit ? shortDate.format(dateFromIso(client.lastVisit)) : "—"}</strong> ultima visita</span></div>
    </article>`).join("");
  $("#clientsEmpty").hidden = clients.length > 0;
}

function renderServices() {
  const active = data.services.filter((service) => service.active).length;
  $("#activeServicesCount").textContent = active;
  $("#servicesGrid").innerHTML = data.services.map((service, index) => `
    <article class="service-card ${service.active ? "" : "is-inactive"}">
      <div class="service-card__number">${String(index + 1).padStart(2, "0")}</div>
      <div class="service-card__body"><span class="status ${service.active ? "status--completed" : "status--cancelled"}">${service.active ? "Ativo" : "Pausado"}</span><h3>${escapeHtml(service.name)}</h3><p>${service.duration} minutos</p></div>
      <div class="service-card__foot"><strong>${currency.format(service.price)}</strong><button class="text-button" type="button" data-service-toggle="${service.id}">${service.active ? "Pausar" : "Ativar"}</button></div>
    </article>`).join("");
}

function openDialog(kind) {
  const dialog = $("#entityDialog");
  const content = $("#dialogContent");
  const today = todayIso();

  if (kind === "appointment") {
    content.innerHTML = `
      <div class="dialog__head"><p class="eyebrow">Agenda demo</p><h2>Novo agendamento</h2><p>Crie um horario ficticio para testar a atualizacao do painel.</p></div>
      <form id="entityForm" class="dialog-form" data-kind="appointment">
        <label><span>Cliente</span><select name="clientId" required>${data.clients.map((client) => `<option value="${client.id}">${escapeHtml(client.name)}</option>`).join("")}</select></label>
        <label><span>Servico</span><select name="serviceId" required>${data.services.filter((service) => service.active).map((service) => `<option value="${service.id}">${escapeHtml(service.name)} — ${currency.format(service.price)}</option>`).join("")}</select></label>
        <div class="field-pair"><label><span>Data</span><input name="date" type="date" min="${today}" value="${today}" required></label><label><span>Horario</span><input name="time" type="time" value="09:00" required></label></div>
        <label><span>Profissional</span><select name="professional" required><option>Rafa Demo</option><option>Nico Teste</option></select></label>
        <button class="button button--primary button--wide" type="submit">Salvar agendamento</button>
      </form>`;
  }

  if (kind === "client") {
    content.innerHTML = `
      <div class="dialog__head"><p class="eyebrow">Base ficticia</p><h2>Novo cliente</h2><p>Use somente informacoes inventadas nesta demonstracao.</p></div>
      <form id="entityForm" class="dialog-form" data-kind="client">
        <label><span>Nome ficticio</span><input name="name" type="text" placeholder="Pessoa Demonstracao" required></label>
        <label><span>Email reservado</span><input name="email" type="email" placeholder="pessoa@exemplo.local" required></label>
        <label><span>Contato demonstrativo</span><input name="phone" type="text" inputmode="numeric" placeholder="00000000000"></label>
        <button class="button button--primary button--wide" type="submit">Adicionar cliente</button>
      </form>`;
  }

  if (kind === "service") {
    content.innerHTML = `
      <div class="dialog__head"><p class="eyebrow">Catalogo demo</p><h2>Novo servico</h2><p>O valor e a duracao serao salvos somente neste navegador.</p></div>
      <form id="entityForm" class="dialog-form" data-kind="service">
        <label><span>Nome do servico</span><input name="name" type="text" placeholder="Servico demonstrativo" required></label>
        <div class="field-pair"><label><span>Duracao (min)</span><input name="duration" type="number" min="5" step="5" value="30" required></label><label><span>Valor ficticio</span><input name="price" type="number" min="0" step="1" value="40" required></label></div>
        <button class="button button--primary button--wide" type="submit">Adicionar servico</button>
      </form>`;
  }

  $("#entityForm").addEventListener("submit", handleEntitySubmit);
  dialog.showModal();
}

function handleEntitySubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const values = Object.fromEntries(new FormData(form).entries());
  const kind = form.dataset.kind;

  if (kind === "appointment") DemoStore.addAppointment(values);
  if (kind === "client") DemoStore.addClient(values);
  if (kind === "service") DemoStore.addService(values);

  $("#entityDialog").close();
  refreshData();
  showToast(kind === "appointment" ? "Agendamento demonstrativo criado." : kind === "client" ? "Cliente ficticio adicionado." : "Servico demonstrativo adicionado.");
}

function handlePrimaryAction() {
  if (["dashboard", "appointments"].includes(currentView)) openDialog("appointment");
  if (currentView === "clients") openDialog("client");
  if (currentView === "services") openDialog("service");
}

$("#loginForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const valid = DemoStore.authenticate($("#loginInput").value, $("#passcodeInput").value);
  $("#loginError").hidden = valid;
  if (valid) showApp();
});

$("#logoutButton").addEventListener("click", () => {
  DemoStore.endSession();
  showLogin();
});

$("#resetButton").addEventListener("click", () => {
  if (!window.confirm("Restaurar todos os dados ficticios ao estado inicial?")) return;
  data = DemoStore.reset();
  renderCurrentView();
  showToast("Dados demonstrativos restaurados.");
});

$("#primaryAction").addEventListener("click", handlePrimaryAction);
$("#appointmentSearch").addEventListener("input", renderAppointments);
$("#clientSearch").addEventListener("input", renderClients);

document.addEventListener("click", (event) => {
  const viewButton = event.target.closest("[data-view]");
  if (viewButton) changeView(viewButton.dataset.view);

  const viewLink = event.target.closest("[data-view-link]");
  if (viewLink) changeView(viewLink.dataset.viewLink);

  const filter = event.target.closest("[data-status]");
  if (filter) {
    appointmentStatus = filter.dataset.status;
    $$("[data-status]").forEach((button) => button.classList.toggle("is-active", button === filter));
    renderAppointments();
  }

  const appointmentAction = event.target.closest("[data-appointment-action]");
  if (appointmentAction) {
    DemoStore.updateAppointmentStatus(appointmentAction.dataset.id, appointmentAction.dataset.appointmentAction);
    refreshData();
    showToast(appointmentAction.dataset.appointmentAction === "completed" ? "Atendimento marcado como concluido." : "Agendamento demonstrativo cancelado.");
  }

  const serviceToggle = event.target.closest("[data-service-toggle]");
  if (serviceToggle) {
    const service = DemoStore.toggleService(serviceToggle.dataset.serviceToggle);
    refreshData();
    showToast(service?.active ? "Servico ativado." : "Servico pausado.");
  }
});

if (DemoStore.hasSession()) showApp();
else showLogin();
