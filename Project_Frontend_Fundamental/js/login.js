// ===== login.js =====

// lấy form và input
const form = document.querySelector("form");
const inputs = form.querySelectorAll("input");

// ===== auto redirect nếu đã login (Remember me) =====
const isLogin = localStorage.getItem("isLogin");
if (isLogin === "true") {
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));
  if (currentUser) {
    window.location.href = "./dashboard.html";
  }
}

form.addEventListener("submit", (e) => {
  e.preventDefault();

  clearError();

  let isValid = true;

  const email = inputs[0];
  const password = inputs[1];
  const remember = inputs[2]; // checkbox "remember me"

  // ===== validate email =====
  if (!validateEmail(email.value.trim())) {
    showError(email, "Email không hợp lệ");
    isValid = false;
  }

  // ===== validate password =====
  if (password.value.trim() === "") {
    showError(password, "Vui lòng nhập mật khẩu");
    isValid = false;
  }

  if (!isValid) return;

  // ===== lấy danh sách user đã đăng ký =====
  const users = JSON.parse(localStorage.getItem("users")) || [];

  // tìm user theo email
  const user = users.find(u => u.email === email.value.trim());

  if (!user) {
    showError(email, "Tài khoản chưa được đăng ký");
    return;
  }

  // kiểm tra password
  if (password.value !== user.password) {
    showError(password, "Sai mật khẩu");
    return;
  }

  // ===== login thành công =====
  // chỉ lưu trạng thái login nếu nhớ
  if (remember.checked) {
    localStorage.setItem("isLogin", "true");
  } else {
    localStorage.removeItem("isLogin");
  }

  // lưu user đang login
  localStorage.setItem("currentUser", JSON.stringify(user));

  // chuyển sang dashboard
  window.location.href = "./dashboard.html";
});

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
}

// ===== xoá lỗi =====
let clearError = () => {
  document.querySelectorAll(".error").forEach(e => e.remove());
  document.querySelectorAll("input").forEach(i =>
    i.classList.remove("error-input")
  );
}

// ===== validate email =====
let validateEmail = (email) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}