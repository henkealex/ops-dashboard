import { useState } from "react";
import { AREA_STATE, kindLabel, parseEuro, PROJECT_STAND, euroAmount, REPLY_KIND } from "@/lib/lage/format";
import type { Area, Customer, Project, Reply, ReplyKind } from "@/lib/lage/types";

function latestReply(replies: Reply[], areaId: string, state: Reply["state"]): Reply | undefined {
  return replies.find((row) => row.area_id === areaId && row.state === state);
}

export function ProjectView({
  project,
  customer,
  areas,
  replies,
  mode,
  busy,
  onBack,
  onStand,
  onPipeline,
  onProjectVisible,
  onAreaVisible,
  onCreateArea,
  onSaveArea,
  onCloseArea,
  onReply,
  onResolve,
}: {
  project: Project;
  customer: Customer | undefined;
  areas: Area[];
  replies: Reply[];
  mode: "owner" | "customer";
  busy: boolean;
  onBack: () => void;
  onStand: (stand: Project["stand"]) => void;
  onPipeline: (value: number | null) => void;
  onProjectVisible: (visible: boolean) => void;
  onAreaVisible: (id: string, visible: boolean) => void;
  onCreateArea: (input: { title: string; sentence: string; needs: string }) => Promise<boolean>;
  onSaveArea: (id: string, input: { title: string; sentence: string; needs: string }) => Promise<boolean>;
  onCloseArea: (id: string) => void;
  onReply: (areaId: string, kind: ReplyKind, body: string) => void;
  onResolve: (id: string) => void;
}) {
  const [editing, setEditing] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [pipeline, setPipeline] = useState(project.pipeline_eur == null ? "" : euroAmount(project.pipeline_eur));
  const [pipelineError, setPipelineError] = useState("");
  const [picked, setPicked] = useState<string | null>(null);

  const ordered = [...areas].sort((a, b) => a.sort - b.sort || a.title.localeCompare(b.title, "en"));
  const waiting = ordered.filter((area) => area.state === "waiting" || area.needs_from_customer.trim());
  const focus =
    ordered.find((area) => area.id === picked) ??
    waiting[0] ??
    ordered.find((area) => area.state !== "done") ??
    ordered[0];
  const standText = PROJECT_STAND.find((item) => item.id === project.stand)?.label ?? "";

  return (
    <div className="stage-in">
      <div className="page-head">
        <div>
          <button className="quiet back" type="button" onClick={onBack}>
            Back
          </button>
          {mode === "owner" ? <p className="kicker">Client · {customer?.name || "Unassigned"}</p> : null}
          <h1>{project.name}</h1>
          <p className="subline">{standText}</p>
        </div>
      </div>

      {mode === "owner" ? (
        <div className="blatt-tools">
          <div className="choice" role="radiogroup" aria-label="Status">
            {PROJECT_STAND.map((item) => (
              <button
                key={item.id}
                type="button"
                role="radio"
                aria-checked={project.stand === item.id}
                onClick={() => onStand(item.id)}
                disabled={busy}
              >
                {item.label}
              </button>
            ))}
          </div>
          <div className="choice" role="radiogroup" aria-label="Client visibility">
            <button type="button" role="radio" aria-checked={project.customer_visible === true} onClick={() => onProjectVisible(true)} disabled={busy}>
              Visible to client
            </button>
            <button type="button" role="radio" aria-checked={project.customer_visible !== true} onClick={() => onProjectVisible(false)} disabled={busy}>
              Internal only
            </button>
          </div>
          <form
            className="pipe"
            onSubmit={(event) => {
              event.preventDefault();
              try {
                setPipelineError("");
                onPipeline(parseEuro(pipeline));
              } catch (error) {
                setPipelineError(error instanceof Error ? error.message : "Amount must be a number.");
              }
            }}
          >
            <label className="field">
              <span>Unpaid pipeline (EUR)</span>
              <input value={pipeline} onChange={(event) => setPipeline(event.target.value)} inputMode="decimal" placeholder="empty" />
            </label>
            <button className="ghost" type="submit" disabled={busy}>
              Save
            </button>
          </form>
        </div>
      ) : null}
      {pipelineError ? <p className="error">{pipelineError}</p> : null}

      {ordered.length > 0 || mode === "owner" ? (
        <div className="blatt-rail" role="tablist" aria-label="Workstreams">
          {ordered.map((area) => {
            const label = AREA_STATE.find((item) => item.id === area.state)?.label;
            const on = !adding && area.id === focus?.id;
            return (
              <button
                key={area.id}
                type="button"
                role="tab"
                aria-selected={on}
                className={on ? "blatt-step now" : area.state === "done" ? "blatt-step" : "blatt-step run"}
                onClick={() => {
                  setAdding(false);
                  setEditing(null);
                  setPicked(area.id);
                }}
              >
                <i className="pip" />
                <span>
                  <b>{area.title}</b>
                  <em>{mode === "owner" && area.customer_visible === false ? `${label} · internal` : label}</em>
                </span>
              </button>
            );
          })}
          {mode === "owner" ? (
            <button
              type="button"
              className={adding ? "blatt-step now" : "blatt-step"}
              onClick={() => {
                setEditing(null);
                setAdding(true);
              }}
            >
              <span>
                <b>New</b>
                <em>Workstream</em>
              </span>
            </button>
          ) : null}
        </div>
      ) : null}

      {adding ? (
        <AreaForm
          title=""
          sentence=""
          needs=""
          submitLabel="Add workstream"
          busy={busy}
          onCancel={() => setAdding(false)}
          onSubmit={async (input) => {
            const ok = await onCreateArea(input);
            if (ok) setAdding(false);
          }}
        />
      ) : focus ? (
        <AreaRow
          area={focus}
          hot={Boolean(focus.needs_from_customer.trim()) || focus.state === "waiting"}
          mode={mode}
          busy={busy}
          editing={editing === focus.id}
          openReply={latestReply(replies, focus.id, "open")}
          doneReply={latestReply(replies, focus.id, "resolved")}
          onEdit={() => setEditing(focus.id)}
          onCancel={() => setEditing(null)}
          onSave={async (input) => {
            const ok = await onSaveArea(focus.id, input);
            if (ok) setEditing(null);
            return ok;
          }}
          onClose={() => onCloseArea(focus.id)}
          onVisible={(visible) => onAreaVisible(focus.id, visible)}
          onReply={(kind, body) => onReply(focus.id, kind, body)}
          onResolve={onResolve}
        />
      ) : (
        <p className="sentence">No workstreams yet.</p>
      )}
    </div>
  );
}

