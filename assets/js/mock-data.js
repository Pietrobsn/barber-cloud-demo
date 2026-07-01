const isoDate = (offset = 0) => {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + offset);
  return date.toISOString().slice(0, 10);
};

export const DEMO_ACCESS = Object.freeze({
  login: "demo@barbercloud.local",
  passcode: "Demo@123"
});

export function createDemoState() {
  return {
    version: 1,
    profile: {
      businessName: "Barbearia Horizonte Demo",
      ownerName: "Gestor Demo"
    },
    clients: [
      { id: "cli-1", name: "Alex Exemplo", email: "alex@exemplo.local", phone: "00000000001", visits: 8, lastVisit: isoDate(-7), status: "active" },
      { id: "cli-2", name: "Bia Ficticia", email: "bia@exemplo.local", phone: "00000000002", visits: 5, lastVisit: isoDate(-13), status: "active" },
      { id: "cli-3", name: "Caio Demonstracao", email: "caio@exemplo.local", phone: "00000000003", visits: 11, lastVisit: isoDate(-3), status: "active" },
      { id: "cli-4", name: "Dani Portfolio", email: "dani@exemplo.local", phone: "00000000004", visits: 3, lastVisit: isoDate(-21), status: "active" },
      { id: "cli-5", name: "Eli Pessoa Teste", email: "eli@exemplo.local", phone: "00000000005", visits: 1, lastVisit: isoDate(-32), status: "inactive" }
    ],
    services: [
      { id: "srv-1", name: "Corte classico", duration: 40, price: 48, active: true },
      { id: "srv-2", name: "Barba completa", duration: 30, price: 36, active: true },
      { id: "srv-3", name: "Corte + barba", duration: 65, price: 76, active: true },
      { id: "srv-4", name: "Acabamento", duration: 20, price: 24, active: true },
      { id: "srv-5", name: "Tratamento capilar", duration: 35, price: 42, active: false }
    ],
    appointments: [
      { id: "apt-1", clientId: "cli-1", serviceId: "srv-3", date: isoDate(0), time: "09:00", status: "confirmed", professional: "Rafa Demo" },
      { id: "apt-2", clientId: "cli-2", serviceId: "srv-1", date: isoDate(0), time: "10:30", status: "confirmed", professional: "Nico Teste" },
      { id: "apt-3", clientId: "cli-3", serviceId: "srv-2", date: isoDate(0), time: "14:00", status: "pending", professional: "Rafa Demo" },
      { id: "apt-4", clientId: "cli-4", serviceId: "srv-4", date: isoDate(0), time: "16:30", status: "confirmed", professional: "Nico Teste" },
      { id: "apt-5", clientId: "cli-3", serviceId: "srv-3", date: isoDate(-1), time: "11:00", status: "completed", professional: "Rafa Demo" },
      { id: "apt-6", clientId: "cli-1", serviceId: "srv-1", date: isoDate(-2), time: "15:30", status: "completed", professional: "Nico Teste" },
      { id: "apt-7", clientId: "cli-5", serviceId: "srv-2", date: isoDate(1), time: "09:30", status: "pending", professional: "Rafa Demo" },
      { id: "apt-8", clientId: "cli-2", serviceId: "srv-3", date: isoDate(2), time: "13:00", status: "confirmed", professional: "Nico Teste" },
      { id: "apt-9", clientId: "cli-4", serviceId: "srv-1", date: isoDate(3), time: "17:00", status: "confirmed", professional: "Rafa Demo" }
    ]
  };
}
