import { useEffect, useState } from "react";
import { Onboard, type OnboardInput } from "@/components/lage-onboard";
import { day, euro, kindLabel, parseEuro, sameMonth, sameYear, standLabel } from "@/lib/lage/format";
import type { Area, Books, Customer, Project, Reply } from "@/lib/lage/types";

type WaitRow = {
  area: Area;
  project?: Project;
  customer?: Customer;
  reply?: Reply;
};

export function OwnerHome({
  books,
  query,
  onOpenProject,
  onToggleBlocker,
}: {
  books: Books;
  query: string;
  onOpenProject: (id: string) => void;
  onToggleBlocker?: (id: string) => void;
}) {
  const waiting = waitingRows(books, query);
  const first = waiting[0];
  const blockers = books.blockers.filter((row) => !row.resolved && matches(query, row.title));
  const needsYou = blockers.filter((row) => row.needs_you);
  const active = books.projects.filter((row) => row.status !== "done" && row.stand !== "done" && matches(query, row.name, row.client));
  const firstNeed = needsYou[0];
  return (
    <div className="stage-in">
      {first ? (
        <NextLine row={first} onOpen={onOpenProject} />
      ) : firstNeed ? (
        <>
          <p className="kicker">Needs your attention</p>
          <h1 className="brief">{firstNeed.title}</h1>
          <p className="sentence">{needsYou.length === 1 ? "One open blocker is waiting on you." : `${needsYou.length} open blockers are waiting on you.`}</p>
        </>
      ) : (
        <>
          <p className="kicker">Up next</p>
          <h1>Nothing is waiting.</h1>
          <p className="subline">All client workstreams are clear.</p>
        </>
      )}
      {waiting.length > 1 ? (
        <section className="panel board-gap wait-list">
          <div className="panel-head">
            <h2>Also waiting</h2>
          </div>
          {waiting.slice(1).map((row) => (
            <button key={row.area.id} type="button" className="trow" onClick={() => row.project && onOpenProject(row.project.id)}>
              <span>
                <b>{lineFor(row)}</b>
                <small>{detailFor(row)}</small>
              </span>
              <span className="open-word">Open</span>
            </button>
          ))}
        </section>
      ) : null}
      {blockers.length > 0 ? (
        <section className="panel board-gap">
          <div className="panel-head">
            <h2>Blockers</h2>
          </div>
          {blockers.map((row) => (
            <div className="row" key={row.id}>
              <div>
                <b>{row.title}</b>
                <small>{row.needs_you ? "Needs your sign-off" : "Tracking"}</small>
              </div>
              <div className="inline-actions">
                <span className={row.needs_you ? "stand wait" : "stand"}>{row.needs_you ? "Needs you" : "Open"}</span>
                {onToggleBlocker ? (
                  <button className="quiet" type="button" onClick={() => onToggleBlocker(row.id)}>
                    Resolve
                  </button>
                ) : null}
              </div>
            </div>
          ))}
        </section>
      ) : null}
      <section className="panel board-gap">
        <div className="panel-head">
          <h2>Active projects</h2>
        </div>
        {active.length === 0 ? <p className="quiet-line pad">No active projects.</p> : null}
        {active.map((project) => {
          const customer = books.customers.find((row) => row.id === project.customer_id);
          return (
            <div className="row" key={project.id}>
              <div>
                <b>{project.name}</b>
                <small>
                  {customer?.name || project.client || "Unassigned"} · {standLabel(project.stand)}
                </small>
              </div>
              <button className="quiet" type="button" onClick={() => onOpenProject(project.id)}>
                Open
              </button>
            </div>
          );
        })}
      </section>
      <MonthPayments books={books} />
    </div>
  );
}