function AreaRow({
  area,
  hot,
  mode,
  busy,
  editing,
  openReply,
  doneReply,
  onEdit,
  onCancel,
  onSave,
  onClose,
  onVisible,
  onReply,
  onResolve,
}: {
  area: Area;
  hot: boolean;
  mode: "owner" | "customer";
  busy: boolean;
  editing: boolean;
  openReply?: Reply;
  doneReply?: Reply;
  onEdit: () => void;
  onCancel: () => void;
  onSave: (input: { title: string; sentence: string; needs: string }) => Promise<boolean> | void;
  onClose: () => void;
  onVisible: (visible: boolean) => void;
  onReply: (kind: ReplyKind, body: string) => void;
  onResolve: (id: string) => void;
}) {
  const needs = area.needs_from_customer.trim();
  if (editing && mode === "owner") {
    return (
      <AreaForm
        title={area.title}
        sentence={area.sentence}
        needs={area.needs_from_customer}
        submitLabel="Save"
        busy={busy}
        onCancel={onCancel}
        onSubmit={onSave}
      />
    );
  }
  return (
    <article className={hot ? "area solo wait-row" : "area solo"}>
      <div className="area-top">
        <h3>{area.title}</h3>
        <span className={area.state === "waiting" ? "stand wait" : "stand"}>{AREA_STATE.find((item) => item.id === area.state)?.label}</span>
      </div>
      <p className="sentence">{area.sentence}</p>
      {needs ? (
        <div className="needs">
          <p className="kicker">Needed from client</p>
          <p className="sentence">{needs}</p>
          {mode === "customer" ? (
            openReply ? (
              <p className="quiet-line">
                Sent · {kindLabel(openReply.kind)}
                {openReply.body ? ` — ${openReply.body}` : ""}
              </p>
            ) : (
              <ReplyForm busy={busy} onSubmit={onReply} />
            )
          ) : openReply ? (
            <div className="verbs spread">
              <p className="sentence">
                {kindLabel(openReply.kind)}
                {openReply.body ? ` — ${openReply.body}` : ""}
              </p>
              <button className="btn" type="button" disabled={busy} onClick={() => onResolve(openReply.id)}>
                Mark resolved
              </button>
            </div>
          ) : null}
        </div>
      ) : mode === "customer" ? (
        <p className="quiet-line">Nothing needed from you here.</p>
      ) : null}
      {mode === "owner" && !openReply && doneReply ? (
        <p className="quiet-line">
          Resolved · {kindLabel(doneReply.kind)}
          {doneReply.body ? ` — ${doneReply.body}` : ""}
        </p>
      ) : null}
      {mode === "owner" ? (
        <div className="verbs">
          <div className="see">
            <span>Visibility</span>
            <div className="choice" role="radiogroup" aria-label="Client visibility for this workstream">
              <button type="button" role="radio" aria-checked={area.customer_visible !== false} disabled={busy} onClick={() => onVisible(true)}>
                Visible to client
              </button>
              <button type="button" role="radio" aria-checked={area.customer_visible === false} disabled={busy} onClick={() => onVisible(false)}>
                Internal only
              </button>
            </div>
          </div>
          <p className="quiet-line">Applies only to this workstream.</p>
          <button className="btn" type="button" onClick={onEdit} disabled={busy}>
            Edit
          </button>
          {area.state !== "done" ? (
            <button className="ghost" type="button" onClick={onClose} disabled={busy}>
              Mark done
            </button>
          ) : null}
        </div>
      ) : null}
    </article>
  );
}

