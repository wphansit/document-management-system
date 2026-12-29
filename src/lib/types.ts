export type Role = "admin" | "editor" | "viewer";
export type FolderPermission = "view" | "edit";
export type AccessMode = "open" | "restricted";
export type DispositionAction = "review" | "destroy" | "transfer";
export type PdfaStatus = "not_pdf" | "declared" | "not_declared";
export type StorageBackend = "local" | "blob";

export type Actor = {
  id: string;
  email: string;
  name: string;
  role: Role;
};

export type Folder = {
  id: string;
  parent_id: string | null;
  name: string;
  description: string;
  access_mode: AccessMode;
  retention_days: number;
  disposition_action: DispositionAction;
};

export type DocumentRow = {
  id: string;
  folder_id: string;
  title: string;
  description: string;
  document_number: string;
  tags: string[];
  contains_pii: boolean;
  pii_categories: string[];
  owner_id: string | null;
  owner_name: string;
  effective_date: string | null;
  current_version: number;
  legal_hold: boolean;
  legal_hold_reason: string;
  retention_due_at: string | null;
  disposition_status: string;
  source_name: string;
  received_at: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  folder_name?: string;
  mime_type?: string;
  sha256?: string;
  pdfa_status?: PdfaStatus;
};

export const MIN_AUDIT_RETENTION_DAYS = 90;
export const LOCAL_UPLOAD_LIMIT = 8 * 1024 * 1024;
export const VERCEL_UPLOAD_LIMIT = 4 * 1024 * 1024;
