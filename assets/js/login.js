const loginBtn = document.getElementById("loginBtn");

if (loginBtn) {
  loginBtn.addEventListener("click", () => {
    loginBtn.dataset.sqIcon = "loading";
    loginBtn.textContent = "登录中...";
    setTimeout(() => {
      window.AuditTrail?.log("登录认证", "登录", "登录智能问数业务工作台");
      window.location.href = "smart-query.html";
    }, 450);
  });
}
