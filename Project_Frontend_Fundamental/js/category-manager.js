// ===== DOM =====
const overlay = document.getElementById("overlay");
const openBtn = document.getElementById("openModal");
const closeBtn = document.querySelector(".close");
const cancelBtn = document.querySelector(".btn-cancel");
const form = document.getElementById("categoryForm");

const codeInput = document.getElementById("categoryCode");
const nameInput = document.getElementById("categoryName");
const table = document.getElementById("categoryTable");

const searchInput = document.getElementById("searchInput");
const filterStatus = document.getElementById("filterStatus");
const modalTitle = document.getElementById("modal-title");   

// ===== DATA =====
let categories = JSON.parse(localStorage.getItem("categories")) || [];
let editIndex = null;

if (!localStorage.getItem("categories")) {
  const sampleData = [
    { code: "DM001", name: "Quần áo", status: "active" },
    { code: "DM002", name: "Kính mát", status: "inactive" },
    { code: "DM003", name: "Giày dép", status: "active" },
    { code: "DM004", name: "Thời trang nam", status: "inactive" },
    { code: "DM005", name: "Thời trang nữ", status: "inactive" },
    { code: "DM006", name: "Hoa quả", status: "inactive" },
    { code: "DM007", name: "Rau", status: "active" },
    { code: "DM008", name: "Điện thoại", status: "inactive" }
  ];

  localStorage.setItem("categories", JSON.stringify(sampleData));

  // cập nhật lại biến categories
  categories = sampleData;
}

// ===== PAGINATION =====
let currentPage = 1;
const perPage = 8;

// ===== SAVE =====
function saveData() {
  localStorage.setItem("categories", JSON.stringify(categories));
}

// ===== FILTER + SEARCH =====
function getFilteredData() {
  let data = [...categories];

  // search
  const keyword = searchInput.value.toLowerCase();
  if (keyword) {
    data = data.filter(c => c.name.toLowerCase().includes(keyword));
  }

  // filter
  if (filterStatus.value === "Đang hoạt động") {
    data = data.filter(c => c.status === "active");
  }
  if (filterStatus.value === "Ngừng hoạt động") {
    data = data.filter(c => c.status === "inactive");
  }

  return data;
}

// ===== RENDER =====
function renderTable() {
  const data = getFilteredData();

  // pagination
  const start = (currentPage - 1) * perPage;
  const paginated = data.slice(start, start + perPage);

  table.innerHTML = "";

  paginated.forEach((cat, index) => {
    const realIndex = categories.findIndex(c => c.code === cat.code);

    const row = `
      <tr>
        <td>${cat.code}</td>
        <td>${cat.name}</td>
        <td>
          <span class="status ${cat.status}">
            ${cat.status === "active" ? "Đang hoạt động" : "Ngừng hoạt động"}
          </span>
        </td>
        <td>
            <button class="icon delete" onclick="deleteCategory(${realIndex})"><i
                  class="fa-regular fa-trash-can"
                  style="color: rgb(214, 25, 25)"
                ></i></button>
            <button class="icon edit" onclick="editCategory(${realIndex})"><i class="fa-solid fa-pen" style="color: rgb(214, 25, 25)"></i></button>
        </td>
      </tr>
    `;
    table.innerHTML += row;
  });

  renderPagination(data.length);
}

// ===== PAGINATION UI =====
function renderPagination(total) {
  let totalPages = Math.ceil(total / perPage);
  let html = "";

  for (let i = 1; i <= totalPages; i++) {
    html += `<button onclick="goToPage(${i})" class="${i === currentPage ? "active-page" : ""}">${i}</button>`;
  }

  const paginationEl = document.getElementById("pagination");

  if (paginationEl) {
    paginationEl.innerHTML = html;
  }
}

function goToPage(page) {
  currentPage = page;
  renderTable();
}

