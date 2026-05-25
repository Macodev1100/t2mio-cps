import { Router } from "express";
import { getContainer } from "../../composition/container";

const { controllers } = getContainer();
const router = Router();

// HU01 — Libros (CRUD + búsqueda)
router.get("/books/search", controllers.book.search);
router.get("/books", controllers.book.list);
router.get("/books/:id", controllers.book.getById);
router.post("/books", controllers.book.create);
router.put("/books/:id", controllers.book.update);
router.delete("/books/:id", controllers.book.remove);

// HU02 — Miembros (CRUD)
router.get("/members", controllers.member.list);
router.get("/members/:id", controllers.member.getById);
router.post("/members", controllers.member.create);
router.put("/members/:id", controllers.member.update);
router.delete("/members/:id", controllers.member.remove);

// HU03 — Préstamos
router.get("/loans", controllers.loan.list);
router.get("/loans/:id", controllers.loan.getById);
router.get("/members/:memberId/loans/active", controllers.loan.listActiveByMember);
router.post("/loans", controllers.loan.create);

// HU04 — Devoluciones
router.post("/loans/:id/return", controllers.loan.returnLoan);

export default router;