function AreaForm({
  title,
  sentence,
  needs,
  submitLabel,
  busy,
  onSubmit,
  onCancel,
}: {
  title: string;
  sentence: string;
  needs: string;
  submitLabel: string;
  busy: boolean;
  onSubmit: (input: { title: string; sentence: string; needs: string }) => void;
  onCancel: () => void;
}) {
  const [nextTitle, setTitle] = useState(title);
  const [nextSentence, setSentence] = useState(sentence);
  const [nextNeeds, setNeeds] = useState(needs);
  return (
    <form
      className="area solo"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit({ title: nextTitle, sentence: nextSentence, needs: nextNeeds });
      }}
    >
      <label className="field">
        <span>Workstream</span>
        <input value={nextTitle} onChange={(event) => setTitle(event.target.value)} required />
      </label>
      <label className="field">
        <span>One-sentence update</span>
        <textarea value={nextSentence} onChange={(event) => setSentence(event.target.value)} required />
      </label>
      <label className="field">
        <span>Needed from client (optional)</span>
        <input value={nextNeeds} onChange={(event) => setNeeds(event.target.value)} />
      </label>
      <div className="inline-actions">
        <button className="btn" type="submit" disabled={busy}>
          {submitLabel}
        </button>
        <button className="quiet" type="button" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}

function ReplyForm({ busy, onSubmit }: { busy: boolean; onSubmit: (kind: ReplyKind, body: string) => void }) {
  const [kind, setKind] = useState<ReplyKind>("approved");
  const [body, setBody] = useState("");
  return (
    <form
      className="reply-form"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit(kind, body);
        setBody("");
      }}
    >
      <div className="segment" role="radiogroup" aria-label="Reply">
        {REPLY_KIND.map((item) => (
          <button key={item.id} type="button" role="radio" aria-checked={kind === item.id} onClick={() => setKind(item.id)}>
            {item.label}
          </button>
        ))}
      </div>
      <input value={body} onChange={(event) => setBody(event.target.value)} placeholder="Short note, one sentence" aria-label="Short note" />
      <button className="btn" type="submit" disabled={busy}>
        Send reply
      </button>
    </form>
  );
}
