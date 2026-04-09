import { CommonModule } from "@angular/common";
import { Component } from "@angular/core";
import { FormsModule } from "@angular/forms";

type Role = "user" | "it" | "admin";
type TicketStatus = "pending" | "active" | "completed";

type Panel =
  | "dashboard"
  | "create-ticket"
  | "my-ticket"
  | "ticket-queue"
  | "my-assignment"
  | "all-tickets"
  | "audit-log"
  | "users";

interface HardwareSpecs {
  brand: string;
  model: string;
  os: string;
  ram: string;
  notes: string;
}

interface Account {
  username: string;
  password: string;
  role: Role;
  email: string;
  dept: string;
  dob: string;
  hw: HardwareSpecs | null;
}

interface Ticket {
  id: string;
  subject: string;
  desc: string;
  category: string;
  priority: "Low" | "Medium" | "High" | "Critical";
  status: TicketStatus;
  owner: string;
  assignedTo: string | null;
  createdAt: string;
  updatedAt: string;
  hw: HardwareSpecs;
}

interface AuditEntry {
  icon: string;
  msg: string;
  time: string;
}

@Component({
  selector: "app-pulse-protection",
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: "./pulse-protection.component.html",
  styleUrl: "./pulse-protection.component.css",
})
export class PulseProtectionComponent {
  activeView: "login" | "register" | "dash" = "login";
  currentPanel: Panel = "dashboard";

  loginUser = "";
  loginPass = "";
  showLoginPass = false;

  regRole: Role = "user";
  regUser = "";
  regEmail = "";
  regDob = "";
  regDept = "";
  regPass = "";
  regPass2 = "";
  showRegPass = false;
  showRegPass2 = false;

  regHw: HardwareSpecs = {
    brand: "",
    model: "",
    os: "",
    ram: "",
    notes: "",
  };

  createSubject = "";
  createCategory = "";
  createPriority: "" | Ticket["priority"] = "";
  createDesc = "";
  createHw: HardwareSpecs = {
    brand: "",
    model: "",
    os: "",
    ram: "",
    notes: "",
  };

  loginErr = "";
  registerErr = "";
  createErr = "";

  currentUser: Account | null = null;
  selectedTicketId: string | null = null;

  toastVisible = false;
  toastIcon = "OK";
  toastMsg = "";
  private toastTimer: number | null = null;

  assignModalOpen = false;
  deleteModalOpen = false;
  pendingAssignTicketId: string | null = null;
  pendingDeleteTicketId: string | null = null;

  accounts: Account[] = [
    {
      username: "user1",
      password: "pass123",
      role: "user",
      email: "user1@company.com",
      dept: "Engineering",
      dob: "01-15-1995",
      hw: {
        brand: "Dell",
        model: "Latitude 5540",
        os: "Windows 11",
        ram: "16 GB",
        notes: "Dual monitors",
      },
    },
    {
      username: "user2",
      password: "pass123",
      role: "user",
      email: "user2@company.com",
      dept: "Finance",
      dob: "03-22-1990",
      hw: {
        brand: "HP",
        model: "EliteBook 840",
        os: "Windows 10",
        ram: "8 GB",
        notes: "",
      },
    },
    {
      username: "it1",
      password: "pass123",
      role: "it",
      email: "it1@company.com",
      dept: "IT",
      dob: "06-10-1992",
      hw: null,
    },
    {
      username: "it2",
      password: "pass123",
      role: "it",
      email: "it2@company.com",
      dept: "IT",
      dob: "09-05-1988",
      hw: null,
    },
    {
      username: "admin",
      password: "pass123",
      role: "admin",
      email: "admin@company.com",
      dept: "IT",
      dob: "11-01-1985",
      hw: null,
    },
  ];

