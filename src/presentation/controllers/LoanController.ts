import { Request, Response, NextFunction } from "express";
import { LoanService } from "../../application/services/LoanService";

export class LoanController {
  constructor(private readonly loanService: LoanService) {}

  list = (_req: Request, res: Response, next: NextFunction): void => {
    try {
      res.json({ data: this.loanService.listLoans() });
    } catch (error) {
      next(error);
    }
  };

  getById = (req: Request, res: Response, next: NextFunction): void => {
    try {
      res.json({ data: this.loanService.getLoanById(req.params.id) });
    } catch (error) {
      next(error);
    }
  };

  listActiveByMember = (req: Request, res: Response, next: NextFunction): void => {
    try {
      res.json({ data: this.loanService.listActiveLoansByMember(req.params.memberId) });
    } catch (error) {
      next(error);
    }
  };

  create = (req: Request, res: Response, next: NextFunction): void => {
    try {
      const loan = this.loanService.registerLoan({
        memberId: req.body.memberId,
        bookIsbn: req.body.bookIsbn,
        registeredBy: req.body.registeredBy ?? "bibliotecario",
      });
      res.status(201).json({ message: "Préstamo registrado correctamente.", data: loan });
    } catch (error) {
      next(error);
    }
  };

  returnLoan = (req: Request, res: Response, next: NextFunction): void => {
    try {
      const returnDate = req.body.returnDate ? new Date(req.body.returnDate) : undefined;
      const loan = this.loanService.registerReturn({
        loanId: req.params.id,
        returnDate,
      });
      const summary =
        loan.lateDays > 0
          ? {
              lateDays: loan.lateDays,
              fineAmount: loan.fineAmount,
              message: `Devolución tardía: ${loan.lateDays} día(s), multa ${loan.fineAmount}.`,
            }
          : { message: "Devolución registrada sin mora." };

      res.json({ ...summary, data: loan });
    } catch (error) {
      next(error);
    }
  };
}
