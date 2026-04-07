// ===== DOM =====
const overlay = document.querySelector(".overlay");
const openBtn = document.querySelector(".header .btn");
const closeBtn = document.querySelector(".close");
const cancelBtn = document.querySelector(".btn-cancel");
const form = document.getElementById("productForm");
const submitBtn = form.querySelector('button[type="submit"]');

const tableBody = document.querySelector("tbody");

const modalTitle = document.getElementById("modal-title");

// input
const maSP = document.getElementById("maSP");
const tenSP = document.getElementById("tenSP");
const danhMuc = document.getElementById("danhMuc");
const gia = document.getElementById("gia");
const soLuong = document.getElementById("soLuong");
const giamGia = document.getElementById("giamGia");
const hinhAnh = document.getElementById("hinhAnh");
const moTa = document.getElementById("moTa");

const errors = form.querySelectorAll(".error-text");

// filter
const filterCategory = document.getElementById("filterCategory");
const filterStatus = document.getElementById("filterStatus");
const searchInput = document.querySelector(".search-box input");

const confirmOverlay = document.getElementById("confirmOverlay");
const confirmDeleteBtn = document.getElementById("confirmDelete");
const cancelDeleteBtn = document.getElementById("cancelDelete");

let deleteIndex = null;

// ===== DATA =====
let products = JSON.parse(localStorage.getItem("products")) || [];
let editIndex = null;

// sample data
if (!localStorage.getItem("products")) {
  const sample = [
    { id: "SP001", name: "Iphone 14", category: "dien-thoai", price: 20000000, quantity: 5, discount: 10, status: "active" },
    { id: "SP002", name: "Tai nghe Sony", category: "tai-nghe", price: 2000000, quantity: 10, discount: 5, status: "inactive" },
    { id: "SP003", name: "Laptop Asus", category: "may-tinh", price: 15000000, quantity: 3, discount: 15, status: "active" },

  ];

  localStorage.setItem("products", JSON.stringify(sample));
  products = sample;
}

// ===== PAGINATION =====
let currentPage = 1;
const perPage = 8;

// ===== SAVE =====
function saveData() {
  localStorage.setItem("products", JSON.stringify(products));
}

// ===== FILTER =====
function getFilteredData() {
  let data = [...products];

  const keyword = searchInput.value.toLowerCase();
  if (keyword) {
    data = data.filter(p => p.name.toLowerCase().includes(keyword));
  }

  if (filterCategory.value !== "Lọc theo danh mục") {
    data = data.filter(p => p.category === filterCategory.value);
  }

  if (filterStatus.value !== "Lọc theo trạng thái") {
    data = data.filter(p => p.status === filterStatus.value);
  }

  return data;
}

// ===== RENDER =====
function renderTable() {
  const data = getFilteredData();
  const totalPages = Math.ceil(data.length / perPage);

  if (currentPage > totalPages) currentPage = totalPages || 1;

  const start = (currentPage - 1) * perPage;
  const paginated = data.slice(start, start + perPage);

  tableBody.innerHTML = "";

  paginated.forEach((p) => {
    const realIndex = products.findIndex(x => x.id === p.id);

    const row = `
      <tr>
        <td>${p.id}</td>
        <td>${p.name}</td>
        <td>${p.price.toLocaleString()} đ</td>
        <td>${p.quantity}</td>
        <td>${p.discount || 0}%</td>
        <td>
          <span class="status ${p.status}">
            ${p.status === "active" ? "Đang hoạt động" : "Ngừng hoạt động"}
          </span>
        </td>
        <td>
  <button class="icon delete" onclick="deleteProduct(${realIndex})">
    <i class="fa-regular fa-trash-can" style="color: rgb(214, 25, 25)"></i>
  </button>
  <button class="icon edit" onclick="editProduct(${realIndex})">
    <i class="fa-solid fa-pen" style="color: rgb(214, 25, 25)"></i>
  </button>
</td>
      </tr>
    `;
    tableBody.innerHTML += row;
  });

  renderPagination(data.length);
}

// ===== PAGINATION =====
// function renderPagination(total) {
//   const totalPages = Math.ceil(total / perPage);
//   let html = "";

//   if (totalPages <= 1) {
//     document.getElementById("pagination")?.remove();
//     return;
//   }

//   html += `<button onclick="goToPage(${currentPage - 1})" ${currentPage === 1 ? "disabled" : ""}>
//   <i class="fa-solid fa-arrow-left"></i>
//   </button>`;

//   let pages = [];

//   if (totalPages <= 5) {
//     for (let i = 1; i <= totalPages; i++) pages.push(i);
//   } else {
//     pages.push(1);

//     if (currentPage > 3) pages.push("...");

//     let start = Math.max(2, currentPage - 1);
//     let end = Math.min(totalPages - 1, currentPage + 1);

//     for (let i = start; i <= end; i++) pages.push(i);

//     if (currentPage < totalPages - 2) pages.push("...");