  tickets: Ticket[] = [
    {
      id: "TKT-0001",
      subject: "VPN not connecting after password reset",
      desc: "I reset my company password yesterday and now the VPN client gives error code 691.",
      category: "Network",
      priority: "High",
      status: "active",
      owner: "user1",
      assignedTo: "it1",
      createdAt: "2026-03-20 09:14",
      updatedAt: "2026-03-20 10:02",
      hw: {
        brand: "Dell",
        model: "Latitude 5540",
        os: "Windows 11",
        ram: "16 GB",
        notes: "Dual monitors",
      },
    },
    {
      id: "TKT-0002",
      subject: "Outlook calendar not syncing on macOS",
      desc: "Calendar events from other team members are not appearing.",
      category: "Software",
      priority: "Medium",
      status: "pending",
      owner: "user2",
      assignedTo: null,
      createdAt: "2026-03-21 14:30",
      updatedAt: "2026-03-21 14:30",
      hw: {
        brand: "Apple",
        model: "MacBook Pro 14",
        os: "macOS Sonoma",
        ram: "16 GB",
        notes: "",
      },
    },
    {
      id: "TKT-0003",
      subject: "Printer offline",
      desc: "Printer keeps showing offline status after restart.",
      category: "Hardware",
      priority: "Low",
      status: "completed",
      owner: "user1",
      assignedTo: "it2",
      createdAt: "2026-03-18 11:00",
      updatedAt: "2026-03-19 15:45",
      hw: {
        brand: "Dell",
        model: "Latitude 5540",
        os: "Windows 11",
        ram: "16 GB",
        notes: "",
      },
    },
  ];

  auditLog: AuditEntry[] = [
    {
      icon: "T",
      msg: "Ticket TKT-0001 created by user1",
      time: "2026-03-20 09:14",
    },
    {
      icon: "A",
      msg: "Ticket TKT-0001 accepted by it1 and marked active",
      time: "2026-03-20 10:02",
    },
    {
      icon: "T",
      msg: "Ticket TKT-0002 created by user2",
      time: "2026-03-21 14:30",
    },
    {
      icon: "C",
      msg: "Ticket TKT-0003 marked completed by it2",
      time: "2026-03-19 15:45",
    },
  ];

  get topbarTitle(): string {
    const titles: Record<Panel, string> = {
      dashboard: "Dashboard",
      "create-ticket": "Create Ticket",
      "my-ticket": "My Ticket",
      "ticket-queue": "Ticket Queue",
      "my-assignment": "My Assignment",
      "all-tickets": "All Tickets",
      "audit-log": "Audit Log",
      users: "User Management",
    };
    return titles[this.currentPanel];
  }

  get sidebarItems(): { panel: Panel; label: string }[] {
    if (!this.currentUser) return [];
    if (this.currentUser.role === "user") {
      return [
        { panel: "dashboard", label: "Dashboard" },
        { panel: "create-ticket", label: "Open Ticket" },
        { panel: "my-ticket", label: "My Ticket" },
      ];
    }
    if (this.currentUser.role === "it") {
      return [
        { panel: "dashboard", label: "Dashboard" },
        { panel: "ticket-queue", label: "Ticket Queue" },
        { panel: "my-assignment", label: "My Assignment" },
      ];
    }
    return [
      { panel: "dashboard", label: "Dashboard" },
      { panel: "all-tickets", label: "All Tickets" },
      { panel: "audit-log", label: "Audit Log" },
      { panel: "users", label: "User Management" },
    ];
  }

  get myTickets(): Ticket[] {
    if (!this.currentUser) return [];
    return this.tickets.filter((t) => t.owner === this.currentUser!.username);
  }

  get myOpenTicket(): Ticket | undefined {
    return this.myTickets.find(
      (t) => t.status === "active" || t.status === "pending",
    );
  }

  get myActiveAssignment(): Ticket | undefined {
    if (!this.currentUser) return undefined;
    return this.tickets.find(
      (t) =>
        t.assignedTo === this.currentUser!.username && t.status === "active",
    );
  }

  get pendingTickets(): Ticket[] {
    return this.tickets.filter((t) => t.status === "pending");
  }

  get selectedTicket(): Ticket | undefined {
    if (!this.selectedTicketId) return undefined;
    return this.tickets.find((t) => t.id === this.selectedTicketId);
  }

  show(view: "login" | "register" | "dash"): void {
    this.activeView = view;
  }

  goPanel(panel: Panel): void {
    this.currentPanel = panel;
    this.selectedTicketId = null;
    this.createErr = "";
  }

  doLogin(): void {
    this.loginErr = "";
    if (!this.loginUser.trim() || !this.loginPass) {
      this.loginErr = "Username and password are required.";
      return;
    }

    const acc = this.accounts.find(
      (a) =>
        a.username === this.loginUser.trim() && a.password === this.loginPass,
    );

    if (!acc) {
      this.loginErr = "Invalid username or password.";
      return;
    }

    this.currentUser = acc;
    this.currentPanel = "dashboard";
    this.show("dash");
    this.toast("OK", `Welcome back, ${acc.username}`);
  }