// ===== OPEN / CLOSE =====
openBtn.onclick = () => {
  overlay.style.display = "flex";
  editIndex = null;
  modalTitle.innerText = "Thêm mới danh mục"
};

function closeModal() {
  overlay.style.display = "none";
  form.reset();
  clearError();
  editIndex = null;

  modalTitle.innerText = "Thêm mới danh mục "
}

closeBtn.onclick = closeModal;
cancelBtn.onclick = closeModal;

// ===== ERROR =====
function clearError() {
  document.querySelectorAll(".error-text").forEach(e => e.remove());
  document.querySelectorAll("input").forEach(i => {
    i.style.border = "1px solid #d9d9d9";
  });
}

function showError(input, message) {
  const error = document.createElement("div");
  error.className = "error-text";
  error.innerText = message;

  input.style.border = "1px solid red";
  input.parentElement.appendChild(error);
}

// ===== ADD / EDIT =====
form.addEventListener("submit", (e) => {
  e.preventDefault();
  clearError();

  let isValid = true;

  const code = codeInput.value.trim();
  const name = nameInput.value.trim();
  const status = document.querySelector('input[name="status"]:checked')
    .parentElement.textContent.includes("Đang")
    ? "active"
    : "inactive";

  if (!code) {
    showError(codeInput, "Không được để trống");
    isValid = false;
  }

  if (!name) {
    showError(nameInput, "Không được để trống");
    isValid = false;
  }

  const duplicate = categories.some((c, i) => c.code === code && i !== editIndex);
  if (duplicate) {
    showError(codeInput, "Mã đã tồn tại");
    isValid = false;
  }

  if (!isValid) return;

  const newData = { code, name, status };

  if (editIndex !== null) {
    categories[editIndex] = newData;
  } else {
    categories.push(newData);
  }

  closeModal();
  saveData();
  renderTable();
});

// ===== EDIT =====
window.editCategory = function (index) {
  const cat = categories[index];

  codeInput.value = cat.code;
  nameInput.value = cat.name;

  document.querySelectorAll('input[name="status"]')[0].checked =
    cat.status === "active";
  document.querySelectorAll('input[name="status"]')[1].checked =
    cat.status === "inactive";

  overlay.style.display = "flex";
  editIndex = index;

  modalTitle.innerText = "Cập nhật danh mục"
};

// ===== DELETE =====
  let deleteIndex = null;

    const confirmOverlay = document.getElementById("confirmOverlay");
    const confirmDeleteBtn = document.getElementById("confirmDelete");
    const cancelDeleteBtn = document.getElementById("cancelDelete");

    // mở modal confirm
    window.deleteCategory = function (index) {
    deleteIndex = index;
    confirmOverlay.style.display = "flex";
    };

    // hủy
    cancelDeleteBtn.onclick = () => {
    confirmOverlay.style.display = "none";
    };

    // xác nhận xóa
    confirmDeleteBtn.onclick = () => {
    if (deleteIndex !== null) {
        categories.splice(deleteIndex, 1);
        saveData();
        renderTable();

        showToast("Xóa danh mục thành công!");
    }

    confirmOverlay.style.display = "none";
    };

    function showToast(message) {
    const toastContainer = document.getElementById("toast");

    const toast = document.createElement("div");
    toast.className = "toast success";

    toast.innerHTML = `
        <div>
        <i class="fa-solid fa-circle-check"></i>
        <strong>Thành công</strong>
        <div style="font-size:13px;">${message}</div>
        </div>
        <span style="cursor:pointer;" onclick="this.parentElement.remove()">×</span>
    `;

    toastContainer.appendChild(toast);

    setTimeout(() => {
        toast.remove();
        }, 3000);
    };

// ===== SEARCH =====
searchInput.addEventListener("input", () => {
  currentPage = 1;
  renderTable();
});

// ===== FILTER =====
filterStatus.addEventListener("change", () => {
  currentPage = 1;
  renderTable();
});

// ===== INIT =====
renderTable();