//     pages.push(totalPages);
//   }

//   pages.forEach(p => {
//     if (p === "...") {
//       html += `<span>...</span>`;
//     } else {
//       html += `<button onclick="goToPage(${p})" class="${p === currentPage ? "active-page" : ""}">${p}</button>`;
//     }
//   });

//   html += `<button onclick="goToPage(${currentPage + 1})" ${currentPage === totalPages ? "disabled" : ""}>
//   <i class="fa-solid fa-arrow-right"></i>
//   </button>`;

//   document.getElementById("pagination").innerHTML = html;
// }

// function goToPage(page) {
//   const totalPages = Math.ceil(getFilteredData().length / perPage);
//   if (page < 1 || page > totalPages) return;

//   currentPage = page;
//   renderTable();
// }

// ===== MODAL =====
openBtn.onclick = () => {
  overlay.style.display = "flex";
  editIndex = null;

  modalTitle.innerText = "Thêm mới sản phẩm";
  submitBtn.innerText = "Thêm";
};

function closeModal() {
  overlay.style.display = "none";
  form.reset();
  editIndex = null;

  modalTitle.innerText = "Thêm mới sản phẩm";
  submitBtn.innerText = "Thêm";
}

closeBtn.onclick = closeModal;
cancelBtn.onclick = closeModal;

// ===== VALIDATE =====
function showError(input, message) {
  const error = input.parentElement.querySelector(".error-text");
  error.innerText = message;
  input.classList.add("input-error");
}

function clearError() {
  errors.forEach((e) => (e.innerText = ""));
  const inputs = form.querySelectorAll("input, select");
  inputs.forEach((input) => input.classList.remove("input-error"));
}


// ===== SUBMIT =====
form.addEventListener("submit", (e) => {
  e.preventDefault();
  clearError();

  let isValid = true;

  const id = maSP.value.trim();
  const name = tenSP.value.trim();

  if (!id) {
    showError(maSP, "Không được để trống");
    isValid = false;
  }

  if (!name) {
    showError(tenSP, "Không được để trống");
    isValid = false;
  }

  const duplicate = products.some((p, i) => p.id === id && i !== editIndex);
  if (duplicate) {
    showError(maSP, "Mã đã tồn tại");
    isValid = false;
  }

  // Giá
  const valueGia = gia.value.trim();

  if (valueGia === "") {
    showError(gia, "Giá không được để trống");
    isValid = false;
  } else if (isNaN(valueGia)) {
    showError(gia, "Giá phải là số");
    isValid = false;
  } else if (Number(valueGia) <= 0) {
    showError(gia, "Giá phải lớn hơn 0");
    isValid = false;
  }

  // Danh mục
  if (danhMuc.value === "") {
    showError(danhMuc, "Vui lòng chọn danh mục");
    isValid = false;
  }

  if (!isValid) return;

  const newProduct = {
    id,
    name,
    category: danhMuc.value,
    price: Number(gia.value),
    quantity: Number(soLuong.value) || 0,
    discount: Number(giamGia.value) || 0,
    status: document.querySelector('input[name="status2"]:checked').value
  };

  if (editIndex !== null) {
    products[editIndex] = newProduct;
  } else {
    products.push(newProduct);
    currentPage = Math.ceil(products.length / perPage);
  }

  saveData();
  closeModal();
  renderTable();
});

// ===== EDIT =====
window.editProduct = function (index) {
  const p = products[index];

  maSP.value = p.id;
  tenSP.value = p.name;
  danhMuc.value = p.category;
  gia.value = p.price;
  soLuong.value = p.quantity;
  giamGia.value = p.discount;

  document.querySelector(`input[name="status2"][value="${p.status}"]`).checked = true;

  overlay.style.display = "flex";
  editIndex = index;

  modalTitle.innerText = "Cập nhật sản phẩm";
  submitBtn.innerText = "Cập nhật";
};

// ===== DELETE =====
window.deleteProduct = function (index) {
  deleteIndex = index;
  confirmOverlay.style.display = "flex";
};

// ===== EVENTS =====
searchInput.addEventListener("input", () => {
  currentPage = 1;
  renderTable();
});

filterCategory.addEventListener("change", () => {
  currentPage = 1;
  renderTable();
});

filterStatus.addEventListener("change", () => {
  currentPage = 1;
  renderTable();
});

// hủy
cancelDeleteBtn.onclick = () => {
  confirmOverlay.style.display = "none";
};

// xác nhận xóa
confirmDeleteBtn.onclick = () => {
  if (deleteIndex !== null) {
    products.splice(deleteIndex, 1);

    // fix pagination khi xóa
    if ((currentPage - 1) * perPage >= products.length) {
      currentPage--;
    }

    saveData();
    renderTable();

    showToast("Xóa sản phẩm thành công!");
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
    <span style="cursor:pointer;" onclick="this.parentElement.remove()">x</span>
  `;

  toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 3000);
}

// ===== INIT =====
renderTable();