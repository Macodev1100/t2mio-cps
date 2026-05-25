(function () {
  const alertEl = document.getElementById("system-alert");
  let booksCache = [];
  let membersCache = [];

  function showAlert(message, type) {
    alertEl.textContent = message;
    alertEl.className = `alert alert-${type}`;
    alertEl.setAttribute("data-alert-type", type);
  }

  function hideAlert() {
    alertEl.className = "alert alert-hidden";
    alertEl.textContent = "";
    alertEl.removeAttribute("data-alert-type");
  }

  function switchSection(name) {
    document.querySelectorAll(".nav-btn").forEach((b) => b.classList.toggle("active", b.dataset.section === name));
    document.querySelectorAll(".panel").forEach((p) => p.classList.toggle("active", p.id === `section-${name}`));
    hideAlert();
    if (name === "books") loadBooks();
    if (name === "members") loadMembers();
    if (name === "loans") {
      refreshLoans();
      populateLoanSelects();
    }
    if (name === "returns") {
      populateReturnSelect();
      refreshReturnsHistory();
    }
  }

  document.querySelectorAll(".nav-btn").forEach((b) =>
    b.addEventListener("click", () => switchSection(b.dataset.section))
  );

  function renderBooks(data) {
    booksCache = data;
    const tbody = document.getElementById("table-books-body");
    tbody.innerHTML = data
      .map((b) => {
        const sid = b.isbn.replace(/[^a-zA-Z0-9]/g, "");
        return `<tr data-isbn="${b.isbn}" data-book-id="${b.id}" data-testid="book-row-${sid}">
          <td>${b.isbn}</td><td>${b.title}</td>
          <td id="available-${sid}">${b.availableCopies}/${b.totalCopies}</td>
          <td class="actions">
            <button type="button" class="btn-edit-book" data-book-id="${b.id}">Editar</button>
            <button type="button" class="btn-delete-book" data-book-id="${b.id}">Eliminar</button>
          </td></tr>`;
      })
      .join("");
  }

  async function loadBooks() {
    const { data } = await LibraryApi.listBooks();
    renderBooks(data);
  }

  function resetBookForm() {
    document.getElementById("input-book-id").value = "";
    document.getElementById("form-book").reset();
    document.getElementById("input-book-copies").value = "1";
    document.getElementById("btn-book-submit").textContent = "Registrar libro";
    document.getElementById("btn-book-cancel-edit").classList.add("hidden");
    document.getElementById("input-book-isbn").disabled = false;
  }

  function fillBookForm(book) {
    document.getElementById("input-book-id").value = book.id;
    document.getElementById("input-book-title").value = book.title;
    document.getElementById("input-book-author").value = book.author;
    document.getElementById("input-book-isbn").value = book.isbn;
    document.getElementById("input-book-category").value = book.category;
    document.getElementById("input-book-copies").value = book.totalCopies;
    document.getElementById("btn-book-submit").textContent = "Guardar cambios";
    document.getElementById("btn-book-cancel-edit").classList.remove("hidden");
  }

  function renderMembers(data) {
    membersCache = data;
    const tbody = document.getElementById("table-members-body");
    tbody.innerHTML = data
      .map(
        (m) => `<tr data-member-id="${m.id}" data-document="${m.document}">
          <td>${m.id}</td><td>${m.fullName}</td><td>${m.document}</td><td>${m.status}</td>
          <td class="actions">
            <button type="button" class="btn-edit-member" data-member-id="${m.id}">Editar</button>
            <button type="button" class="btn-delete-member" data-member-id="${m.id}">Eliminar</button>
          </td></tr>`
      )
      .join("");
  }

  async function loadMembers() {
    const { data } = await LibraryApi.listMembers();
    renderMembers(data);
  }

  function resetMemberForm() {
    document.getElementById("input-member-id").value = "";
    document.getElementById("form-member").reset();
    document.getElementById("input-member-status").value = "activo";
    document.getElementById("btn-member-submit").textContent = "Registrar miembro";
    document.getElementById("btn-member-cancel-edit").classList.add("hidden");
    document.getElementById("input-member-document").disabled = false;
  }

  function fillMemberForm(member) {
    document.getElementById("input-member-id").value = member.id;
    document.getElementById("input-member-name").value = member.fullName;
    document.getElementById("input-member-document").value = member.document;
    document.getElementById("input-member-email").value = member.email;
    document.getElementById("input-member-phone").value = member.phone;
    document.getElementById("input-member-status").value = member.status;
    document.getElementById("btn-member-submit").textContent = "Guardar cambios";
    document.getElementById("btn-member-cancel-edit").classList.remove("hidden");
  }

  async function refreshLoans() {
    const { data } = await LibraryApi.listLoans();
    document.getElementById("table-loans-body").innerHTML = data
      .map(
        (l) =>           `<tr data-loan-id="${l.id}" data-book-isbn="${l.bookIsbn}" data-status="${l.status}">
            <td>${l.id}</td><td>${l.memberId}</td><td>${l.bookIsbn}</td>
          <td>${l.status}</td><td>${new Date(l.dueDate).toLocaleDateString("es-ES")}</td></tr>`
      )
      .join("");
  }

  async function refreshReturnsHistory() {
    const { data } = await LibraryApi.listLoans();
    document.getElementById("table-returns-body").innerHTML = data
      .filter((l) => l.status === "devuelto")
      .map((l) => `<tr data-loan-id="${l.id}"><td>${l.id}</td><td>${l.status}</td><td>${l.fineAmount}</td><td>${l.lateDays}</td></tr>`)
      .join("");
  }

  async function populateLoanSelects() {
    const [{ data: members }, { data: books }] = await Promise.all([
      LibraryApi.listMembers(),
      LibraryApi.listBooks(),
    ]);
    document.getElementById("select-loan-member").innerHTML =
      '<option value="">— Seleccione —</option>' +
      members.filter((m) => m.status === "activo").map((m) => `<option value="${m.id}">${m.fullName}</option>`).join("");
    document.getElementById("select-loan-book").innerHTML =
      '<option value="">— Seleccione —</option>' +
      books.map((b) => `<option value="${b.isbn}">${b.title} (${b.availableCopies} disp.)</option>`).join("");
  }

  async function populateReturnSelect() {
    const { data } = await LibraryApi.listLoans();
    document.getElementById("select-return-loan").innerHTML =
      '<option value="">— Seleccione —</option>' +
      data
        .filter((l) => l.status === "en_curso")
        .map((l) => `<option value="${l.id}">${l.id} — ${l.bookIsbn}</option>`)
        .join("");
  }

  document.getElementById("btn-book-search").addEventListener("click", async () => {
    hideAlert();
    try {
      const q = document.getElementById("input-book-search").value;
      const { data } = await LibraryApi.searchBooks(q);
      renderBooks(data);
    } catch (err) {
      showAlert(err.message, "error");
    }
  });

  document.getElementById("btn-book-clear-search").addEventListener("click", () => {
    document.getElementById("input-book-search").value = "";
    loadBooks();
  });

  document.getElementById("btn-book-cancel-edit").addEventListener("click", resetBookForm);

  document.getElementById("form-book").addEventListener("submit", async (e) => {
    e.preventDefault();
    hideAlert();
    const id = document.getElementById("input-book-id").value;
    const payload = {
      title: document.getElementById("input-book-title").value,
      author: document.getElementById("input-book-author").value,
      isbn: document.getElementById("input-book-isbn").value,
      category: document.getElementById("input-book-category").value,
      totalCopies: Number(document.getElementById("input-book-copies").value),
      createdBy: "bibliotecario-ui",
    };
    try {
      const result = id
        ? await LibraryApi.updateBook(id, payload)
        : await LibraryApi.createBook(payload);
      showAlert(result.message, "success");
      resetBookForm();
      await loadBooks();
    } catch (err) {
      showAlert(err.message, "error");
    }
  });

  document.getElementById("table-books-body").addEventListener("click", async (e) => {
    const editBtn = e.target.closest(".btn-edit-book");
    const delBtn = e.target.closest(".btn-delete-book");
    if (editBtn) {
      const book = booksCache.find((b) => b.id === editBtn.dataset.bookId);
      if (book) fillBookForm(book);
      return;
    }
    if (delBtn) {
      hideAlert();
      if (!confirm("¿Eliminar este libro?")) return;
      try {
        const { message } = await LibraryApi.deleteBook(delBtn.dataset.bookId);
        showAlert(message, "success");
        await loadBooks();
      } catch (err) {
        showAlert(err.message, "error");
      }
    }
  });

  document.getElementById("btn-member-cancel-edit").addEventListener("click", resetMemberForm);

  document.getElementById("form-member").addEventListener("submit", async (e) => {
    e.preventDefault();
    hideAlert();
    const id = document.getElementById("input-member-id").value;
    const payload = {
      fullName: document.getElementById("input-member-name").value.trim(),
      document: document.getElementById("input-member-document").value.trim(),
      email: document.getElementById("input-member-email").value.trim(),
      phone: document.getElementById("input-member-phone").value.trim(),
      status: document.getElementById("input-member-status").value,
    };
    if (!payload.fullName || !payload.document || !payload.email || !payload.phone) {
      showAlert("Complete todos los campos obligatorios del miembro.", "error");
      return;
    }
    try {
      const result = id
        ? await LibraryApi.updateMember(id, payload)
        : await LibraryApi.createMember(payload);
      showAlert(result.message, "success");
      resetMemberForm();
      await loadMembers();
    } catch (err) {
      showAlert(err.message, "error");
    }
  });

  document.getElementById("table-members-body").addEventListener("click", async (e) => {
    const editBtn = e.target.closest(".btn-edit-member");
    const delBtn = e.target.closest(".btn-delete-member");
    if (editBtn) {
      const member = membersCache.find((m) => m.id === editBtn.dataset.memberId);
      if (member) fillMemberForm(member);
      return;
    }
    if (delBtn) {
      hideAlert();
      if (!confirm("¿Eliminar este miembro?")) return;
      try {
        const { message } = await LibraryApi.deleteMember(delBtn.dataset.memberId);
        showAlert(message, "success");
        await loadMembers();
      } catch (err) {
        showAlert(err.message, "error");
      }
    }
  });

  document.getElementById("form-loan").addEventListener("submit", async (e) => {
    e.preventDefault();
    hideAlert();
    try {
      const { message } = await LibraryApi.createLoan({
        memberId: document.getElementById("select-loan-member").value,
        bookIsbn: document.getElementById("select-loan-book").value,
        registeredBy: "bibliotecario-ui",
      });
      showAlert(message, "success");
      await refreshLoans();
      await loadBooks();
      await populateLoanSelects();
    } catch (err) {
      showAlert(err.message, "error");
    }
  });

  document.getElementById("form-return").addEventListener("submit", async (e) => {
    e.preventDefault();
    hideAlert();
    const summaryEl = document.getElementById("return-summary");
    summaryEl.classList.add("hidden");
    try {
      const loanId = document.getElementById("select-return-loan").value;
      const dateVal = document.getElementById("input-return-date").value;
      const returnDate = dateVal ? new Date(dateVal + "T12:00:00").toISOString() : undefined;
      const result = await LibraryApi.returnLoan(loanId, returnDate);
      showAlert(result.message ?? "Devolución registrada.", result.data?.lateDays > 0 ? "warning" : "success");
      if (result.data) {
        summaryEl.textContent = `Préstamo ${result.data.id}: retraso ${result.data.lateDays} días, multa ${result.data.fineAmount}.`;
        summaryEl.classList.remove("hidden");
      }
      await refreshReturnsHistory();
      await loadBooks();
      await populateReturnSelect();
    } catch (err) {
      showAlert(err.message, "error");
    }
  });

  switchSection("books");
})();