function MonthPayments({ books }: { books: Books }) {
  const now = new Date();
  const rows = books.revenues
    .filter((row) => sameMonth(row.paid_on?.slice(0, 10) || "", now))
    .sort((a, b) => b.paid_on.localeCompare(a.paid_on));
  const total = rows.reduce((sum, row) => sum + (Number(row.amount_eur) || 0), 0);
  return (
    <section className="panel board-gap">
      <div className="panel-head">
        <h2>Payments in {MONTHS[now.getMonth()]}</h2>
        <span className="amount">{euro(total)}</span>
      </div>
      {rows.length === 0 ? <p className="quiet-line pad">No payments received this month yet.</p> : null}
      {rows.map((row) => (
        <div className="row" key={row.id}>
          <div>
            <b>{row.label}</b>
            <small>{row.paid_on ? day(row.paid_on) : ""}</small>
          </div>
          <span className="amount">{euro(Number(row.amount_eur))}</span>
        </div>
      ))}
    </section>
  );
}

export function CustomerHome({
  books,
  introSeen,
  onIntroSeen,
  onOpenProject,
}: {
  books: Books;
  introSeen: boolean;
  onIntroSeen: () => void;
  onOpenProject: (id: string) => void;
}) {
  const name = books.customers[0]?.name || "Client";
  const needs = books.areas.filter((area) => area.needs_from_customer.trim());
  const first = needs[0];
  const firstProject = books.projects.find((row) => row.id === first?.project_id);
  if (!introSeen) {
    return (
      <div className="stage-in">
        <p className="kicker">Client Portal Preview</p>
        <h1 className="brief">{name}</h1>
        <p className="subline">Three principles. Everything else stays out of your way.</p>
        <ol className="rules">
          <li>
            <b>Only your projects.</b>
            <span>Strict workspace isolation — zero noise from other clients.</span>
          </li>
          <li>
            <b>One workstream, one sentence.</b>
            <span>Clear status without digging through long email threads.</span>
          </li>
          <li>
            <b>Reply only when needed.</b>
            <span>Approve, flag what is missing, or ask a quick question in one click.</span>
          </li>
        </ol>
        <button
          className="btn"
          type="button"
          onClick={() => {
            onIntroSeen();
            if (firstProject) onOpenProject(firstProject.id);
          }}
        >
          {first ? "Review open request" : "Continue"}
        </button>
      </div>
    );
  }
  return (
    <div className="stage-in">
      <div className="page-head">
        <div>
          <h1>Overview</h1>
          <p className="subline">{name}</p>
        </div>
      </div>
      {needs.length === 0 ? <p className="sentence">Nothing needs your input right now.</p> : null}
      {needs.map((area) => {
        const project = books.projects.find((row) => row.id === area.project_id);
        return (
          <button key={area.id} type="button" className="trow" onClick={() => project && onOpenProject(project.id)}>
            <span>
              <b>{area.title} needs your input.</b>
              <small>{area.needs_from_customer}</small>
            </span>
            <span className="open-word">Open</span>
          </button>
        );
      })}
      <ProjectCards projects={books.projects} books={books} mode="customer" onOpen={onOpenProject} />
    </div>
  );
}

export function CustomerBoard({
  books,
  query,
  busy,
  askCreate,
  onOpen,
  onCreate,
}: {
  books: Books;
  query: string;
  busy: boolean;
  askCreate: number;
  onOpen: (id: string) => void;
  onCreate: (input: OnboardInput) => Promise<string | null>;
}) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (askCreate > 0) setOpen(true);
  }, [askCreate]);
  const openByCustomer = new Set(
    books.areas
      .filter((area) => area.state === "waiting" || area.needs_from_customer.trim())
      .map((area) => books.projects.find((row) => row.id === area.project_id)?.customer_id)
      .filter((id): id is string => Boolean(id)),
  );
  const people = books.customers.filter((customer) => matches(query, customer.name, customer.contact_email, customer.client_label));
  return (
    <div className="stage-in">
      <div className="page-head">
        <div>
          <h1>Clients</h1>
          <p className="subline">{people.length === 1 ? "1 client" : `${people.length} clients`}</p>
        </div>
        {open ? null : (
          <button className="btn" type="button" onClick={() => setOpen(true)}>
            Add client
          </button>
        )}
      </div>
      {open ? <Onboard busy={busy} onCancel={() => setOpen(false)} onSubmit={onCreate} /> : null}
      <section className="panel board-gap">
        {people.length === 0 ? <p className="quiet-line pad">No clients yet.</p> : null}
        {people.map((customer) => {
          const count = books.projects.filter((row) => row.customer_id === customer.id).length;
          const waiting = openByCustomer.has(customer.id);
          return (
            <button key={customer.id} type="button" className="trow" onClick={() => onOpen(customer.id)}>
              <span className="avatar" aria-hidden="true">
                {initials(customer.name)}
              </span>
              <span>
                <b>{customer.name}</b>
                <small>
                  {count === 1 ? "1 project" : `${count} projects`}
                  {customer.client_label ? ` · ${customer.client_label}` : ""}
                  {waiting ? " · Reply pending" : ""}
                </small>
              </span>
              <span className="ttext">{customer.contact_email || ""}</span>
              <span className={waiting ? "stand wait" : "stand"}>{waiting ? "Waiting" : ""}</span>
              <span className="open-word">Open</span>
            </button>
          );
        })}
      </section>
    </div>
  );
}

