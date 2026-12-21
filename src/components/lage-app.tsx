import { useEffect, useState, type ReactNode } from "react";
import {
  createArea,
  createCustomerInvite,
  createAccessLink,
  createProject,
  demoInviteUrl,
  recordPayment,
  loadBooks,
  resetDemoData,
  resolveReply,
  saveArea,
  sendReply,
  switchDemoRole,
  toggleBlocker,
  updateProject,
  watchLage,
} from "@/lib/lage/api";
import type { Books, ProjectStand, ReplyKind } from "@/lib/lage/types";
import { AreaBoard, CustomerBoard, CustomerHome, MoneyBoard, NewProject, OwnerHome, ProjectBoard, ProjectCards, SearchHits } from "@/components/lage-home";
import { AccessGrant } from "@/components/lage-onboard";
import { ProjectView } from "@/components/lage-project";

type View =
  | { kind: "home" }
  | { kind: "customers" }
  | { kind: "projects" }
  | { kind: "areas" }
  | { kind: "money" }
  | { kind: "queue" }
  | { kind: "account" }
  | { kind: "customer"; id: string }
  | { kind: "project"; id: string };

export function LageApp() {
  const [books, setBooks] = useState<Books | null>(null);
  const [view, setView] = useState<View>({ kind: "home" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [introSeen, setIntroSeen] = useState(false);
  const [query, setQuery] = useState("");
  const [askCreate, setAskCreate] = useState(0);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        document.getElementById("lage-search")?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  async function refresh() {
    const next = await loadBooks();
    setBooks(next);
    setView((current) => {
      if (current.kind === "customer" && !next.customers.some((row) => row.id === current.id)) return { kind: "home" };
      if (current.kind === "project" && !next.projects.some((row) => row.id === current.id)) return { kind: "home" };
      if (next.role === "customer" && (current.kind === "customer" || current.kind === "customers" || current.kind === "money")) {
        return { kind: "home" };
      }
      return current;
    });
  }

  useEffect(() => {
    let gone = false;
    void refresh();
    const stop = watchLage(() => {
      if (!gone) void refresh().catch(() => {});
    });
    return () => {
      gone = true;
      stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function run(action: () => Promise<void>): Promise<boolean> {
    setBusy(true);
    setError("");
    try {
      await action();
      await refresh();
      return true;
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Something went wrong.");
      return false;
    } finally {
      setBusy(false);
    }
  }

  if (!books) return null;

  const shown = books;
  const owner = shown.role === "owner";
  const project = view.kind === "project" ? shown.projects.find((row) => row.id === view.id) : undefined;
  const customerId = view.kind === "customer" ? view.id : project?.customer_id || "";
  const customer = shown.customers.find((row) => row.id === customerId);
  const who = owner ? shown.profile.display_name?.trim() || "Alex" : shown.customers[0]?.name || "Client";
  const hot =
    shown.areas.filter(
      (area) => area.state === "waiting" || area.needs_from_customer.trim() || shown.replies.some((row) => row.state === "open" && row.area_id === area.id),
    ).length + shown.blockers.filter((row) => !row.resolved && row.needs_you).length;

  const crumb =
    view.kind === "project"
      ? project?.name || "Project"
      : view.kind === "customer"
        ? customer?.name || "Client"
        : (
            {
              home: "Overview",
              customers: "Clients",
              projects: "Projects",
              areas: "Workstreams",
              money: "Revenue",
              queue: owner ? "Waiting" : "Needs you",
              account: "Demo Settings",
            } as const
          )[view.kind];

  return (
    <AppShell
      active={view.kind === "customer" ? "customers" : view.kind === "project" ? "projects" : view.kind}
      owner={owner}
      crumb={crumb}
      counts={{
        home: hot || undefined,
        customers: shown.customers.length,
        projects: shown.projects.length,
        areas: shown.areas.length,
        queue: hot || undefined,
      }}
      query={query}
      onQuery={setQuery}
      onNav={(id) => setView({ kind: id })}
      who={who}
      roleLabel={owner ? "Operator" : "Client Portal"}
      hot={hot}
      onSwitchRole={() => void run(() => switchDemoRole(owner ? "customer" : "owner"))}
      onReset={() => void run(resetDemoData)}
      busy={busy}
      onCreate={
        owner
          ? () => {
              setAskCreate((value) => value + 1);
              setView({ kind: "customers" });
            }
          : undefined
      }
      createLabel="Add client"
    >
      {error ? <p className="error">{error}</p> : null}
      {query.trim() ? (
        <SearchHits
          books={shown}
          query={query}
          onOpenCustomer={(id) => setView({ kind: "customer", id })}
          onOpenProject={(id) => setView({ kind: "project", id })}
        />
      ) : null}
      {view.kind === "home" && owner ? (
        <OwnerHome
          books={shown}
          query={query}
          onOpenProject={(id) => setView({ kind: "project", id })}
          onToggleBlocker={(id) => void run(() => toggleBlocker(id))}
        />
      ) : null}
      {view.kind === "home" && !owner ? (
        <CustomerHome
          books={shown}
          introSeen={introSeen}
          onIntroSeen={() => setIntroSeen(true)}
          onOpenProject={(id) => setView({ kind: "project", id })}
        />
      ) : null}
      {view.kind === "customers" && owner ? (
        <CustomerBoard
          books={shown}
          query={query}
          busy={busy}
          askCreate={askCreate}
          onOpen={(id) => setView({ kind: "customer", id })}
          onCreate={async (input) => {
            const created: { customerId: string; token: string } = { customerId: "", token: "" };
            const ok = await run(async () => {
              const row = await createCustomerInvite({
                name: input.name,
                email: input.email,
                clientLabel: input.clientLabel,
              });
              created.customerId = row.customerId;
              created.token = row.token;
              if (input.projectName.trim()) {
                await createProject({
                  tenantId: books.profile.tenant_id,
                  customerId: row.customerId,
                  customerName: input.name.trim(),
                  name: input.projectName,
                  pipeline: input.pipeline,
                  visible: false,
                });
              }
            });
            return ok && created.token ? demoInviteUrl(created.token) : null;
          }}
        />
      ) : null}
      {view.kind === "projects" ? (
        <ProjectBoard
          books={shown}
          query={query}
          onOpen={(id) => setView({ kind: "project", id })}
          onCreate={
            owner
              ? (nextCustomerId, name, pipeline) => {
                  const person = shown.customers.find((row) => row.id === nextCustomerId);
                  if (!person) return Promise.resolve(false);
                  return run(() =>
                    createProject({
                      tenantId: books.profile.tenant_id,
                      customerId: nextCustomerId,
                      customerName: person.name,
                      name,
                      pipeline,
                    }),
                  );
                }
              : undefined
          }
        />
      ) : null}
      {view.kind === "areas" || view.kind === "queue" ? (
        <AreaBoard
          books={shown}
          query={query}
          onlyWaiting={view.kind === "queue"}
          onOpen={(id) => setView({ kind: "project", id })}
        />
      ) : null}
      {view.kind === "money" && owner ? (
        <MoneyBoard
          books={shown}
          busy={busy}
          onAdd={({ customerId: cid, amount, paidOn }) => {
            const person = books.customers.find((row) => row.id === cid);
            if (!person) return Promise.resolve(false);
            return run(() => recordPayment({ tenantId: books.profile.tenant_id, label: person.name, amount, paidOn }));
          }}
        />
      ) : null}
      {view.kind === "account" ? (
        <div className="stage-in">
          <div className="page-head">
            <div>
              <h1>Demo Settings</h1>
              <p className="subline">
                {who} · {owner ? "Operator View" : "Client Portal View"}
              </p>
            </div>
          </div>
          <section className="panel board-gap account">
            <p>All data runs locally in your browser using sample records. Switch roles to preview the isolated client portal, or reset the sample dataset anytime.</p>
            <div className="inline-actions">
              <button className="btn" type="button" disabled={busy} onClick={() => void run(() => switchDemoRole(owner ? "customer" : "owner"))}>
                {owner ? "Preview Client Portal" : "Switch to Operator View"}
              </button>
              <button className="ghost" type="button" disabled={busy} onClick={() => void run(resetDemoData)}>
                Reset sample data
              </button>
            </div>
          </section>
        </div>
      ) : null}
      {view.kind === "customer" && owner && customer ? (
        <div className="stage-in">
          <button className="quiet back" type="button" onClick={() => setView({ kind: "customers" })}>
            Clients
          </button>
          <div className="page-head">
            <div>
              <h1>{customer.name}</h1>
              <p className="subline">{customer.client_label ? `Entity · ${customer.client_label}` : customer.contact_email || "Client"}</p>
            </div>
          </div>
          <div className="panel board-gap">
            <ProjectCards
              books={shown}
              projects={shown.projects.filter((row) => row.customer_id === customer.id)}
              customer={customer}
              mode="owner"
              onOpen={(id) => setView({ kind: "project", id })}
            />
          </div>
          <NewProject
            busy={busy}
            onCreate={(name, pipeline) =>
              run(() =>
                createProject({
                  tenantId: books.profile.tenant_id,
                  customerId: customer.id,
                  customerName: customer.name,
                  name,
                  pipeline,
                }),
              )
            }
          />
          <AccessGrant
            customer={customer}
            busy={busy}
            onCreateLink={async (email) => {
              let token = "";
              const ok = await run(async () => {
                token = await createAccessLink({ customerId: customer.id, email });
              });
              return ok && token ? demoInviteUrl(token) : null;
            }}
          />
        </div>
      ) : null}
      {project ? (
        <ProjectView
          project={project}
          customer={customer}
          areas={shown.areas.filter((row) => row.project_id === project.id)}
          replies={shown.replies.filter((row) => shown.areas.some((area) => area.id === row.area_id && area.project_id === project.id))}
          mode={owner ? "owner" : "customer"}
          busy={busy}
          onBack={() => setView(owner && customer ? { kind: "customer", id: customer.id } : { kind: "home" })}
          onStand={(stand: ProjectStand) => void run(() => updateProject(project.id, { stand }))}
          onPipeline={(value) => void run(() => updateProject(project.id, { pipeline_eur: value }))}
          onProjectVisible={(visible) => void run(() => updateProject(project.id, { customer_visible: visible }))}
          onAreaVisible={(id, visible) => void run(() => saveArea(id, { customer_visible: visible }))}
          onCreateArea={async (input) => {
            const sort = books.areas.filter((row) => row.project_id === project.id).reduce((max, row) => Math.max(max, row.sort), 0) + 1;
            return run(() => createArea({ projectId: project.id, sort, ...input }));
          }}
          onSaveArea={(id, input) => run(() => saveArea(id, input))}
          onCloseArea={(id) => void run(() => saveArea(id, { state: "done" }))}
          onReply={(areaId, kind: ReplyKind, body) => {
            const customerIdForReply = shown.profile.customer_id;
            if (!customerIdForReply) return;
            void run(() => sendReply({ areaId, customerId: customerIdForReply, kind, body }));
          }}
          onResolve={(id) => void run(() => resolveReply(id))}
        />
      ) : null}
    </AppShell>
  );
}

function NavIcon({ kind }: { kind: "home" | "people" | "work" | "layers" | "bell" | "coin" | "user" }) {
  if (kind === "people") {
    return (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <circle cx="8" cy="5.2" r="2.1" stroke="currentColor" strokeWidth="1.4" />
        <path d="M3.2 13.1c.7-2.1 2.5-3.2 4.8-3.2s4.1 1.1 4.8 3.2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    );
  }
  if (kind === "work") {
    return (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path d="M3 6.2h10v6.3H3z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M6 6.2V4.8h4v1.4" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
      </svg>
    );
  }
  if (kind === "layers") {
    return (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path d="M8 2.4 13.2 5 8 7.6 2.8 5 8 2.4Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M2.8 8 8 10.6 13.2 8" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M2.8 11 8 13.6 13.2 11" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
      </svg>
    );
  }
  if (kind === "bell") {
    return (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path d="M4.2 6.4a3.8 3.8 0 0 1 7.6 0c0 3.2.8 4.2.8 4.2H3.4s.8-1 .8-4.2Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M6.7 12.2a1.3 1.3 0 0 0 2.6 0" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    );
  }
  if (kind === "coin") {
    return (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <ellipse cx="8" cy="4.6" rx="4.4" ry="1.8" stroke="currentColor" strokeWidth="1.4" />
        <path d="M3.6 4.6v6.2c0 1 2 1.8 4.4 1.8s4.4-.8 4.4-1.8V4.6" stroke="currentColor" strokeWidth="1.4" />
      </svg>
    );
  }
  if (kind === "user") {
    return (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <circle cx="8" cy="6" r="2.2" stroke="currentColor" strokeWidth="1.4" />
        <path d="M3.4 13.2c.6-2.2 2.3-3.3 4.6-3.3s4 1.1 4.6 3.3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <rect x="2.4" y="2.4" width="4.6" height="4.6" rx="1.2" stroke="currentColor" strokeWidth="1.4" />
      <rect x="9" y="2.4" width="4.6" height="4.6" rx="1.2" stroke="currentColor" strokeWidth="1.4" />
      <rect x="2.4" y="9" width="4.6" height="4.6" rx="1.2" stroke="currentColor" strokeWidth="1.4" />
      <rect x="9" y="9" width="4.6" height="4.6" rx="1.2" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

type ShellNav = "home" | "customers" | "projects" | "areas" | "money" | "queue" | "account";

function AppShell({
  active,
  owner,
  crumb,
  counts,
  query,
  onQuery,
  onNav,
  who,
  roleLabel,
  hot,
  onSwitchRole,
  onReset,
  busy,
  onCreate,
  createLabel,
  children,
}: {
  active: string;
  owner: boolean;
  crumb: string;
  counts: Partial<Record<ShellNav, number>>;
  query: string;
  onQuery: (value: string) => void;
  onNav: (id: ShellNav) => void;
  who: string;
  roleLabel: string;
  hot: number;
  onSwitchRole: () => void;
  onReset: () => void;
  busy: boolean;
  onCreate?: () => void;
  createLabel?: string;
  children: ReactNode;
}) {
  const [menu, setMenu] = useState(false);
  const items: { id: ShellNav; label: string; icon: "home" | "people" | "work" | "layers" | "bell" | "coin" }[] = owner
    ? [
        { id: "home", label: "Overview", icon: "home" },
        { id: "customers", label: "Clients", icon: "people" },
        { id: "projects", label: "Projects", icon: "work" },
        { id: "areas", label: "Workstreams", icon: "layers" },
        { id: "queue", label: "Waiting", icon: "bell" },
        { id: "money", label: "Revenue", icon: "coin" },
      ]
    : [
        { id: "home", label: "Overview", icon: "home" },
        { id: "projects", label: "Projects", icon: "work" },
        { id: "queue", label: "Needs you", icon: "bell" },
      ];

  return (
    <div className="frame">
      <div className={menu ? "sheet app dash menu-open" : "sheet app dash"}>
        <aside className="rail" aria-label="Navigation">
          <div className="brand">
            <span className="mark" aria-hidden="true">
              CC
            </span>
            <span>
              <strong>Command Center</strong>
              <em>Ops &amp; Client Portal</em>
            </span>
          </div>
          <label className="search">
            <input
              id="lage-search"
              type="search"
              value={query}
              onChange={(event) => onQuery(event.target.value)}
              placeholder="Search…"
              aria-label="Search"
            />
            <kbd aria-hidden="true">⌘K</kbd>
          </label>
          <nav className="navs">
            {items.map((item) => (
              <button
                key={item.id}
                className={active === item.id ? "nav on" : "nav"}
                type="button"
                onClick={() => {
                  setMenu(false);
                  onNav(item.id);
                }}
              >
                <NavIcon kind={item.icon} />
                <span className="label">{item.label}</span>
                {counts[item.id] != null ? <span className="count">{counts[item.id]}</span> : null}
              </button>
            ))}
          </nav>
          <div className="rail-foot">
            <button
              className={active === "account" ? "nav on" : "nav"}
              type="button"
              onClick={() => {
                setMenu(false);
                onNav("account");
              }}
            >
              <NavIcon kind="user" />
              <span className="label">Demo Settings</span>
            </button>
            <div className="me">
              <span className="avatar" aria-hidden="true">
                {who.slice(0, 1).toUpperCase()}
              </span>
              <span>
                <strong>{who}</strong>
                <em>{roleLabel}</em>
              </span>
            </div>
            <div className="foot-actions">
              <button
                className="quiet"
                type="button"
                disabled={busy}
                onClick={() => {
                  setMenu(false);
                  onSwitchRole();
                }}
              >
                {owner ? "Client view" : "Operator view"}
              </button>
              <button
                className="quiet"
                type="button"
                disabled={busy}
                onClick={() => {
                  setMenu(false);
                  onReset();
                }}
              >
                Reset
              </button>
            </div>
            <div style={{ marginTop: 10, paddingTop: 10, borderTop: "1px solid var(--color-line)", fontSize: 11, color: "var(--color-faint)", lineHeight: 1.4 }}>
              Interactive Demo · Built with Grok ·{" "}
              <a
                href="https://github.com/henkealex"
                target="_blank"
                rel="noreferrer"
                style={{ color: "var(--color-muted)", textDecoration: "underline", textUnderlineOffset: 2 }}
              >
                GitHub
              </a>
            </div>
          </div>
        </aside>
        <button
          type="button"
          className="menu-backdrop"
          aria-label="Close menu"
          onClick={() => setMenu(false)}
        />
        <main className="stage dash-stage">
          <div className="appbar">
            <button className="menu-btn" type="button" aria-label={menu ? "Close menu" : "Menu"} aria-expanded={menu} onClick={() => setMenu((open) => !open)}>
              <span />
              <span />
            </button>
            <strong className="crumb">{crumb}</strong>
            <div className="appbar-actions">
              <button className="icon-btn" type="button" aria-label="Waiting items" onClick={() => onNav("queue")}>
                <NavIcon kind="bell" />
                {hot > 0 ? <span className="badge">{hot}</span> : null}
              </button>
              {onCreate ? (
                <button className="btn" type="button" onClick={onCreate}>
                  {createLabel || "Add client"}
                </button>
              ) : null}
            </div>
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}
