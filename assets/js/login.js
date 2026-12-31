const loginBtn = document.getElementById("loginBtn");

if (loginBtn) {
  loginBtn.addEventListener("click", () => {
    const value = document.getElementById("loginAccount").value.trim();
    const user = RolePermissionStore.accounts().find(item => item.account === value || item.phone === value);
    if (!user || !RolePermissionStore.accountEnabled(user.account, user.status === "normal")) return showToast("账号不存在或已禁用");
    const account = user.account;
    if (["zhangsan","linxiran"].includes(account)) sessionStorage.removeItem(RolePermissionStore.accountKey);
    else sessionStorage.setItem(RolePermissionStore.accountKey, account);
    sessionStorage.removeItem(RolePermissionStore.loginRoleKey);
    if (account === "linxiran") {
      sessionStorage.setItem(RolePermissionStore.reviewerKey, JSON.stringify({
        account, name: "林希然", avatar: "林", dept: "热线服务中心", role: "业务审批员",
        email: "", phone: "", signature: ""
      }));
    } else sessionStorage.removeItem(RolePermissionStore.reviewerKey);
    const business = RolePermissionStore.firstPage(false);
    const admin = RolePermissionStore.firstPage(true);
    if (!business && !admin) return showToast("当前账号未分配可访问的菜单，请联系管理员");
    loginBtn.dataset.sqIcon = "loading";
    loginBtn.textContent = "登录中...";
    setTimeout(() => {
      window.AuditTrail?.log("登录认证", "登录", "登录智能问数业务工作台");
      window.location.href = (business || "../admin/" + admin) + ".html";
    }, 450);
  });
}