export function ProjectBoard({
  books,
  query,
  onOpen,
  onCreate,
}: {
  books: Books;
  query: string;
  onOpen: (id: string) => void;
  onCreate?: (customerId: string, name: string, pipeline: number | null) => Promise<boolean>;
}) {
  const [open, setOpen] = useState(false);
  const [customerId, setCustomerId] = useState(books.customers[0]?.id || "");
  const [name, setName] = useState("");
  const [pipeline, setPipeline] = useState("");
  const [error, setError] = useState("");
  const projects = books.projects.filter((project) => {
    const customer = books.customers.find((row) => row.id === project.customer_id);
    return matches(query, project.name, project.client, customer?.name);
  });
  return (
    <div className="stage-in">
      <div className="page-head">
        <div>
          <h1>Projects</h1>
          <p className="subline">{projects.length === 1 ? "1 project" : `${projects.length} projects`}</p>
        </div>
        {onCreate && !open ? (
          <button className="btn" type="button" onClick={() => setOpen(true)}>
            New project
          </button>
        ) : null}
      </div>
      {open && onCreate ? (
        <form
          className="panel board-gap pay-form"
          onSubmit={async (event) => {
            event.preventDefault();
            try {
              setError("");
              const ok = await onCreate(customerId, name, parseEuro(pipeline));
              if (!ok) return;
              setName("");
              setPipeline("");
              setOpen(false);
            } catch (reason) {
              setError(reason instanceof Error ? reason.message : "Could not create project.");
            }
          }}
        >
          <label className="field">
            <span>Client</span>
            <select value={customerId} onChange={(event) => setCustomerId(event.target.value)} required>
              {books.customers.map((customer) => (
                <option key={customer.id} value={customer.id}>
                  {customer.name}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Project</span>
            <input value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Brand System" required />
          </label>
          <label className="field">
            <span>Unpaid pipeline (EUR)</span>
            <input value={pipeline} onChange={(event) => setPipeline(event.target.value)} inputMode="decimal" placeholder="empty" />
          </label>
          <div className="inline-actions">
            <button className="btn" type="submit">
              Create
            </button>
            <button className="quiet" type="button" onClick={() => setOpen(false)}>
              Cancel
            </button>
          </div>
          {error ? <p className="error">{error}</p> : null}
        </form>
      ) : null}
      <section className="panel board-gap">
        {projects.length === 0 ? <p className="quiet-line pad">No projects yet.</p> : null}
        {projects.map((project) => {
          const customer = books.customers.find((row) => row.id === project.customer_id);
          const areaIds = new Set(books.areas.filter((area) => area.project_id === project.id).map((area) => area.id));
          const waiting =
            books.areas.some((area) => area.project_id === project.id && (area.state === "waiting" || area.needs_from_customer.trim())) ||
            books.replies.some((row) => row.state === "open" && areaIds.has(row.area_id));
          return (
            <button key={project.id} type="button" className="trow" onClick={() => onOpen(project.id)}>
              <span className="avatar" aria-hidden="true">
                {initials(customer?.name || project.name)}
              </span>
              <span>
                <span className="k">Client</span>
                <b>{customer?.name || "Unassigned"}</b>
              </span>
              <span>
                <span className="k">Project</span>
                <b>{project.name}</b>
              </span>
              <span className={waiting ? "stand wait" : "stand"}>{waiting ? "Waiting" : standLabel(project.stand)}</span>
              <span className="open-word">Open</span>
            </button>
          );
        })}
      </section>
    </div>
  );
}

export function AreaBoard({
  books,
  query,
  onlyWaiting,
  onOpen,
}: {
  books: Books;
  query: string;
  onlyWaiting: boolean;
  onOpen: (id: string) => void;
}) {
  const areas = books.areas.filter((area) => {
    if (onlyWaiting && area.state !== "waiting" && !area.needs_from_customer.trim()) return false;
    const project = books.projects.find((row) => row.id === area.project_id);
    const customer = books.customers.find((row) => row.id === project?.customer_id);
    return matches(query, area.title, area.sentence, area.needs_from_customer, project?.name, customer?.name);
  });
  return (
    <div className="stage-in">
      <div className="page-head">
        <div>
          <h1>{onlyWaiting ? "Waiting" : "Workstreams"}</h1>
          <p className="subline">{areas.length === 1 ? "1 workstream" : `${areas.length} workstreams`}</p>
        </div>
      </div>
      <section className="panel board-gap">
        {areas.length === 0 ? <p className="quiet-line pad">Nothing is waiting.</p> : null}
        {areas.map((area) => {
          const project = books.projects.find((row) => row.id === area.project_id);
          const customer = books.customers.find((row) => row.id === project?.customer_id);
          return (
            <button key={area.id} type="button" className="trow" onClick={() => project && onOpen(project.id)}>
              <span className="avatar" aria-hidden="true">
                {initials(area.title)}
              </span>
              <span>
                <b>{area.title}</b>
                <small>
                  {customer?.name || "No client"}
                  {project ? ` · ${project.name}` : ""}
                </small>
              </span>
              <span className="ttext">{area.needs_from_customer.trim() || area.sentence}</span>
              <span className={area.state === "waiting" ? "stand wait" : "stand"}>{standLabel(area.state)}</span>
              <span className="open-word">Open</span>
            </button>
          );
        })}
      </section>
    </div>
  );
}

export function MoneyBoard({
  books,
  busy,
  onAdd,
}: {
  books: Books;
  busy: boolean;
  onAdd: (input: { customerId: string; amount: number; paidOn: string }) => Promise<boolean>;
}) {
  const now = new Date();
  const months = Array.from({ length: 12 }, (_, index) => ({ index, sum: 0 }));
  let week = 0;
  let month = 0;
  let year = 0;
  let open = 0;
  const weekStart = startOfWeek(now);
  const byCustomer = new Map<string, { name: string; total: number; last: string }>();
  for (const row of books.revenues) {
    const amount = Number(row.amount_eur) || 0;
    const paid = row.paid_on?.slice(0, 10) || "";
    if (!sameYear(paid, now)) continue;
    year += amount;
    const monthIndex = Number(paid.slice(5, 7)) - 1;
    if (monthIndex >= 0 && monthIndex < 12) months[monthIndex].sum += amount;
    if (sameMonth(paid, now)) month += amount;
    const date = new Date(`${paid}T00:00:00`);
    if (!Number.isNaN(date.getTime()) && date >= weekStart && date <= now) week += amount;
    const name = row.label.split(" · ")[0]?.trim() || row.label;
    const current = byCustomer.get(name);
    if (!current) byCustomer.set(name, { name, total: amount, last: paid });
    else {
      current.total += amount;
      if (paid > current.last) current.last = paid;
    }
  }
  for (const project of books.projects) {
    if (project.pipeline_eur != null) open += project.pipeline_eur;
  }
  const people = [...byCustomer.values()].sort((a, b) => b.total - a.total);
  const peak = Math.max(...months.map((item) => item.sum), 1);
  const previous = now.getMonth() === 0 ? 0 : months[now.getMonth() - 1].sum;
  const delta = month - previous;
  const previousName = MONTHS[now.getMonth() === 0 ? 11 : now.getMonth() - 1];
  const compare =
    month === 0
      ? "No payments received this month yet."
      : previous === 0
        ? "received"
        : delta === 0
          ? `same as ${previousName}`
          : delta > 0
            ? `+${euro(delta)} vs ${previousName}`
            : `-${euro(-delta)} vs ${previousName}`;
  const payments = books.revenues.filter((row) => sameYear(row.paid_on, now)).sort((a, b) => b.paid_on.localeCompare(a.paid_on));
  return (
    <div className="stage-in">
      <div className="page-head">
        <div>
          <h1>Revenue</h1>
          <p className="subline">Cash received only. Unpaid pipeline stays strictly separate.</p>
        </div>
      </div>
      <div className="finance">
        <article className="metric lime">
          <span className="kicker">{MONTHS[now.getMonth()]}</span>
          <p className="big">{euro(month)}</p>
          <p className="metric-copy">{compare}</p>
        </article>
        <article className="metric">
          <span className="kicker">This week</span>
          <p className="big">{euro(week)}</p>
          <p className="metric-copy">received</p>
        </article>
        <article className="metric">
          <span className="kicker">This year</span>
          <p className="big">{euro(year)}</p>
          <p className="metric-copy">received</p>
        </article>
        <article className="metric stone">
          <span className="kicker">Unpaid pipeline</span>
          <p className="big">{euro(open)}</p>
          <p className="metric-copy">not yet invoiced / paid</p>
        </article>
      </div>
      <PaymentForm books={books} busy={busy} onAdd={onAdd} />
      <MonthPayments books={books} />
      <section className="panel board-gap">
        <div className="panel-head">
          <h2>Year {now.getFullYear()}</h2>
        </div>
        <div className="year-bars" aria-label="Monthly revenue">
          {months.map((item) => (
            <div key={item.index} className={item.index === now.getMonth() ? "col now" : "col"}>
              <i style={{ height: `${Math.max(4, (item.sum / peak) * 100)}%` }} />
              <em>{MONTHS[item.index].slice(0, 3)}</em>
            </div>
          ))}
        </div>
      </section>
      <section className="panel board-gap">
        <div className="panel-head">
          <h2>By client</h2>
        </div>
        {people.length === 0 ? <p className="quiet-line pad">No revenue recorded.</p> : null}
        {people.map((person) => (
          <div className="who" key={person.name}>
            <span className="avatar" aria-hidden="true">
              {initials(person.name)}
            </span>
            <span>
              <b>{person.name}</b>
              <small>Last payment {person.last ? day(person.last) : ""}</small>
            </span>
            <span className="share" aria-hidden="true">
              <i style={{ width: `${year > 0 ? (person.total / year) * 100 : 0}%` }} />
            </span>
            <span className="amount">{euro(person.total)}</span>
          </div>
        ))}
      </section>
      <section className="panel board-gap">
        <div className="panel-head">
          <h2>Ledger</h2>
        </div>
        {payments.length === 0 ? <p className="quiet-line pad">No payments recorded.</p> : null}
        {payments.map((row) => (
          <div className="row" key={row.id}>
            <div>
              <b>{row.label}</b>
              <small>{row.paid_on ? day(row.paid_on) : ""}</small>
            </div>
            <span className="amount">{euro(Number(row.amount_eur))}</span>
          </div>
        ))}
      </section>
    </div>
  );
}

function PaymentForm({
  books,
  busy,
  onAdd,
}: {
  books: Books;
  busy: boolean;
  onAdd: (input: { customerId: string; amount: number; paidOn: string }) => Promise<boolean>;
}) {
  const [customerId, setCustomerId] = useState(books.customers[0]?.id || "");
  const [amount, setAmount] = useState("");
  const [paidOn, setPaidOn] = useState(todayIso());
  const [error, setError] = useState("");
  if (books.customers.length === 0) return null;
  return (
    <form
      className="panel board-gap pay-form"
      onSubmit={async (event) => {
        event.preventDefault();
        try {
          setError("");
          const value = parseEuro(amount);
          if (value == null || value <= 0) throw new Error("Amount is required.");
          if (!paidOn) throw new Error("Date is required.");
          const ok = await onAdd({ customerId, amount: value, paidOn });
          if (ok) setAmount("");
        } catch (reason) {
          setError(reason instanceof Error ? reason.message : "Could not record payment.");
        }
      }}
    >
      <label className="field">
        <span>Client</span>
        <select value={customerId} onChange={(event) => setCustomerId(event.target.value)} required>
          {books.customers.map((customer) => (
            <option key={customer.id} value={customer.id}>
              {customer.name}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        <span>Amount (EUR)</span>
        <input value={amount} onChange={(event) => setAmount(event.target.value)} inputMode="decimal" placeholder="0" required />
      </label>
      <label className="field">
        <span>Date</span>
        <input type="date" value={paidOn} onChange={(event) => setPaidOn(event.target.value)} required />
      </label>
      <button className="btn" type="submit" disabled={busy}>
        {busy ? "Saving…" : "Record"}
      </button>
      {error ? <p className="error">{error}</p> : null}
    </form>
  );
}

export function SearchHits({
  books,
  query,
  onOpenCustomer,
  onOpenProject,
}: {
  books: Books;
  query: string;
  onOpenCustomer: (id: string) => void;
  onOpenProject: (id: string) => void;
}) {
  const customers = books.customers.filter((customer) => matches(query, customer.name, customer.contact_email, customer.client_label));
  const projects = books.projects.filter((project) => matches(query, project.name, project.client));
  const areas = books.areas.filter((area) => matches(query, area.title, area.sentence, area.needs_from_customer));
  if (customers.length + projects.length + areas.length === 0) {
    return <p className="quiet-line">No matches found.</p>;
  }
  return (
    <section className="panel board-gap hits">
      {customers.map((customer) => (
        <button key={customer.id} type="button" className="trow" onClick={() => onOpenCustomer(customer.id)}>
          <span className="avatar" aria-hidden="true">
            {initials(customer.name)}
          </span>
          <span>
            <b>{customer.name}</b>
            <small>Client</small>
          </span>
          <span className="open-word">Open</span>
        </button>
      ))}
      {projects.map((project) => (
        <button key={project.id} type="button" className="trow" onClick={() => onOpenProject(project.id)}>
          <span className="avatar" aria-hidden="true">
            {initials(project.name)}
          </span>
          <span>
            <b>{project.name}</b>
            <small>Project</small>
          </span>
          <span className="open-word">Open</span>
        </button>
      ))}
      {areas.map((area) => {
        const project = books.projects.find((row) => row.id === area.project_id);
        return (
          <button key={area.id} type="button" className="trow" onClick={() => project && onOpenProject(project.id)}>
            <span className="avatar" aria-hidden="true">
              {initials(area.title)}
            </span>
            <span>
              <b>{area.title}</b>
              <small>{area.sentence}</small>
            </span>
            <span className="open-word">Open</span>
          </button>
        );
      })}
    </section>
  );
}

export function ProjectCards({
  projects,
  books,
  mode,
  onOpen,
}: {
  projects: Project[];
  customer?: Customer;
  books: Books;
  mode: "owner" | "customer";
  onOpen: (id: string) => void;
}) {
  if (projects.length === 0) {
    return <p className="sentence">{mode === "customer" ? "No shared projects yet." : "No projects yet."}</p>;
  }
  return (
    <div className="cards">
      {projects.map((project) => {
        const areaIds = new Set(books.areas.filter((area) => area.project_id === project.id).map((area) => area.id));
        const waiting = books.replies.some((row) => row.state === "open" && areaIds.has(row.area_id));
        return (
          <button key={project.id} type="button" className="card" onClick={() => onOpen(project.id)}>
            <div className="card-top">
              <h3>{project.name}</h3>
              <span className="stand">{standLabel(project.stand)}</span>
            </div>
            {mode === "owner" && project.pipeline_eur != null ? <p>Unpaid pipeline {euro(project.pipeline_eur)}</p> : null}
            {waiting ? <span className="chip">Reply open</span> : null}
          </button>
        );
      })}
    </div>
  );
}

export function NewProject({
  busy,
  onCreate,
}: {
  busy: boolean;
  onCreate: (name: string, pipeline: number | null) => Promise<boolean>;
}) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [pipeline, setPipeline] = useState("");
  const [error, setError] = useState("");
  if (!open) {
    return (
      <button className="quiet" type="button" style={{ paddingLeft: 0, marginTop: 8 }} onClick={() => setOpen(true)}>
        Add project
      </button>
    );
  }
  return (
    <form
      className="section"
      onSubmit={async (event) => {
        event.preventDefault();
        try {
          setError("");
          const ok = await onCreate(name, parseEuro(pipeline));
          if (!ok) return;
          setName("");
          setPipeline("");
          setOpen(false);
        } catch (reason) {
          setError(reason instanceof Error ? reason.message : "Could not create project.");
        }
      }}
    >
      <label className="field">
        <span>Project</span>
        <input value={name} onChange={(event) => setName(event.target.value)} required />
      </label>
      <label className="field">
        <span>Unpaid pipeline EUR (optional)</span>
        <input value={pipeline} onChange={(event) => setPipeline(event.target.value)} inputMode="decimal" placeholder="empty" />
      </label>
      {error ? <p className="error">{error}</p> : null}
      <div className="inline-actions">
        <button className="btn" type="submit" disabled={busy}>
          Create
        </button>
        <button className="quiet" type="button" onClick={() => setOpen(false)}>
          Cancel
        </button>
      </div>
    </form>
  );
}

function NextLine({ row, onOpen }: { row: WaitRow; onOpen: (id: string) => void }) {
  return (
    <>
      <p className="kicker">Up next</p>
      <h1 className="brief">{lineFor(row)}</h1>
      <p className="sentence">{detailFor(row)}</p>
      <button className="btn next-open" type="button" onClick={() => row.project && onOpen(row.project.id)}>
        Open
      </button>
    </>
  );
}

function waitingRows(books: Books, query: string): WaitRow[] {
  const openReplies = books.replies.filter((row) => row.state === "open");
  return books.areas
    .map((area) => {
      const project = books.projects.find((row) => row.id === area.project_id);
      const customer = books.customers.find((row) => row.id === project?.customer_id);
      const reply = openReplies.find((row) => row.area_id === area.id);
      return { area, project, customer, reply };
    })
    .filter((row) => row.area.state === "waiting" || Boolean(row.area.needs_from_customer.trim()) || Boolean(row.reply))
    .filter((row) => matches(query, row.area.title, row.area.sentence, row.area.needs_from_customer, row.project?.name, row.customer?.name, row.reply?.body))
    .sort((a, b) => Number(Boolean(b.reply)) - Number(Boolean(a.reply)) || a.area.title.localeCompare(b.area.title, "en"));
}

function lineFor(row: WaitRow): string {
  if (row.reply) return `${row.customer?.name || "Client"} replied.`;
  return `${row.area.title} is waiting on ${row.customer?.name || "client"}.`;
}

function detailFor(row: WaitRow): string {
  if (row.reply) return `${kindLabel(row.reply.kind)}${row.reply.body ? ` — ${row.reply.body}` : ""}`;
  return row.area.needs_from_customer.trim() || row.area.sentence;
}

function matches(query: string, ...parts: Array<string | null | undefined>): boolean {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  return parts.some((part) => (part || "").toLowerCase().includes(needle));
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).slice(0, 2);
  const text = parts.map((part) => part.slice(0, 1).toUpperCase()).join("");
  return text || "?";
}

function todayIso(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

function startOfWeek(now: Date): Date {
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
  return start;
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