  doRegister(): void {
    this.registerErr = "";

    if (
      !this.regUser ||
      !this.regEmail ||
      !this.regDob ||
      !this.regDept ||
      !this.regPass ||
      !this.regPass2
    ) {
      this.registerErr = "Please fill in all required fields.";
      return;
    }

    if (this.regPass !== this.regPass2) {
      this.registerErr = "Passwords do not match.";
      return;
    }

    if (this.regPass.length < 6) {
      this.registerErr = "Password must be at least 6 characters.";
      return;
    }

    if (this.accounts.some((a) => a.username === this.regUser.trim())) {
      this.registerErr = "Username already exists.";
      return;
    }

    const newAccount: Account = {
      username: this.regUser.trim(),
      password: this.regPass,
      role: this.regRole,
      email: this.regEmail.trim(),
      dept: this.regDept,
      dob: this.regDob,
      hw: this.regRole === "user" ? { ...this.regHw } : null,
    };

    this.accounts.push(newAccount);
    this.addLog(
      "U",
      `New ${this.regRole} account registered: ${newAccount.username}`,
    );
    this.toast("OK", "Account created. Please sign in.");
    this.resetRegisterForm();
    this.show("login");
  }

  doLogout(): void {
    this.currentUser = null;
    this.activeView = "login";
    this.loginPass = "";
    this.showLoginPass = false;
    this.toast("BYE", "Signed out");
  }

  selectRole(role: Role): void {
    this.regRole = role;
  }

  get strength(): { width: string; label: string; color: string } {
    const value = this.regPass;
    if (!value) {
      return { width: "0%", label: "Enter a password", color: "#4a5570" };
    }

    let score = 0;
    if (value.length >= 8) score++;
    if (/[A-Z]/.test(value)) score++;
    if (/[0-9]/.test(value)) score++;
    if (/[^A-Za-z0-9]/.test(value)) score++;
    if (value.length >= 12) score++;

    const levels = [
      { width: "20%", color: "#ff4545", label: "Weak" },
      { width: "40%", color: "#ff6b35", label: "Fair" },
      { width: "60%", color: "#ffe066", label: "Good" },
      { width: "80%", color: "#7b61ff", label: "Strong" },
      { width: "100%", color: "#00d48a", label: "Excellent" },
    ];

    return levels[Math.max(0, score - 1)] || levels[0];
  }

  canCreateTicket(): boolean {
    return !this.myOpenTicket;
  }

  submitTicket(): void {
    this.createErr = "";

    if (!this.currentUser) return;
    if (!this.canCreateTicket()) {
      this.createErr = "You can only have one open ticket at a time.";
      return;
    }

    if (
      !this.createSubject ||
      !this.createCategory ||
      !this.createPriority ||
      !this.createDesc
    ) {
      this.createErr = "Please fill in all required fields.";
      return;
    }

    const id = `TKT-${String(this.tickets.length + 1).padStart(4, "0")}`;
    const now = this.fmtNow();

    const ticket: Ticket = {
      id,
      subject: this.createSubject.trim(),
      desc: this.createDesc.trim(),
      category: this.createCategory,
      priority: this.createPriority,
      status: "pending",
      owner: this.currentUser.username,
      assignedTo: null,
      createdAt: now,
      updatedAt: now,
      hw: {
        brand: this.createHw.brand,
        model: this.createHw.model,
        os: this.createHw.os,
        ram: this.createHw.ram,
        notes: this.createHw.notes,
      },
    };

    this.tickets.push(ticket);
    this.addLog("T", `Ticket ${id} opened by ${this.currentUser.username}`);
    this.toast("OK", `Ticket ${id} submitted.`);
    this.resetCreateForm();
    this.goPanel("my-ticket");
  }

  viewTicket(id: string): void {
    this.selectedTicketId = id;
  }

  backFromTicket(): void {
    if (!this.currentUser) return;
    if (this.currentUser.role === "user") this.currentPanel = "my-ticket";
    else if (this.currentUser.role === "it")
      this.currentPanel = "my-assignment";
    else this.currentPanel = "all-tickets";
    this.selectedTicketId = null;
  }

  openAssignModal(id: string): void {
    this.pendingAssignTicketId = id;
    this.assignModalOpen = true;
  }

