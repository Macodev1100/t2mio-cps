import { DomainError } from "../errors/DomainError";

export function assertNonEmpty(value: string | undefined, fieldName: string): string {
  const trimmed = value?.trim();
  if (!trimmed) {
    throw new DomainError(`El campo '${fieldName}' es obligatorio.`, "VALIDATION_ERROR");
  }
  return trimmed;
}

export function assertPositiveInteger(value: number, fieldName: string): number {
  if (!Number.isInteger(value) || value < 1) {
    throw new DomainError(
      `'${fieldName}' debe ser un entero mayor o igual a 1.`,
      "VALIDATION_ERROR"
    );
  }
  return value;
}

export function assertValidEmail(email: string): string {
  const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!pattern.test(email)) {
    throw new DomainError("El correo electrónico no tiene un formato válido.", "VALIDATION_ERROR");
  }
  return email;
}
