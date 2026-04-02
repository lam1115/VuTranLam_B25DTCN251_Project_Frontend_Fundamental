const form = document.querySelector("form");
const inputs = form.querySelectorAll("input");
const overlay = document.getElementById("successOverlay");
const okBtn = document.getElementById("okBtn");

form.addEventListener("submit", (e) => {
  e.preventDefault();

  // reset lỗi cũ
  clearError();

  let isValid = true;

  const firstName = inputs[0];
  const lastName = inputs[1];
  const email = inputs[2];
  const password = inputs[3];
  const confirmPassword = inputs[4];
  const checkbox = inputs[5];

  // ===== validate =====
  if (firstName.value.trim() === "") {
    showError(firstName, "Vui lòng nhập họ và tên đệm");
    isValid = false;
  } else if (firstName.value.length <= 1) {
    showError(firstName, "Họ và tên đệm phải có ít nhất 2 kí tự");
    isValid = false;
  }

  if (!validateName(firstName.value.trim())) {
    showError(firstName, "Họ và tên đệm không hợp lệ");
    isValid = false;
  }

  if (lastName.value.trim() === "") {
    showError(lastName, "Vui lòng nhập tên");
    isValid = false;
  } else if (lastName.value.length <= 1) {
    showError(lastName, "Tên phải có ít nhất 2 kí tự");
    isValid = false;
  }

  if (!validateName(lastName.value.trim())) {
    showError(lastName, "Tên không hợp lệ");
    isValid = false;
  }

  if (!validateEmail(email.value.trim())) {
    showError(email, "Email không hợp lệ");
    isValid = false;
  }

  if (password.value.length < 8) {
    showError(password, "Mật khẩu tối thiểu 8 ký tự");
    isValid = false;
  }

  if (password.value !== confirmPassword.value) {
    showError(confirmPassword, "Mật khẩu không khớp");
    isValid = false;
  }

  if (!checkbox.checked) {
    alert("Bạn cần đồng ý điều khoản"); // hiển thị lỗi cho checkbox
    isValid = false;
  }

  if (!isValid) return;

  // ===== lưu user vào localStorage =====
  let users = JSON.parse(localStorage.getItem("users")) || [];

  // kiểm tra email đã tồn tại
  if (users.some(u => u.email === email.value.trim())) {
    showError(email, "Email này đã được đăng ký");
    return;
  }

  const newUser = {
    firstName: firstName.value.trim(),
    lastName: lastName.value.trim(),
    email: email.value.trim(),
    password: password.value,
  };

  users.push(newUser);
  localStorage.setItem("users", JSON.stringify(users));

  // hiển thị overlay thay vì alert
  overlay.style.display = "flex";

  // khi bấm "Đồng ý", tắt overlay và chuyển sang login
  okBtn.onclick = closeOverLay;

  // bấm Enter cũng đóng overlay
  document.addEventListener("keydown", (e) => {
    if (overlay.style.display === "flex" && e.key === "Enter") {
      closeOverLay();
    }
  });
});

let closeOverLay = () => {
  overlay.style.display = "none";
  window.location.href = "./login.html"; // chuyển về login
};

// ===== hiển thị lỗi =====
let showError = (input, message) => {
  let error = input.parentElement.querySelector(".error");

  if (!error) {
    error = document.createElement("small");
    error.className = "error";
    input.parentElement.appendChild(error);
  }

  error.innerText = message;
  input.classList.add("error-input");
};

// ===== xoá lỗi =====
let clearError = () => {
  document.querySelectorAll(".error").forEach(e => e.remove());
  document.querySelectorAll("input").forEach(i =>
    i.classList.remove("error-input")
  );
};

// ===== validate email =====
let validateEmail = (email) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

// ===== validate name =====
let validateName = (name) => {
  return /^[a-zA-ZÀ-ỹ\s]+$/.test(name);
};