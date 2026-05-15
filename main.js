const editModal = document.getElementById("editModal");
const deleteModal = document.getElementById("deleteModal");

const editTitle = document.getElementById("editTitle");
const editDesc = document.getElementById("editDesc");

const createModal = document.getElementById("createModal");
const openCreateBtn = document.querySelector('[data-action="open-create"]');
const closeCreate = document.getElementById("closeCreate");
const cancelCreate = document.getElementById("cancelCreate");

const createForm = document.getElementById("createForm");
const createTitle = document.getElementById("createTitle");
const createDesc = document.getElementById("createDesc");
const closeEdit = document.getElementById("closeEdit");
const cancelEdit = document.getElementById("cancelEdit");

const cancelDelete = document.getElementById("cancelDelete");
const confirmDelete = document.getElementById("confirmDelete");

const editForm = document.getElementById("editForm");

const refreshBtn = document.querySelector('[data-action="refresh"]');
const todoList = document.querySelector('[data-list="todos"]');

const currentPageEl = document.querySelector('[data-page="current"]');
const totalPageEl = document.querySelector('[data-page="total"]');
const nextBtn = document.querySelector('[data-action="next"]');
const prevBtn = document.querySelector('[data-action="prev"]');

let currentFilter = "all";
let currentSort = "newest";
let selectedTodo = null;
let currentPage = 1;
let searchText = "";
let limit = 10;
let totalPages = 1;
let allTodos = [];

const Base_Url = "https://jsonplaceholder.typicode.com/todos";

async function getTodos(page = 1) {
  try {
    const res = await fetch(`${Base_Url}?_page=${page}&_limit=${limit}`);
    const data = await res.json();
    
    const total = res.headers.get("x-total-count");
    totalPages = Math.ceil(total / limit);
    
    currentPage = page;
    
    currentPageEl.textContent = currentPage;
    totalPageEl.textContent = totalPages;
    
    nextBtn.disabled = currentPage >= totalPages;
    prevBtn.disabled = currentPage <= 1;
    
    allTodos = data;
    renderTodos(allTodos);
  } catch (err) {
    console.log(err);
  }
}

function renderTodos(todos) {
  if (!todoList) return;
  todoList.innerHTML = "";
  
  let result = [...todos];
  
  if (searchText) {
    result = result.filter((item) =>
      item.title && item.title.toLowerCase().includes(searchText)
    );
  }
  
  if (currentFilter === "active") {
    result = result.filter((item) => !item.completed);
  } else if (currentFilter === "completed") {
    result = result.filter((item) => item.completed);
  }
  
  if (currentSort === "newest") {
    result.sort((a, b) => b.id - a.id);
  } else if (currentSort === "oldest") {
    result.sort((a, b) => a.id - b.id);
  } else if (currentSort === "az") {
    result.sort((a, b) => (a.title || "").localeCompare(b.title || ""));
  } else if (currentSort === "za") {
    result.sort((a, b) => (b.title || "").localeCompare(a.title || ""));
  }
  
  result.forEach((item) => {
    const li = document.createElement("li");
    
    li.className = `todo-item ${item.completed ? "is-done" : ""}`;
    li.setAttribute("data-id", item.id);
    li.setAttribute("data-completed", item.completed);
    
    li.innerHTML = `
      <button class="check ${item.completed ? "is-checked" : ""}" data-action="toggle">
        ${item.completed ? "✓" : ""}
      </button>
      
      <div class="todo-content">
        <div class="todo-top">
          <h3 class="todo-title">${escapeHtml(item.title)}</h3>
          <span class="badge ${item.completed ? "badge-done" : "badge-active"}">
            ${item.completed ? "Completed" : "Active"}
          </span>
        </div>
        
        <p class="todo-desc">User ID: ${item.userId}</p>
      </div>
      
      <div class="todo-actions">
        <button class="icon-btn" data-action="edit">✎</button>
        <button class="icon-btn danger" data-action="delete">🗑</button>
      </div>
    `;
    
    todoList.appendChild(li);
  });
  
  updateStats(result);
}

function updateStats(todos) {
  const total = todos.length;
  const done = todos.filter(t => t.completed).length;
  const active = total - done;
  
  const totalStat = document.querySelector('[data-stat="count"]');
  const doneStat = document.querySelector('[data-stat="done"]');
  const activeStat = document.querySelector('[data-stat="active"]');
  
  if (totalStat) totalStat.textContent = total;
  if (doneStat) doneStat.textContent = done;
  if (activeStat) activeStat.textContent = active;
}

