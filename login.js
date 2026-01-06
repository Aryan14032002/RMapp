const USERS = [
  {
    mobile: "9999999999",            // RM login ID (can be mobile or username)
    password: "rm@123",              // RM password
    email: "prakash.alok25@gmail.com",        // MUST match Mapping Sheet RM Email
    name: "RM One",
    role: "RM"
  },
  {
    mobile: "8888888888",
    password: "rm@456",
    email: "ashutosh10021@gmail.com",
    name: "RM Two",
    role: "RM"
  },
  {
    mobile: "7777777777",
    password: "rm@789",
    email: "Pandeyyes456@gmail.com",
    name: "RM Three",
    role: "RM"
  }
];

/*******************************
 * LOGIN HANDLER
 *******************************/
function login() {
  const mobile = document.getElementById("mobile").value.trim();
  const password = document.getElementById("password").value.trim();

  const user = USERS.find(
    u => u.mobile === mobile && u.password === password
  );

  if (!user) {
    alert("Invalid login details");
    return;
  }

  // =============================
  // SAVE SESSION (IMPORTANT)
  // =============================
  sessionStorage.setItem("userEmail", user.email); // used by Code.gs
  sessionStorage.setItem("userName", user.name);
  sessionStorage.setItem("userRole", user.role);

  // =============================
  // REDIRECT
  // =============================
  window.location.href = "today.html";
}

/*******************************
 * PASSWORD VISIBILITY TOGGLE
 *******************************/
function togglePassword() {
  const passwordInput = document.getElementById("password");
  const toggleText = document.querySelector(".show");

  if (passwordInput.type === "password") {
    passwordInput.type = "text";
    toggleText.innerText = "Hide";
  } else {
    passwordInput.type = "password";
    toggleText.innerText = "Show";
  }
}
