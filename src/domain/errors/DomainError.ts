/** Error de dominio con código HTTP sugerido para la capa de presentación. */
export class DomainError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly httpStatus: number = 400
  ) {
    super(message);
    this.name = "DomainError";
  }
}
