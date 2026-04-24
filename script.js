const demoUsers = [
  { email: "student@findez.com", password: "123456", role: "Student" },
  { email: "admin@findez.com", password: "admin123", role: "Admin" }
];

function seedItems() {
  if (!localStorage.getItem("findezItems")) {
    const sample = [
      { id: Date.now() + 1, type: "Found", itemName: "Student ID Card", category: "ID Cards", date: "2026-04-20", location: "Library Entrance", description: "ID card found near the library entrance.", status: "Found", owner: "Admin", image: "images/student-id-card.jpg" },
      { id: Date.now() + 2, type: "Lost", itemName: "Black Backpack", category: "Bags", date: "2026-04-21", location: "Main Hallway", description: "Black backpack with notebooks inside.", status: "Pending", owner: "Student", image: "images/black-backpack.jpg" },
      { id: Date.now() + 3, type: "Found", itemName: "Android Phone", category: "Electronics", date: "2026-04-22", location: "Cafeteria", description: "Phone found on a cafeteria chair.", status: "Claimed", owner: "Admin", image: "images/android-phone.jpg" }
    ];
    localStorage.setItem("findezItems", JSON.stringify(sample));
  }
  if (!localStorage.getItem("findezClaims")) {
    localStorage.setItem("findezClaims", JSON.stringify([]));
  }
}

function getItems() {
  return JSON.parse(localStorage.getItem("findezItems") || "[]");
}

function saveItems(items) {
  localStorage.setItem("findezItems", JSON.stringify(items));
}

function getClaims() {
  return JSON.parse(localStorage.getItem("findezClaims") || "[]");
}

function saveClaims(claims) {
  localStorage.setItem("findezClaims", JSON.stringify(claims));
}

function setCurrentUser(user) {
  localStorage.setItem("findezUser", JSON.stringify(user));
}

function getCurrentUser() {
  const raw = localStorage.getItem("findezUser");
  return raw ? JSON.parse(raw) : null;
}

function logout() {
  localStorage.removeItem("findezUser");
  window.location.href = "login.html";
}

function showMessage(el, text, type = "success") {
  if (!el) return;
  el.className = "message " + type;
  el.textContent = text;
  el.classList.remove("hidden");
}

function formatStatus(status) {
  const s = String(status || "").toLowerCase();
  if (s === "lost") return "lost";
  if (s === "found") return "found";
  if (s === "pending") return "pending";
  if (s === "claimed") return "claimed";
  if (s === "returned") return "returned";
  return "pending";
}

function getStatusClass(type, status) {
  if (status) return formatStatus(status);
  return String(type).toLowerCase() === "lost" ? "lost" : "found";
}

function getImageMarkup(item) {
  if (item.image) {
    return `<img src="${item.image}" alt="${item.itemName}">`;
  }
  return `<span>${(item.category || item.itemName || "ITEM").toUpperCase().slice(0, 12)}</span>`;
}

function prefillClaim(itemName) {
  localStorage.setItem("findezClaimItem", itemName);
  window.location.href = "claim.html";
}

function renderBrowseItems(list = null) {
  const grid = document.getElementById("listingGrid");
  if (!grid) return;
  const items = list || getItems();

  if (!items.length) {
    grid.innerHTML = '<div class="empty-state"><h3>No items found</h3><p>Try submitting a lost or found report first.</p></div>';
    return;
  }

  grid.innerHTML = items.slice().reverse().map(item => `
    <article class="listing-card">
      <div class="listing-image">${getImageMarkup(item)}</div>
      <h3>${item.itemName}</h3>
      <p class="meta"><strong>Category:</strong> ${item.category}</p>
      <p class="meta"><strong>Location:</strong> ${item.location}</p>
      <p class="meta"><strong>Date:</strong> ${item.date}</p>
      <p class="meta">${item.description}</p>
      <span class="status ${getStatusClass(item.type, item.status)}">${item.status || item.type}</span>
      <div class="inline-actions" style="margin-top: 14px;">
        <button class="btn btn-secondary btn-small" onclick="prefillClaim('${String(item.itemName).replace(/'/g, "\\'")}')">Claim This Item</button>
      </div>
    </article>
  `).join("");
}

function renderHomeStats() {
  const lostCount = document.getElementById("lostCount");
  const foundCount = document.getElementById("foundCount");
  const claimCount = document.getElementById("claimCount");
  const returnedCount = document.getElementById("returnedCount");
  const items = getItems();
  const claims = getClaims();

  if (lostCount) lostCount.textContent = items.filter(i => String(i.type).toLowerCase() === "lost").length;
  if (foundCount) foundCount.textContent = items.filter(i => String(i.type).toLowerCase() === "found").length;
  if (claimCount) claimCount.textContent = claims.length;
  if (returnedCount) returnedCount.textContent = items.filter(i => String(i.status).toLowerCase() === "returned").length;
}

