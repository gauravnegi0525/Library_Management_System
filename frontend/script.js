const booksGrid = document.getElementById("booksGrid");
const searchInput = document.getElementById("searchInput");
const loadingState = document.getElementById("loadingState");
const emptyState = document.getElementById("emptyState");

const totalBooksEl = document.getElementById("totalBooks");
const availableBooksEl = document.getElementById("availableBooks");
const issuedBooksEl = document.getElementById("issuedBooks");

let allBooks = [];

function getBadgeClass(quantity) {
    return quantity > 2 ? "available" : "low";
}

function getBadgeText(quantity) {
    return quantity > 2 ? "Available" : "Low Stock";
}

function renderBooks(books) {
    booksGrid.innerHTML = "";

    if (!books.length) {
        emptyState.classList.remove("hidden");
        return;
    }

    emptyState.classList.add("hidden");

    books.forEach((book) => {
        const card = document.createElement("article");
        card.className = "book-card";

        card.innerHTML = `
      <div class="book-cover">📘</div>
      <div class="book-body">
        <div class="book-title">${book.title ?? "Untitled Book"}</div>
        <div class="book-author">Author: ${book.author ?? "Unknown"}</div>

        <div class="book-meta">
          <span class="badge ${getBadgeClass(book.quantity ?? 0)}">
            ${getBadgeText(book.quantity ?? 0)}
          </span>
          <span>${book.quantity ?? 0} copies</span>
        </div>

        <div class="book-actions">
          <button class="action-btn issue-btn">Issue</button>
          <button class="action-btn secondary-btn">Details</button>
        </div>
      </div>
    `;

        booksGrid.appendChild(card);
    });
}

function updateStats(books) {
    const total = books.length;
    const available = books.filter((b) => (b.quantity ?? 0) > 0).length;
    const issued = total - available;

    totalBooksEl.textContent = total;
    availableBooksEl.textContent = available;
    issuedBooksEl.textContent = issued;
}

function filterBooks(query) {
    const q = query.toLowerCase().trim();

    if (!q) return allBooks;

    return allBooks.filter((book) => {
        const title = (book.title ?? "").toLowerCase();
        const author = (book.author ?? "").toLowerCase();
        return title.includes(q) || author.includes(q);
    });
}

async function loadBooks() {
    loadingState.classList.remove("hidden");

    try {
        const response = await fetch("http://localhost:8080/books");

        if (!response.ok) {
            throw new Error(`HTTP error: ${response.status}`);
        }

        const data = await response.json();
        allBooks = Array.isArray(data) ? data : [];

        updateStats(allBooks);
        renderBooks(allBooks);
    } catch (error) {
        console.error("Failed to load books:", error);

        allBooks = [
            { id: 1, title: "Clean Code", author: "Robert C. Martin", quantity: 5 },
            { id: 2, title: "Java: The Complete Reference", author: "Herbert Schildt", quantity: 2 },
            { id: 3, title: "Spring in Action", author: "Craig Walls", quantity: 0 },
            { id: 4, title: "Effective Java", author: "Joshua Bloch", quantity: 4 }
        ];

        updateStats(allBooks);
        renderBooks(allBooks);
    } finally {
        loadingState.classList.add("hidden");
    }
}

searchInput.addEventListener("input", (e) => {
    const filtered = filterBooks(e.target.value);
    renderBooks(filtered);
});

loadBooks();