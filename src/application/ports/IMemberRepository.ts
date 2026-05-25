import { Member } from "../../domain/entities/Member";

export interface IMemberRepository {
  findAll(): Member[];
  findById(id: string): Member | undefined;
  findByDocument(document: string): Member | undefined;
  save(member: Member): Member;
  update(member: Member): Member;
  delete(id: string): void;
}