function renderAdminVisibility(user) {
  const adminLink = document.getElementById("adminLink");
  if (adminLink) {
    if (user && user.role === "Admin") {
      adminLink.classList.remove("hidden");
    } else {
      adminLink.classList.add("hidden");
    }
  }
}

function enforceAdminOnly(user) {
  if (document.body.dataset.adminOnly === "true") {
    if (!user || user.role !== "Admin") {
      alert("Only the admin account can open the Admin page.");
      window.location.href = "index.html";
    }
  }
}

function renderAdminTables() {
  const itemsTable = document.getElementById("adminItemsBody");
  const claimsTable = document.getElementById("adminClaimsBody");

  if (itemsTable) {
    const items = getItems().slice().reverse();
    itemsTable.innerHTML = items.map(item => `
      <tr>
        <td>${item.image ? `<img src="${item.image}" alt="${item.itemName}" class="admin-thumb">` : "No image"}</td>
        <td>${item.itemName}</td>
        <td>${item.type}</td>
        <td>${item.category}</td>
        <td>${item.location}</td>
        <td><span class="status ${getStatusClass(item.type, item.status)}">${item.status || item.type}</span></td>
        <td>
          <div class="inline-actions">
            <button class="btn btn-small btn-secondary" onclick="updateItemStatus(${item.id}, 'Pending')">Pending</button>
            <button class="btn btn-small btn-success" onclick="updateItemStatus(${item.id}, 'Returned')">Returned</button>
            <button class="btn btn-small btn-primary" onclick="updateItemStatus(${item.id}, 'Claimed')">Claimed</button>
            <button class="btn btn-small btn-danger" onclick="deleteItem(${item.id})">Delete</button>
          </div>
        </td>
      </tr>
    `).join("");
    if (!items.length) {
      itemsTable.innerHTML = '<tr><td colspan="7">No reports submitted yet.</td></tr>';
    }
  }

  if (claimsTable) {
    const claims = getClaims().slice().reverse();
    claimsTable.innerHTML = claims.map(claim => `
      <tr>
        <td>${claim.fullName}</td>
        <td>${claim.email}</td>
        <td>${claim.itemName}</td>
        <td>${claim.proof}</td>
        <td><span class="status ${formatStatus(claim.status)}">${claim.status}</span></td>
        <td>
          <div class="inline-actions">
            <button class="btn btn-small btn-primary" onclick="updateClaimStatus(${claim.id}, 'Claimed')">Approve</button>
            <button class="btn btn-small btn-secondary" onclick="updateClaimStatus(${claim.id}, 'Pending')">Pending</button>
            <button class="btn btn-small btn-danger" onclick="deleteClaim(${claim.id})">Delete</button>
          </div>
        </td>
      </tr>
    `).join("");
    if (!claims.length) {
      claimsTable.innerHTML = '<tr><td colspan="6">No claim requests yet.</td></tr>';
    }
  }
}

function updateItemStatus(id, status) {
  const items = getItems().map(item => item.id === id ? { ...item, status } : item);
  saveItems(items);
  renderAdminTables();
  renderBrowseItems();
  renderHomeStats();
}

function deleteItem(id) {
  const items = getItems().filter(item => item.id !== id);
  saveItems(items);
  renderAdminTables();
  renderBrowseItems();
  renderHomeStats();
}

function updateClaimStatus(id, status) {
  const claims = getClaims().map(claim => claim.id === id ? { ...claim, status } : claim);
  saveClaims(claims);
  renderAdminTables();
  renderHomeStats();
}

function deleteClaim(id) {
  const claims = getClaims().filter(claim => claim.id !== id);
  saveClaims(claims);
  renderAdminTables();
  renderHomeStats();
}

function readImageFile(input, callback) {
  const file = input.files && input.files[0];
  if (!file) {
    callback("");
    return;
  }
  const reader = new FileReader();
  reader.onload = function(e) {
    callback(e.target.result);
  };
  reader.readAsDataURL(file);
}

