import type { Area, Books, Customer, Project, ProjectStand, Reply, ReplyKind, Revenue } from "@/lib/lage/types";

const STORAGE_KEY = "ops-dashboard.demo.v1";

function isoDaysAgo(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function isoMonthDay(monthsAgo: number, dayOfMonth: number): string {
  const now = new Date();
  const d = new Date(now.getFullYear(), now.getMonth() - monthsAgo, Math.min(dayOfMonth, 28));
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function uid(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

export function createInitialData(): Books {
  const tenantId = "demo-tenant";
  const customers: Customer[] = [
    {
      id: "cust-northwind",
      tenant_id: tenantId,
      name: "Northwind Architecture",
      contact_email: "claire@northwind-arch.example",
      client_label: "Northwind Studio LLC",
    },
    {
      id: "cust-lumen",
      tenant_id: tenantId,
      name: "Lumen Health",
      contact_email: "david@lumenhealth.example",
      client_label: "Lumen Medical Group",
    },
    {
      id: "cust-harbor",
      tenant_id: tenantId,
      name: "Harbor Roasters",
      contact_email: "maya@harborroasters.example",
      client_label: null,
    },
    {
      id: "cust-cedar",
      tenant_id: tenantId,
      name: "Cedar & Stone",
      contact_email: "jonas@cedarstone.example",
      client_label: "Cedar & Stone Interiors",
    },
  ];

  const projects: Project[] = [
    {
      id: "proj-nw-web",
      tenant_id: tenantId,
      customer_id: "cust-northwind",
      name: "Portfolio & Studio Relaunch",
      client: "Northwind Architecture",
      status: "active",
      stand: "waiting_on_client",
      customer_visible: true,
      pipeline_eur: 4800,
    },
    {
      id: "proj-lumen-intake",
      tenant_id: tenantId,
      customer_id: "cust-lumen",
      name: "Patient Intake Automation",
      client: "Lumen Health",
      status: "active",
      stand: "in_progress",
      customer_visible: true,
      pipeline_eur: 6200,
    },
    {
      id: "proj-harbor-portal",
      tenant_id: tenantId,
      customer_id: "cust-harbor",
      name: "Wholesale Ordering Portal",
      client: "Harbor Roasters",
      status: "active",
      stand: "in_progress",
      customer_visible: true,
      pipeline_eur: 3500,
    },
    {
      id: "proj-cedar-launch",
      tenant_id: tenantId,
      customer_id: "cust-cedar",
      name: "Showroom Booking Microsite",
      client: "Cedar & Stone",
      status: "done",
      stand: "done",
      customer_visible: true,
      pipeline_eur: null,
    },
  ];

  const areas: Area[] = [
    {
      id: "area-nw-1",
      project_id: "proj-nw-web",
      title: "Homepage & Case Studies",
      sentence: "Final responsive layout is staged on preview with 6 architectural case studies.",
      needs_from_customer: "Please confirm the hero headline and the 3 featured project captions.",
      sort: 1,
      state: "waiting",
      customer_visible: true,
    },
    {
      id: "area-nw-2",
      project_id: "proj-nw-web",
      title: "DNS & Edge Deployment",
      sentence: "Cloudflare Pages build pipeline is green and waiting for domain cutover.",
      needs_from_customer: "",
      sort: 2,
      state: "active",
      customer_visible: true,
    },
    {
      id: "area-nw-3",
      project_id: "proj-nw-web",
      title: "Internal QA Checklist",
      sentence: "Lighthouse mobile score at 99/100; dark-mode contrast audit passed.",
      needs_from_customer: "",
      sort: 3,
      state: "done",
      customer_visible: false,
    },
    {
      id: "area-lumen-1",
      project_id: "proj-lumen-intake",
      title: "Intake Form Logic",
      sentence: "Conditional triage branches are live in staging and synced to the calendar.",
      needs_from_customer: "Sign off on the privacy notice wording before we enable SMS reminders.",
      sort: 1,
      state: "waiting",
      customer_visible: true,
    },
    {
      id: "area-lumen-2",
      project_id: "proj-lumen-intake",
      title: "Automated Email Confirmations",
      sentence: "Transactional templates and DKIM records are verified.",
      needs_from_customer: "",
      sort: 2,
      state: "active",
      customer_visible: true,
    },
    {
      id: "area-harbor-1",
      project_id: "proj-harbor-portal",
      title: "Roast Schedule Feed",
      sentence: "Weekly SKU availability updates automatically from the inventory sheet.",
      needs_from_customer: "",
      sort: 1,
      state: "active",
      customer_visible: true,
    },
    {
      id: "area-cedar-1",
      project_id: "proj-cedar-launch",
      title: "Launch & Analytics",
      sentence: "Live on custom domain with privacy-first pageview tracking enabled.",
      needs_from_customer: "",
      sort: 1,
      state: "done",
      customer_visible: true,
    },
  ];

  const replies: Reply[] = [
    {
      id: "rep-nw-1",
      area_id: "area-nw-1",
      customer_id: "cust-northwind",
      kind: "approved",
      body: "Hero headline looks great — let's swap the second caption to 'Timber Pavilion, 2026'.",
      state: "open",
      created_at: new Date().toISOString(),
    },
  ];

  const revenues: Revenue[] = [
    { id: "rev-1", label: "Northwind Architecture · Milestone 1", amount_eur: 4800, paid_on: isoDaysAgo(2) },
    { id: "rev-2", label: "Lumen Health · Discovery & Architecture", amount_eur: 3600, paid_on: isoDaysAgo(6) },
    { id: "rev-3", label: "Cedar & Stone · Final Launch", amount_eur: 4200, paid_on: isoMonthDay(1, 18) },
    { id: "rev-4", label: "Harbor Roasters · Sprint 1", amount_eur: 3500, paid_on: isoMonthDay(1, 6) },
    { id: "rev-5", label: "Northwind Architecture · Brand Audit", amount_eur: 2900, paid_on: isoMonthDay(2, 14) },
    { id: "rev-6", label: "Lumen Health · Retainer", amount_eur: 4500, paid_on: isoMonthDay(3, 10) },
    { id: "rev-7", label: "Cedar & Stone · Deposit", amount_eur: 3800, paid_on: isoMonthDay(4, 21) },
    { id: "rev-8", label: "Harbor Roasters · Design System", amount_eur: 5100, paid_on: isoMonthDay(5, 12) },
  ];

  return {
    profile: {
      id: "demo-owner",
      tenant_id: tenantId,
      display_name: "Alex",
      role: "owner",
      customer_id: "cust-northwind",
    },
    role: "owner",
    customers,
    projects,
    areas,
    replies,
    revenues,
    blockers: [
      { id: "blk-1", title: "Approve Lumen Health DPA before staging handoff", needs_you: true, resolved: false },
      { id: "blk-2", title: "Harbor Roasters wholesale tax ID pending from accounting", needs_you: false, resolved: false },
    ],
  };
}

let state: Books | null = null;
const listeners = new Set<() => void>();

function notify() {
  for (const fn of listeners) fn();
}

function readState(): Books {
  if (state) return state;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Books;
      if (parsed && Array.isArray(parsed.projects) && Array.isArray(parsed.customers)) {
        state = parsed;
        return state;
      }
    }
  } catch {
    // Ignore storage errors and use fresh demo data
  }
  state = createInitialData();
  persist(state);
  return state;
}

function persist(next: Books) {
  state = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore quota/private mode errors
  }
  notify();
}