function escapeHtml(str) {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

openCreateBtn.addEventListener("click", () => {
  createModal.classList.remove("hidden");
});

function closeCreateModal() {
  createModal.classList.add("hidden");
  if (createForm) createForm.reset();
}

closeCreate?.addEventListener("click", closeCreateModal);
cancelCreate?.addEventListener("click", closeCreateModal);

document.addEventListener("click", (e) => {
  const editBtn = e.target.closest('[data-action="edit"]');
  const deleteBtn = e.target.closest('[data-action="delete"]');
  
  if (editBtn) {
    selectedTodo = editBtn.closest(".todo-item");
    if (selectedTodo) {
      const titleEl = selectedTodo.querySelector(".todo-title");
      const descEl = selectedTodo.querySelector(".todo-desc");
      
      editTitle.value = titleEl ? titleEl.textContent : "";
      editDesc.value = descEl ? descEl.textContent : "";
      
      editModal.classList.remove("hidden");
    }
  }
  
  if (deleteBtn) {
    selectedTodo = deleteBtn.closest(".todo-item");
    deleteModal.classList.remove("hidden");
  }
});

function closeEditModal() {
  editModal.classList.add("hidden");
}

closeEdit?.addEventListener("click", closeEditModal);
cancelEdit?.addEventListener("click", closeEditModal);

editForm?.addEventListener("submit", (e) => {
  e.preventDefault();
  
  if (!selectedTodo) return;
  
  const titleEl = selectedTodo.querySelector(".todo-title");
  const descEl = selectedTodo.querySelector(".todo-desc");
  
  if (titleEl) titleEl.textContent = editTitle.value;
  if (descEl) descEl.textContent = editDesc.value;
  
  closeEditModal();
});

cancelDelete?.addEventListener("click", () => {
  deleteModal.classList.add("hidden");
});

confirmDelete?.addEventListener("click", () => {
  if (!selectedTodo) return;
  
  selectedTodo.remove();
  deleteModal.classList.add("hidden");
  
  const remainingTodos = document.querySelectorAll('.todo-item');
  const completedCount = Array.from(remainingTodos).filter(todo => 
    todo.getAttribute('data-completed') === 'true'
  ).length;
  const activeCount = remainingTodos.length - completedCount;
  
  const totalStat = document.querySelector('[data-stat="count"]');
  const doneStat = document.querySelector('[data-stat="done"]');
  const activeStat = document.querySelector('[data-stat="active"]');
  
  if (totalStat) totalStat.textContent = remainingTodos.length;
  if (doneStat) doneStat.textContent = completedCount;
  if (activeStat) activeStat.textContent = activeCount;
});

createForm?.addEventListener("submit", async (e) => {
  e.preventDefault();
  
  const newTodo = {
    title: createTitle?.value || "",
    body: createDesc?.value || "",
    completed: false,
    userId: 1,
  };
  
  if (!newTodo.title.trim()) {
    alert("Iltimos, title kiriting!");
    return;
  }
  
  try {
    const res = await fetch(Base_Url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newTodo),
    });
    
    const data = await res.json();
    
    const li = document.createElement("li");
    
    li.className = "todo-item";
    li.dataset.id = data.id || Date.now();
    li.dataset.completed = "false";
    
    li.innerHTML = `
      <button class="check" data-action="toggle"></button>
      
      <div class="todo-content">
        <div class="todo-top">
          <h3 class="todo-title">${escapeHtml(newTodo.title)}</h3>
          <span class="badge badge-active">Active</span>
        </div>
        
        <p class="todo-desc">${escapeHtml(newTodo.body)}</p>
      </div>
      
      <div class="todo-actions">
        <button class="icon-btn" data-action="edit">✎</button>
        <button class="icon-btn danger" data-action="delete">🗑</button>
      </div>
    `;
    
    todoList?.prepend(li);
    closeCreateModal();
    
    const totalTodos = document.querySelectorAll('.todo-item');
    const totalStat = document.querySelector('[data-stat="count"]');
    if (totalStat) totalStat.textContent = totalTodos.length;
    
  } catch (err) {
    console.log(err);
    alert("Todo qo'shishda xatolik yuz berdi!");
  }
});

document.querySelector('[data-field="sort"]')?.addEventListener("change", (e) => {
  currentSort = e.target.value;
  renderTodos(allTodos);
});



const searchInput = document.querySelector('[data-field="search"]');
let searchTimeout;
searchInput?.addEventListener("input", (e) => {
  clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => {
    searchText = e.target.value.toLowerCase();
    renderTodos(allTodos);
  }, 300);
});

