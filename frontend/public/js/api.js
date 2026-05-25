const API_BASE = "/api";

async function apiRequest(method, path, body) {
  const options = {
    method,
    headers: { "Content-Type": "application/json" },
  };
  if (body !== undefined) {
    options.body = JSON.stringify(body);
  }
  const response = await fetch(`${API_BASE}${path}`, options);
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = payload.error?.message ?? "Error en la operación.";
    const error = new Error(message);
    error.code = payload.error?.code;
    error.httpStatus = response.status;
    throw error;
  }
  return payload;
}

window.LibraryApi = {
  listBooks: () => apiRequest("GET", "/books"),
  searchBooks: (q) => apiRequest("GET", `/books/search?q=${encodeURIComponent(q)}`),
  getBook: (id) => apiRequest("GET", `/books/${id}`),
  createBook: (data) => apiRequest("POST", "/books", data),
  updateBook: (id, data) => apiRequest("PUT", `/books/${id}`, data),
  deleteBook: (id) => apiRequest("DELETE", `/books/${id}`),
  listMembers: () => apiRequest("GET", "/members"),
  getMember: (id) => apiRequest("GET", `/members/${id}`),
  createMember: (data) => apiRequest("POST", "/members", data),
  updateMember: (id, data) => apiRequest("PUT", `/members/${id}`, data),
  deleteMember: (id) => apiRequest("DELETE", `/members/${id}`),
  listLoans: () => apiRequest("GET", "/loans"),
  createLoan: (data) => apiRequest("POST", "/loans", data),
  returnLoan: (loanId, returnDate) =>
    apiRequest("POST", `/loans/${loanId}/return`, returnDate ? { returnDate } : {}),
};