export async function loadBooks(): Promise<Books> {
  const current = readState();
  if (current.role === "customer") {
    const customerId = current.profile.customer_id || current.customers[0]?.id || null;
    const customers = current.customers.filter((c) => c.id === customerId);
    const projects = current.projects.filter((p) => p.customer_id === customerId && p.customer_visible);
    const projectIds = new Set(projects.map((p) => p.id));
    const areas = current.areas.filter((a) => projectIds.has(a.project_id) && a.customer_visible !== false);
    const areaIds = new Set(areas.map((a) => a.id));
    const replies = current.replies.filter((r) => areaIds.has(r.area_id));
    return {
      ...current,
      customers,
      projects,
      areas,
      replies,
      revenues: [],
      blockers: [],
    };
  }
  return structuredClone(current);
}

export function watchLage(onChange: () => void): () => void {
  listeners.add(onChange);
  return () => listeners.delete(onChange);
}

export async function switchDemoRole(role: "owner" | "customer"): Promise<void> {
  const current = readState();
  persist({
    ...current,
    role,
    profile: {
      ...current.profile,
      role,
      customer_id: current.customers[0]?.id ?? null,
    },
  });
}

export async function resetDemoData(): Promise<void> {
  persist(createInitialData());
}

export async function toggleBlocker(id: string): Promise<void> {
  const current = readState();
  persist({
    ...current,
    blockers: current.blockers.map((b) => (b.id === id ? { ...b, resolved: !b.resolved } : b)),
  });
}

