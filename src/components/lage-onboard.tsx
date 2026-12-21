import { useState } from "react";
import { parseEuro } from "@/lib/lage/format";
import type { Customer } from "@/lib/lage/types";

export type OnboardInput = {
  name: string;
  email: string;
  clientLabel: string;
  projectName: string;
  pipeline: number | null;
};

export function Onboard({
  busy,
  onCancel,
  onSubmit,
}: {
  busy: boolean;
  onCancel: () => void;
  onSubmit: (input: OnboardInput) => Promise<string | null>;
}) {
  const [step, setStep] = useState<0 | 1>(0);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [clientLabel, setClientLabel] = useState("");
  const [projectName, setProjectName] = useState("");
  const [pipeline, setPipeline] = useState("");
  const [link, setLink] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  return (
    <section className="panel board-gap pad">
      {link ? (
        <div className="section">
          <p className="kicker">Client Portal Link</p>
          <p className="sentence">Demo invite link generated locally (no email sent).</p>
          <code className="copy-line">{link}</code>
          <div className="inline-actions">
            <button
              className="btn"
              type="button"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(link);
                  setCopied(true);
                } catch {
                  setCopied(false);
                }
              }}
            >
              {copied ? "Copied" : "Copy link"}
            </button>
            <button className="quiet" type="button" onClick={onCancel}>
              Done
            </button>
          </div>
        </div>
      ) : (
        <form
          className="section"
          onSubmit={async (event) => {
            event.preventDefault();
            setError("");
            if (step === 0) {
              if (!name.trim()) {
                setError("Client name is required.");
                return;
              }
              setStep(1);
              return;
            }
            try {
              const url = await onSubmit({
                name,
                email,
                clientLabel,
                projectName,
                pipeline: parseEuro(pipeline),
              });
              if (url) setLink(url);
            } catch (reason) {
              setError(reason instanceof Error ? reason.message : "Could not create client.");
            }
          }}
        >
          <p className="kicker">{step === 0 ? "Step 1 of 2 · Client" : "Step 2 of 2 · First Project"}</p>
          {step === 0 ? (
            <>
              <label className="field">
                <span>Client name</span>
                <input value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Studio Meridian" required />
              </label>
              <label className="field">
                <span>Contact email</span>
                <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="alex@meridian.example" required />
              </label>
              <label className="field">
                <span>Legal entity (optional)</span>
                <input value={clientLabel} onChange={(event) => setClientLabel(event.target.value)} placeholder="Meridian Design LLC" />
              </label>
            </>
          ) : (
            <>
              <label className="field">
                <span>First project (optional)</span>
                <input value={projectName} onChange={(event) => setProjectName(event.target.value)} placeholder="Website Relaunch" />
              </label>
              <label className="field">
                <span>Open pipeline EUR (optional)</span>
                <input value={pipeline} onChange={(event) => setPipeline(event.target.value)} inputMode="decimal" placeholder="4500" />
              </label>
            </>
          )}
          {error ? <p className="error">{error}</p> : null}
          <div className="inline-actions">
            <button className="btn" type="submit" disabled={busy}>
              {step === 0 ? "Continue" : busy ? "Creating…" : "Create client"}
            </button>
            <button className="quiet" type="button" onClick={() => (step === 0 ? onCancel() : setStep(0))}>
              {step === 0 ? "Cancel" : "Back"}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}

export function AccessGrant({
  customer,
  busy,
  onCreateLink,
}: {
  customer: Customer;
  busy: boolean;
  onCreateLink: (email: string) => Promise<string | null>;
}) {
  const [email, setEmail] = useState(customer.contact_email || "");
  const [link, setLink] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  return (
    <section className="panel board-gap pad">
      <p className="kicker">Client Portal Access</p>
      <form
        className="section"
        onSubmit={async (event) => {
          event.preventDefault();
          setError("");
          try {
            const url = await onCreateLink(email);
            if (url) setLink(url);
          } catch (reason) {
            setError(reason instanceof Error ? reason.message : "Could not generate link.");
          }
        }}
      >
        <label className="field">
          <span>Contact email</span>
          <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
        </label>
        {error ? <p className="error">{error}</p> : null}
        <div className="inline-actions">
          <button className="ghost" type="submit" disabled={busy}>
            {busy ? "Generating…" : "Generate demo invite link"}
          </button>
        </div>
      </form>
      {link ? (
        <div className="section" style={{ marginTop: 12 }}>
          <code className="copy-line">{link}</code>
          <button
            className="quiet"
            type="button"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(link);
                setCopied(true);
              } catch {
                setCopied(false);
              }
            }}
          >
            {copied ? "Copied" : "Copy"}
          </button>
        </div>
      ) : null}
    </section>
  );
}