  confirmAssign(): void {
    if (!this.currentUser || !this.pendingAssignTicketId) return;

    const ticket = this.tickets.find(
      (t) => t.id === this.pendingAssignTicketId,
    );
    if (!ticket) return;
    if (this.myActiveAssignment) {
      this.toast("WARN", "You already have one active assignment.");
      this.assignModalOpen = false;
      return;
    }

    ticket.status = "active";
    ticket.assignedTo = this.currentUser.username;
    ticket.updatedAt = this.fmtNow();
    this.addLog(
      "A",
      `Ticket ${ticket.id} accepted by ${this.currentUser.username}`,
    );
    this.toast("OK", `${ticket.id} assigned to you.`);

    this.assignModalOpen = false;
    this.pendingAssignTicketId = null;
    this.goPanel("my-assignment");
  }

  markComplete(id: string): void {
    if (!this.currentUser) return;
    const ticket = this.tickets.find((t) => t.id === id);
    if (!ticket) return;

    ticket.status = "completed";
    ticket.updatedAt = this.fmtNow();
    this.addLog("C", `Ticket ${id} completed by ${this.currentUser.username}`);
    this.toast("OK", `${id} marked completed.`);

    if (this.currentPanel === "my-assignment") {
      this.goPanel("dashboard");
    }
  }

  openDeleteModal(id: string): void {
    this.pendingDeleteTicketId = id;
    this.deleteModalOpen = true;
  }

  confirmDelete(): void {
    if (!this.pendingDeleteTicketId || !this.currentUser) return;

    const ticket = this.tickets.find(
      (t) => t.id === this.pendingDeleteTicketId,
    );
    if (!ticket || ticket.status !== "completed") {
      this.toast("WARN", "Only completed tickets can be deleted.");
      this.deleteModalOpen = false;
      return;
    }

    this.tickets = this.tickets.filter((t) => t.id !== ticket.id);
    this.addLog(
      "D",
      `Ticket ${ticket.id} deleted by ${this.currentUser.username}`,
    );
    this.toast("OK", `${ticket.id} deleted.`);

    this.deleteModalOpen = false;
    this.pendingDeleteTicketId = null;
    this.selectedTicketId = null;
  }

  closeAssignModal(): void {
    this.assignModalOpen = false;
    this.pendingAssignTicketId = null;
  }

  closeDeleteModal(): void {
    this.deleteModalOpen = false;
    this.pendingDeleteTicketId = null;
  }

  statusClass(status: TicketStatus): string {
    const map: Record<TicketStatus, string> = {
      pending: "badge-pending",
      active: "badge-active",
      completed: "badge-completed",
    };
    return map[status];
  }

  priorityClass(priority: Ticket["priority"]): string {
    const map: Record<Ticket["priority"], string> = {
      Low: "badge-user",
      Medium: "badge-it",
      High: "badge-active",
      Critical: "badge-critical",
    };
    return map[priority];
  }

  roleClass(role: Role): string {
    const map: Record<Role, string> = {
      user: "badge-user",
      it: "badge-it",
      admin: "badge-admin",
    };
    return map[role];
  }

  roleLabel(role: Role): string {
    if (role === "it") return "IT Assist";
    if (role === "admin") return "Admin";
    return "User";
  }

  roleTitle(role: Role): string {
    if (role === "admin") return "Administrator";
    if (role === "it") return "IT Assistant";
    return "User";
  }

  private fmtNow(): string {
    return new Date().toISOString().slice(0, 16).replace("T", " ");
  }

  private addLog(icon: string, msg: string): void {
    this.auditLog.push({ icon, msg, time: this.fmtNow() });
  }

  private toast(icon: string, msg: string): void {
    this.toastIcon = icon;
    this.toastMsg = msg;
    this.toastVisible = true;

    if (this.toastTimer) {
      window.clearTimeout(this.toastTimer);
    }

    this.toastTimer = window.setTimeout(() => {
      this.toastVisible = false;
    }, 3000);
  }

  private resetRegisterForm(): void {
    this.regRole = "user";
    this.regUser = "";
    this.regEmail = "";
    this.regDob = "";
    this.regDept = "";
    this.regPass = "";
    this.regPass2 = "";
    this.showRegPass = false;
    this.showRegPass2 = false;
    this.regHw = { brand: "", model: "", os: "", ram: "", notes: "" };
    this.registerErr = "";
  }

  private resetCreateForm(): void {
    this.createSubject = "";
    this.createCategory = "";
    this.createPriority = "";
    this.createDesc = "";

    const hw = this.currentUser?.hw;
    this.createHw = {
      brand: hw?.brand || "",
      model: hw?.model || "",
      os: hw?.os || "",
      ram: hw?.ram || "",
      notes: hw?.notes || "",
    };

    this.createErr = "";
  }
}
