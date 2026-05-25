/** Genera sufijos únicos para evitar colisiones entre ejecuciones en la misma sesión del servidor. */
function uniqueSuffix() {
  return Date.now().toString(36).slice(-6);
}

module.exports = {
  uniqueSuffix,
  bookHappyPath: (suffix = uniqueSuffix()) => ({
    title: "Cien años de soledad",
    author: "Gabriel García Márquez",
    isbn: `978-84-376-${suffix}`,
    category: "Ficción",
    copies: 3,
  }),
  bookDuplicate: () => ({
    title: "Libro duplicado de prueba",
    author: "Autor Prueba QA",
    isbn: "978-84-1234-567-8",
    category: "Ensayo",
    copies: 1,
  }),
  memberHappyPath: (suffix) => ({
    fullName: "Ana María López Ruiz",
    document: `Q${suffix}12345`.slice(0, 9).toUpperCase(),
    email: `ana.lopez.${suffix}@email.test`,
    phone: "600112233",
  }),
};