export async function createCustomerInvite(input: {
  name: string;
  email: string;
  clientLabel?: string;
}): Promise<{ customerId: string; token: string }> {
  const current = readState();
  const id = uid("cust");
  const customer: Customer = {
    id,
    tenant_id: current.profile.tenant_id,
    name: input.name.trim(),
    contact_email: input.email.trim() || null,
    client_label: input.clientLabel?.trim() || null,
  };
  persist({ ...current, customers: [...current.customers, customer] });
  return { customerId: id, token: `demo-${id}` };
}

export async function createAccessLink(input: { customerId: string; email: string }): Promise<string> {
  const current = readState();
  persist({
    ...current,
    customers: current.customers.map((c) =>
      c.id === input.customerId ? { ...c, contact_email: input.email.trim() || c.contact_email } : c,
    ),
  });
  return `demo-link-${input.customerId}`;
}

export async function createProject(input: {
  tenantId: string;
  customerId: string;
  customerName: string;
  name: string;
  pipeline: number | null;
  visible?: boolean;
}): Promise<void> {
  const current = readState();
  const project: Project = {
    id: uid("proj"),
    tenant_id: input.tenantId,
    customer_id: input.customerId,
    name: input.name.trim(),
    client: input.customerName,
    status: "active",
    stand: "in_progress",
    customer_visible: input.visible ?? false,
    pipeline_eur: input.pipeline,
  };
  persist({ ...current, projects: [project, ...current.projects] });
}

export async function updateProject(
  id: string,
  patch: Partial<Pick<Project, "stand" | "pipeline_eur" | "customer_visible">>,
): Promise<void> {
  const current = readState();
  persist({
    ...current,
    projects: current.projects.map((p) =>
      p.id === id
        ? {
            ...p,
            ...patch,
            status: patch.stand === "done" ? "done" : patch.stand ? "active" : p.status,
          }
        : p,
    ),
  });
}

export async function createArea(input: {
  projectId: string;
  sort: number;
  title: string;
  sentence: string;
  needs: string;
}): Promise<void> {
  const current = readState();
  const needs = input.needs.trim();
  const area: Area = {
    id: uid("area"),
    project_id: input.projectId,
    title: input.title.trim(),
    sentence: input.sentence.trim(),
    needs_from_customer: needs,
    sort: input.sort,
    state: needs ? "waiting" : "active",
    customer_visible: true,
  };
  persist({ ...current, areas: [...current.areas, area] });
}

export async function saveArea(
  id: string,
  patch: Partial<{ title: string; sentence: string; needs: string; state: Area["state"]; customer_visible: boolean }>,
): Promise<void> {
  const current = readState();
  persist({
    ...current,
    areas: current.areas.map((a) => {
      if (a.id !== id) return a;
      const nextNeeds = patch.needs !== undefined ? patch.needs.trim() : a.needs_from_customer;
      const nextState = patch.state ?? (patch.needs !== undefined ? (nextNeeds ? "waiting" : "active") : a.state);
      return {
        ...a,
        title: patch.title !== undefined ? patch.title.trim() : a.title,
        sentence: patch.sentence !== undefined ? patch.sentence.trim() : a.sentence,
        needs_from_customer: nextNeeds,
        state: nextState,
        customer_visible: patch.customer_visible !== undefined ? patch.customer_visible : a.customer_visible,
      };
    }),
  });
}

export async function sendReply(input: {
  areaId: string;
  customerId: string;
  kind: ReplyKind;
  body: string;
}): Promise<void> {
  const current = readState();
  const reply: Reply = {
    id: uid("rep"),
    area_id: input.areaId,
    customer_id: input.customerId,
    kind: input.kind,
    body: input.body.trim(),
    state: "open",
    created_at: new Date().toISOString(),
  };
  persist({ ...current, replies: [reply, ...current.replies] });
}

export async function resolveReply(id: string): Promise<void> {
  const current = readState();
  const target = current.replies.find((r) => r.id === id);
  persist({
    ...current,
    replies: current.replies.map((r) => (r.id === id ? { ...r, state: "resolved" } : r)),
    areas: target
      ? current.areas.map((a) => (a.id === target.area_id ? { ...a, needs_from_customer: "", state: "active" } : a))
      : current.areas,
  });
}

export async function recordPayment(input: {
  tenantId: string;
  label: string;
  amount: number;
  paidOn: string;
}): Promise<void> {
  const current = readState();
  const row: Revenue = {
    id: uid("rev"),
    label: input.label,
    amount_eur: input.amount,
    paid_on: input.paidOn,
  };
  persist({ ...current, revenues: [row, ...current.revenues] });
}

export function demoInviteUrl(token: string): string {
  return `${window.location.origin}/?invite=${encodeURIComponent(token)}`;
}
