import { Member } from "../../domain/entities/Member";
import { IMemberRepository } from "../../application/ports/IMemberRepository";

export class InMemoryMemberRepository implements IMemberRepository {
  private readonly byId = new Map<string, Member>();
  private readonly byDocument = new Map<string, string>();

  findAll(): Member[] {
    return Array.from(this.byId.values());
  }

  findById(id: string): Member | undefined {
    return this.byId.get(id);
  }

  findByDocument(document: string): Member | undefined {
    const id = this.byDocument.get(document.trim().toUpperCase());
    return id ? this.byId.get(id) : undefined;
  }

  save(member: Member): Member {
    this.byId.set(member.id, { ...member });
    this.byDocument.set(member.document.toUpperCase(), member.id);
    return member;
  }

  update(member: Member): Member {
    if (!this.byId.has(member.id)) {
      throw new Error(`Miembro no encontrado: ${member.id}`);
    }
    const previous = this.byId.get(member.id)!;
    if (previous.document !== member.document) {
      this.byDocument.delete(previous.document.toUpperCase());
    }
    this.byId.set(member.id, { ...member });
    this.byDocument.set(member.document.toUpperCase(), member.id);
    return member;
  }

  delete(id: string): void {
    const member = this.byId.get(id);
    if (!member) return;
    this.byId.delete(id);
    this.byDocument.delete(member.document.toUpperCase());
  }
}