document.querySelectorAll("[data-filter]").forEach(btn => {
  btn.addEventListener("click", () => {
    currentFilter = btn.dataset.filter;
    
    document.querySelectorAll("[data-filter]").forEach((b) =>
      b.classList.remove("is-active")
    );
    
    btn.classList.add("is-active");
    renderTodos(allTodos);3
  });
});

refreshBtn?.addEventListener("click", () => {
  searchText = "";
  currentFilter = "all";
  currentSort = "newest";
  currentPage = 1;
  
  if (searchInput) searchInput.value = "";
  
  const filterBtns = document.querySelectorAll("[data-filter]");
  filterBtns.forEach(btn => btn.classList.remove("is-active"));
  const allBtn = document.querySelector('[data-filter="all"]');
  if (allBtn) allBtn.classList.add("is-active");
  
  const sortSelect = document.querySelector('[data-field="sort"]');
  if (sortSelect) sortSelect.value = "newest";
  
  getTodos(1);
});

nextBtn?.addEventListener("click", () => {
  if (currentPage < totalPages) {
    getTodos(currentPage + 1);
  }
});

prevBtn?.addEventListener("click", () => {
  if (currentPage > 1) {
    getTodos(currentPage - 1);
  }
});

document.addEventListener("click", async (e) => {
  const toggleBtn = e.target.closest('[data-action="toggle"]');
  if (!toggleBtn) return;
  
  const todoItem = toggleBtn.closest('.todo-item');
  if (!todoItem) return;
  
  const isCompleted = todoItem.getAttribute('data-completed') === 'true';
  const newCompleted = !isCompleted;
  const todoId = Number(todoItem.getAttribute('data-id'));

  // ✅ allTodos massivini yangilash
  const found = allTodos.find(t => t.id === todoId);
  if (found) found.completed = newCompleted;

  todoItem.setAttribute('data-completed', newCompleted);
  todoItem.classList.toggle('is-done', newCompleted);
  
  const checkBtn = todoItem.querySelector('.check');
  if (checkBtn) {
    checkBtn.classList.toggle('is-checked', newCompleted);
    checkBtn.textContent = newCompleted ? '✓' : '';
  }
  
  const badge = todoItem.querySelector('.badge');
  if (badge) {
    badge.textContent = newCompleted ? 'Completed' : 'Active';
    badge.className = `badge ${newCompleted ? 'badge-done' : 'badge-active'}`;
  }
  
  const allTodosItems = document.querySelectorAll('.todo-item');
  const completedCount = Array.from(allTodosItems).filter(todo => 
    todo.getAttribute('data-completed') === 'true'
  ).length;
  const activeCount = allTodosItems.length - completedCount;
  
  const doneStat = document.querySelector('[data-stat="done"]');
  const activeStat = document.querySelector('[data-stat="active"]');
  
  if (doneStat) doneStat.textContent = completedCount;
  if (activeStat) activeStat.textContent = activeCount;
});

const mainPageForm = document.querySelector('[data-form="create"]');
const mainPageTitle = document.getElementById("todoTitle");
const mainPageDesc = document.getElementById("todoDesc");

mainPageForm?.addEventListener("submit", async (e) => {
  e.preventDefault();
  
  const newTodo = {
    title: mainPageTitle?.value || "",
    body: mainPageDesc?.value || "",
    completed: false,
    userId: 1,
  };
  
  if (!newTodo.title.trim()) {
    alert("Iltimos, title kiriting!");
    return;
  }
  
  try {
    const res = await fetch(Base_Url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newTodo),
    });
    
    const data = await res.json();
    
    const li = document.createElement("li");
    li.className = "todo-item";
    li.dataset.id = data.id || Date.now();
    li.dataset.completed = "false";
    
    li.innerHTML = `
      <button class="check" data-action="toggle"></button>
      <div class="todo-content">
        <div class="todo-top">
          <h3 class="todo-title">${escapeHtml(newTodo.title)}</h3>
          <span class="badge badge-active">Active</span>
        </div>
        <p class="todo-desc">${escapeHtml(newTodo.body)}</p>
      </div>
      <div class="todo-actions">
        <button class="icon-btn" data-action="edit">✎</button>
        <button class="icon-btn danger" data-action="delete">🗑</button>
      </div>
    `;
    
    todoList?.prepend(li);
    mainPageForm.reset();
    
    const totalTodos = document.querySelectorAll('.todo-item');
    const totalStat = document.querySelector('[data-stat="count"]');
    if (totalStat) totalStat.textContent = totalTodos.length;
    
  } catch (err) {
    console.log(err);
    alert("Todo qo'shishda xatolik yuz berdi!");
  }
}); 

getTodos();