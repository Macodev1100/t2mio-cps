import { Request, Response, NextFunction } from "express";
import { MemberService } from "../../application/services/MemberService";

export class MemberController {
  constructor(private readonly memberService: MemberService) {}

  list = (_req: Request, res: Response, next: NextFunction): void => {
    try {
      res.json({ data: this.memberService.listMembers() });
    } catch (error) {
      next(error);
    }
  };

  getById = (req: Request, res: Response, next: NextFunction): void => {
    try {
      res.json({ data: this.memberService.getMemberById(req.params.id) });
    } catch (error) {
      next(error);
    }
  };

  create = (req: Request, res: Response, next: NextFunction): void => {
    try {
      const member = this.memberService.registerMember({
        fullName: req.body.fullName,
        document: req.body.document,
        email: req.body.email,
        phone: req.body.phone,
        status: req.body.status,
      });
      res.status(201).json({ message: "Miembro registrado correctamente.", data: member });
    } catch (error) {
      next(error);
    }
  };

  update = (req: Request, res: Response, next: NextFunction): void => {
    try {
      const member = this.memberService.updateMember(req.params.id, {
        fullName: req.body.fullName,
        document: req.body.document,
        email: req.body.email,
        phone: req.body.phone,
        status: req.body.status,
      });
      res.json({ message: "Miembro actualizado correctamente.", data: member });
    } catch (error) {
      next(error);
    }
  };

  remove = (req: Request, res: Response, next: NextFunction): void => {
    try {
      this.memberService.deleteMember(req.params.id);
      res.json({ message: "Miembro eliminado correctamente." });
    } catch (error) {
      next(error);
    }
  };
}
