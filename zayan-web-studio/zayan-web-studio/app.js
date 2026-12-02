(() => {
  const ADMIN_PASSWORD = "zayanking";
  const $ = id => document.getElementById(id);
  const views = ["homeView", "authView", "chatView", "adminView"];
  let authMode = "login";
  let selectedCustomerId = null;
  let currentUser = null;

  const showView = id => views.forEach(view => $(view).classList.toggle("hidden", view !== id));
  const safeText = value => String(value).replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
  const timeLabel = timestamp => new Date(timestamp).toLocaleString([], {month:"short",day:"numeric",hour:"numeric",minute:"2-digit"});
  const makeId = () => (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`);

  function openAuth(mode="login") {
    setAuthMode(mode); $("authError").textContent = ""; $("authForm").reset(); showView("authView");
  }
  function setAuthMode(mode) {
    authMode = mode;
    const signup = mode === "signup";
    $("loginTab").classList.toggle("active", !signup);
    $("signupTab").classList.toggle("active", signup);
    $("nameField").classList.toggle("hidden", !signup);
    $("confirmField").classList.toggle("hidden", !signup);
    $("authTitle").textContent = signup ? "Create your account" : "Welcome back";
    $("authDescription").textContent = signup ? "Create an account to start chatting with Zayan." : "Login to continue your conversation.";
    $("authSubmit").textContent = signup ? "Create account" : "Login";
    $("password").autocomplete = signup ? "new-password" : "current-password";
    $("fullName").required = signup; $("confirmPassword").required = signup;
  }
  function enterUser(user) {
    currentUser = {...user, role:"user"}; selectedCustomerId = user.id;
    $("userLabel").textContent = currentUser.name;
    showView("chatView"); renderUserChat();
  }
  function enterAdmin() {
    currentUser = {id:"admin",name:"Zayan",role:"admin"};
    selectedCustomerId = null; showView("adminView"); renderAdmin();
  }
  function renderMessages(container, customerId, viewer) {
    const messages = ZWS.messages().filter(m => m.customerId === customerId);
    if (viewer === "admin") {
      messages.filter(m => m.sender === "user" && !m.read).forEach(m => ZWS.updateMessage(m.id,{read:true}));
    } else {
      messages.filter(m => m.sender === "admin" && !m.read).forEach(m => ZWS.updateMessage(m.id,{read:true}));
    }
    const refreshed = ZWS.messages().filter(m => m.customerId === customerId);
    if (!refreshed.length) {
      container.innerHTML = '<div class="empty-state"><span>✦</span><p>Say hello! Your conversation starts here.</p></div>';
      return;
    }
    container.innerHTML = refreshed.map(m => {
      const own = viewer === "admin" ? m.sender === "admin" : m.sender === "user";
      const status = own && m.sender === "user" ? (m.read ? "Read" : "Sent") : "";
      return `<div class="message ${own ? "user" : "admin"}">${safeText(m.text)}<span class="message-meta">${timeLabel(m.createdAt)}${status ? " · "+status : ""}</span></div>`;
    }).join("");
    container.scrollTop = container.scrollHeight;
  }
  function renderUserChat() {
    if (!currentUser || currentUser.role === "admin") return;
    renderMessages($("userMessages"), currentUser.id, "user");
  }
  function renderAdmin() {
    const users = ZWS.users();
    const allMessages = ZWS.messages();
    const unreadTotal = allMessages.filter(m => m.sender === "user" && !m.read).length;
    $("inboxCount").textContent = unreadTotal;
    $("customerList").innerHTML = users.length ? users.map(user => {
      const conversation = allMessages.filter(m => m.customerId === user.id);
      const latest = conversation[conversation.length-1];
      const unread = conversation.filter(m => m.sender === "user" && !m.read).length;
      return `<button class="customer-item ${selectedCustomerId === user.id ? "selected" : ""}" data-customer="${safeText(user.id)}">
        <span class="customer-avatar">${safeText((user.name || "?").charAt(0).toUpperCase())}</span>
        <span class="customer-info"><strong>${safeText(user.name)}</strong><small>${latest ? safeText(latest.text.slice(0,32)) : "No messages yet"}</small></span>
        ${unread ? `<span class="unread-badge">${unread}</span>` : ""}
      </button>`;
    }).join("") : '<div class="empty-list">No customers yet.<br>New signups will appear here.</div>';

    if (!selectedCustomerId || !users.some(u => u.id === selectedCustomerId)) {
      selectedCustomerId = null;
      $("adminConversationHeading").innerHTML = '<div class="avatar">Z</div><div><h2>Select a conversation</h2><p>Choose a customer to read and reply.</p></div>';
      $("adminMessages").innerHTML = '<div class="empty-state"><span>✉</span><p>Your customer conversations will appear here.</p></div>';
      $("adminMessageInput").disabled = true; $("adminMessageInput").placeholder = "Select a customer first...";
      $("adminMessageForm").querySelector("button").disabled = true;
    } else {
      const user = users.find(u => u.id === selectedCustomerId);
      $("adminConversationHeading").innerHTML = `<div class="avatar">${safeText(user.name.charAt(0).toUpperCase())}</div><div><h2>${safeText(user.name)}</h2><p>${safeText(user.email)}</p></div>`;
      renderMessages($("adminMessages"), selectedCustomerId, "admin");
      $("adminMessageInput").disabled = false; $("adminMessageInput").placeholder = "Write a reply...";
      $("adminMessageForm").querySelector("button").disabled = false;
    }
    $("customerList").querySelectorAll("[data-customer]").forEach(button => button.addEventListener("click", () => {
      selectedCustomerId = button.dataset.customer; renderAdmin();
    }));
  }
  function sendMessage(customerId, sender, text) {
    const trimmed = text.trim();
    if (!trimmed) return;
    ZWS.saveMessage({id:makeId(),customerId,sender,text:trimmed,createdAt:Date.now(),read:false});
  }
  $("year").textContent = new Date().getFullYear();
  $("navLogin").addEventListener("click", () => openAuth("login"));
  $("heroLogin").addEventListener("click", () => openAuth("login"));
  $("startChat").addEventListener("click", () => openAuth("signup"));
  $("backHome").addEventListener("click", () => showView("homeView"));
  $("loginTab").addEventListener("click", () => setAuthMode("login"));
  $("signupTab").addEventListener("click", () => setAuthMode("signup"));

  $("authForm").addEventListener("submit", event => {
    event.preventDefault(); $("authError").textContent = "";
    const name = $("fullName").value.trim(), email = $("email").value.trim().toLowerCase();
    const password = $("password").value, confirm = $("confirmPassword").value;
    if (password === ADMIN_PASSWORD) { enterAdmin(); return; }
    const users = ZWS.users();
    if (authMode === "signup") {
      if (name.length < 2) { $("authError").textContent = "Please enter your full name."; return; }
      if (password.length < 6) { $("authError").textContent = "Please use at least 6 characters for your password."; return; }
      if (password !== confirm) { $("authError").textContent = "Passwords do not match."; return; }
      if (users.some(u => u.email === email)) { $("authError").textContent = "An account with this email already exists. Please login."; return; }
      const user = {id:makeId(),name,email,password,createdAt:Date.now()};
      ZWS.saveUser(user); ZWS.set(ZWS.SESSION,{role:"user",userId:user.id}); enterUser(user);
    } else {
      const user = users.find(u => u.email === email && u.password === password);
      if (!user) { $("authError").textContent = "Email or password is incorrect."; return; }
      ZWS.set(ZWS.SESSION,{role:"user",userId:user.id}); enterUser(user);
    }
  });

  $("userMessageForm").addEventListener("submit", event => {
    event.preventDefault(); if (!currentUser || currentUser.role !== "user") return;
    const input = $("userMessageInput"); if (!input.value.trim()) return;
    sendMessage(currentUser.id,"user",input.value); input.value=""; renderUserChat();
  });
  $("adminMessageForm").addEventListener("submit", event => {
    event.preventDefault(); if (!selectedCustomerId) return;
    const input = $("adminMessageInput"); if (!input.value.trim()) return;
    sendMessage(selectedCustomerId,"admin",input.value); input.value=""; renderAdmin();
  });
  $("userLogout").addEventListener("click", () => { ZWS.logout(); currentUser=null; showView("homeView"); });
  $("adminLogout").addEventListener("click", () => { ZWS.logout(); currentUser=null; selectedCustomerId=null; showView("homeView"); });

  // Restore a saved login session after refresh.
  const session = ZWS.session();
  if (session?.role === "admin") enterAdmin();
  else if (session?.role === "user") {
    const user = ZWS.users().find(u => u.id === session.userId);
    if (user) enterUser(user); else { ZWS.logout(); showView("homeView"); }
  } else showView("homeView");

  // Refresh the active inbox/chat when this page is revisited or another tab changes storage.
  window.addEventListener("storage", event => {
    if (event.key === ZWS.MESSAGES || event.key === ZWS.USERS) {
      if (currentUser?.role === "admin") renderAdmin();
      else if (currentUser?.role === "user") renderUserChat();
    }
  });
})();