function setupPreview(inputId, previewId) {
  const input = document.getElementById(inputId);
  const preview = document.getElementById(previewId);
  if (!input || !preview) return;

  input.addEventListener("change", () => {
    const file = input.files && input.files[0];
    if (!file) {
      preview.innerHTML = "<span>No image selected</span>";
      return;
    }
    readImageFile(input, (dataUrl) => {
      preview.innerHTML = dataUrl ? `<img src="${dataUrl}" alt="Preview">` : "<span>No image selected</span>";
    });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  seedItems();

  const loginForm = document.getElementById("loginForm");
  const loginMessage = document.getElementById("loginMessage");

  if (loginForm) {
    loginForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const email = document.getElementById("email").value.trim();
      const password = document.getElementById("password").value.trim();
      const role = document.getElementById("role").value;

      const matched = demoUsers.find(
        user => user.email === email && user.password === password && user.role === role
      );

      if (matched) {
        setCurrentUser(matched);
        window.location.href = "index.html";
      } else {
        showMessage(loginMessage, "Invalid email, password, or role.", "error");
      }
    });
  }

  const protectedPage = document.body.dataset.protected === "true";
  const user = getCurrentUser();

  if (protectedPage) {
    if (!user) {
      window.location.href = "login.html";
      return;
    }
    const userBox = document.getElementById("userBox");
    if (userBox) {
      userBox.textContent = `${user.email} (${user.role})`;
    }
  }

  renderAdminVisibility(user);
  enforceAdminOnly(user);
  renderHomeStats();

  setupPreview("lostImage", "lostPreview");
  setupPreview("foundImage", "foundPreview");

  const lostForm = document.getElementById("lostForm");
  const foundForm = document.getElementById("foundForm");
  const claimForm = document.getElementById("claimForm");

  if (lostForm) {
    lostForm.addEventListener("submit", (e) => {
      e.preventDefault();
      readImageFile(document.getElementById("lostImage"), (imageData) => {
        const item = {
          id: Date.now(),
          type: "Lost",
          itemName: document.getElementById("lostItemName").value.trim(),
          category: document.getElementById("lostCategory").value.trim(),
          date: document.getElementById("lostDate").value,
          location: document.getElementById("lostLocation").value.trim(),
          description: document.getElementById("lostDescription").value.trim(),
          status: "Lost",
          owner: user ? user.role : "Student",
          image: imageData
        };
        const items = getItems();
        items.push(item);
        saveItems(items);
        lostForm.reset();
        const preview = document.getElementById("lostPreview");
        if (preview) preview.innerHTML = "<span>No image selected</span>";
        showMessage(document.getElementById("lostMessage"), "Lost item report submitted successfully.");
        renderHomeStats();
      });
    });
  }

  if (foundForm) {
    foundForm.addEventListener("submit", (e) => {
      e.preventDefault();
      readImageFile(document.getElementById("foundImage"), (imageData) => {
        const item = {
          id: Date.now(),
          type: "Found",
          itemName: document.getElementById("foundItemName").value.trim(),
          category: document.getElementById("foundCategory").value.trim(),
          date: document.getElementById("foundDate").value,
          location: document.getElementById("foundLocation").value.trim(),
          description: document.getElementById("foundDescription").value.trim(),
          status: "Found",
          owner: user ? user.role : "Student",
          image: imageData
        };
        const items = getItems();
        items.push(item);
        saveItems(items);
        foundForm.reset();
        const preview = document.getElementById("foundPreview");
        if (preview) preview.innerHTML = "<span>No image selected</span>";
        showMessage(document.getElementById("foundMessage"), "Found item report submitted successfully.");
        renderHomeStats();
      });
    });
  }

  if (claimForm) {
    const prefill = localStorage.getItem("findezClaimItem");
    if (prefill) {
      const field = document.getElementById("claimItem");
      if (field) field.value = prefill;
      localStorage.removeItem("findezClaimItem");
    }

    claimForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const claim = {
        id: Date.now(),
        fullName: document.getElementById("claimName").value.trim(),
        email: document.getElementById("claimEmail").value.trim(),
        itemName: document.getElementById("claimItem").value.trim(),
        proof: document.getElementById("claimProof").value.trim(),
        status: "Pending"
      };
      const claims = getClaims();
      claims.push(claim);
      saveClaims(claims);
      claimForm.reset();
      showMessage(document.getElementById("claimMessage"), "Claim request sent successfully.");
      renderHomeStats();
    });
  }

  const searchInput = document.getElementById("searchInput");
  const categoryFilter = document.getElementById("categoryFilter");
  const statusFilter = document.getElementById("statusFilter");
  const searchButton = document.getElementById("searchButton");

  if (searchButton) {
    const runFilter = () => {
      const keyword = (searchInput?.value || "").toLowerCase();
      const category = categoryFilter?.value || "All Categories";
      const status = statusFilter?.value || "All Status";
      let items = getItems();

      items = items.filter(item => {
        const matchesKeyword =
          item.itemName.toLowerCase().includes(keyword) ||
          item.category.toLowerCase().includes(keyword) ||
          item.location.toLowerCase().includes(keyword);

        const matchesCategory = category === "All Categories" || item.category === category;
        const itemStatus = item.status || item.type;
        const matchesStatus = status === "All Status" || itemStatus === status || item.type === status;

        return matchesKeyword && matchesCategory && matchesStatus;
      });

      renderBrowseItems(items);
    };

    searchButton.addEventListener("click", runFilter);
    searchInput?.addEventListener("input", runFilter);
    categoryFilter?.addEventListener("change", runFilter);
    statusFilter?.addEventListener("change", runFilter);
    renderBrowseItems(getItems());
  }

  renderAdminTables();
});