export type ProjectStand = "in_progress" | "waiting_on_client" | "blocked" | "done";
export type AreaState = "active" | "waiting" | "done";
export type ReplyKind = "approved" | "missing" | "question";

export type Profile = {
  id: string;
  tenant_id: string;
  display_name: string | null;
  role: string;
  customer_id: string | null;
};

export type Customer = {
  id: string;
  tenant_id: string;
  name: string;
  contact_email: string | null;
  client_label: string | null;
};

export type Project = {
  id: string;
  tenant_id: string;
  customer_id: string | null;
  name: string;
  client: string | null;
  status: string;
  stand: ProjectStand;
  customer_visible: boolean;
  pipeline_eur: number | null;
};

export type Area = {
  id: string;
  project_id: string;
  title: string;
  sentence: string;
  needs_from_customer: string;
  sort: number;
  state: AreaState;
  customer_visible?: boolean;
};

export type Reply = {
  id: string;
  area_id: string;
  customer_id: string;
  kind: ReplyKind;
  body: string;
  state: "open" | "resolved";
  created_at: string;
};

export type Revenue = {
  id: string;
  label: string;
  amount_eur: number;
  paid_on: string;
};

export type Blocker = {
  id: string;
  title: string;
  needs_you: boolean;
  resolved: boolean;
};

export type Books = {
  profile: Profile;
  role: "owner" | "customer";
  customers: Customer[];
  projects: Project[];
  areas: Area[];
  replies: Reply[];
  revenues: Revenue[];
  blockers: Blocker[];
};

export class LageError extends Error {
  readonly code: string;
  constructor(message: string, code = "") {
    super(message);
    this.name = "LageError";
    this.code = code;
  }
}
