const loginBtn = document.getElementById("loginBtn");

if (loginBtn) {
  loginBtn.addEventListener("click", () => {
    const account = document.getElementById("loginAccount").value.trim();
    if (account === "zhangsan") sessionStorage.setItem(RolePermissionStore.loginRoleKey, RolePermissionStore.profileRole());
    else sessionStorage.removeItem(RolePermissionStore.loginRoleKey);
    if (account === "linxiran") {
      sessionStorage.setItem(RolePermissionStore.reviewerKey, JSON.stringify({
        account, name: "林希然", avatar: "林", dept: "热线服务中心", role: "业务审批员",
        email: "", phone: "", signature: ""
      }));
    } else sessionStorage.removeItem(RolePermissionStore.reviewerKey);
    loginBtn.dataset.sqIcon = "loading";
    loginBtn.textContent = "登录中...";
    setTimeout(() => {
      window.AuditTrail?.log("登录认证", "登录", "登录智能问数业务工作台");
      window.location.href = account === "linxiran" ? "export-management.html" : "smart-query.html";
    }, 450);
  });
}
