export type MemberStatus = "activo" | "inactivo";

/** Socio de la biblioteca autorizado a solicitar préstamos. */
export interface Member {
  id: string;
  fullName: string;
  document: string;
  email: string;
  phone: string;
  status: MemberStatus;
  createdAt: Date;
}

export interface CreateMemberInput {
  fullName: string;
  document: string;
  email: string;
  phone: string;
  status?: MemberStatus;
}

export interface UpdateMemberInput {
  fullName?: string;
  document?: string;
  email?: string;
  phone?: string;
  status?: MemberStatus;
}
