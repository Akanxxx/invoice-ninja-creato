/* =========================================================
   Invoice Ninja Creator — app.js
   Vanilla JS, no dependencies.
   Mock data used until Invoice Ninja API key is connected.
   ========================================================= */

// ── Mock client data (replace with real API call later) ──
var MOCK_CLIENTS = [
  { id: "c001", name: "Acme Corporation", email: "billing@acme.com" },
  { id: "c002", name: "Globex Industries", email: "accounts@globex.com" },
  { id: "c003", name: "Initech Solutions", email: "pay@initech.com" },
  { id: "c004", name: "Umbrella Corp", email: "finance@umbrella.com" },
  { id: "c005", name: "Stark Enterprises", email: "tony@stark.com" },
  { id: "c006", name: "Wayne Industries", email: "bruce@wayne.com" },
  { id: "c007", name: "Dunder Mifflin", email: "michael@dundermifflin.com" },
  { id: "c008", name: "Pied Piper", email: "richard@piedpiper.com" },
];

// ── State ──
var selectedClient = null;

// ── DOM references ──
var clientSearch   = document.getElementById("clientSearch");
var autocompleteList = document.getElementById("autocompleteList");
var clientIdInput  = document.getElementById("clientId");
var clientEmailInput = document.getElementById("clientEmail");
var quantityGroup  = document.getElementById("quantityGroup");
var quantityLabel  = document.getElementById("quantityLabel");
var quantityHint   = document.getElementById("quantityHint");
var quantityInput  = document.getElementById("quantity");
var tripFeeGroup   = document.getElementById("tripFeeGroup");
var invoiceForm    = document.getElementById("invoiceForm");
var formAlert      = document.getElementById("formAlert");

// ── Autocomplete ──
clientSearch.addEventListener("input", function () {
  var query = this.value.trim().toLowerCase();
  autocompleteList.innerHTML = "";

  if (query.length < 1) {
    autocompleteList.classList.remove("open");
    selectedClient = null;
    clientIdInput.value = "";
    clientEmailInput.value = "";
    return;
  }

  var matches = MOCK_CLIENTS.filter(function (c) {
    return c.name.toLowerCase().includes(query) ||
           c.email.toLowerCase().includes(query);
  });

  if (matches.length === 0) {
    autocompleteList.classList.remove("open");
    return;
  }

  matches.forEach(function (client) {
    var item = document.createElement("div");
    item.className = "autocomplete-item";
    item.innerHTML =
      '<div class="client-name">' + escapeHtml(client.name) + "</div>" +
      '<div class="client-email">' + escapeHtml(client.email) + "</div>";

    item.addEventListener("mousedown", function (e) {
      e.preventDefault();
      selectClient(client);
    });

    autocompleteList.appendChild(item);
  });

  autocompleteList.classList.add("open");
});

clientSearch.addEventListener("blur", function () {
  setTimeout(function () {
    autocompleteList.classList.remove("open");
  }, 150);
});

function selectClient(client) {
  selectedClient = client;
  clientSearch.value = client.name;
  clientIdInput.value = client.id;
  clientEmailInput.value = client.email;
  autocompleteList.classList.remove("open");
  clearError("clientError", clientSearch);
}

// ── Service type toggle ──
var serviceRadios = document.querySelectorAll('input[name="serviceType"]');
serviceRadios.forEach(function (radio) {
  radio.addEventListener("change", function () {
    var val = this.value;
    quantityGroup.classList.remove("hidden");

    if (val === "onsite") {
      quantityLabel.textContent = "Hours (minimum 1)";
      quantityHint.textContent  = "On-Site service is billed per hour. Minimum 1 hour.";
      quantityInput.min  = 1;
      quantityInput.step = 1;
      quantityInput.value = 1;
      tripFeeGroup.classList.remove("hidden");
    } else {
      quantityLabel.textContent = "Duration (in half-hour increments)";
      quantityHint.textContent  = "Remote service is billed per half-hour. 1 = 30 minutes.";
      quantityInput.min  = 1;
      quantityInput.step = 1;
      quantityInput.value = 1;
      tripFeeGroup.classList.add("hidden");
      document.getElementById("tripFee").value = "";
    }

    clearError("serviceError", null);
  });
});

// ── Checkbox visual feedback ──
var checkboxItems = document.querySelectorAll(".checkbox-item");
checkboxItems.forEach(function (item) {
  var cb = item.querySelector("input[type='checkbox']");
  cb.addEventListener("change", function () {
    if (this.checked) {
      item.classList.add("checked");
    } else {
      item.classList.remove("checked");
    }
  });
});

// ── Form validation & submit ──
invoiceForm.addEventListener("submit", function (e) {
  e.preventDefault();
  var valid = true;

  // Client
  if (!selectedClient) {
    showError("clientError", clientSearch);
    valid = false;
  }

  // Technician
  var tech = document.getElementById("technicianSelect").value;
  if (!tech) {
    showError("technicianError", document.getElementById("technicianSelect"));
    valid = false;
  }

  // Service type
  var serviceType = getRadioValue("serviceType");
  if (!serviceType) {
    showError("serviceError", null);
    valid = false;
  }

  // Quantity
  if (serviceType) {
    var qty = parseInt(quantityInput.value, 10);
    if (!qty || qty < 1) {
      showError("quantityError", quantityInput);
      valid = false;
    }
  }

  // Trip fee (on-site only)
  if (serviceType === "onsite") {
    var tripFee = document.getElementById("tripFee").value;
    if (!tripFee) {
      showError("tripFeeError", document.getElementById("tripFee"));
      valid = false;
    }
  }

  if (!valid) {
    showAlert("Please fix the errors above before continuing.", "error");
    return;
  }

  // ── Collect form data ──
  var addons = [];
  document.querySelectorAll(".checkbox-item input[type='checkbox']:checked").forEach(function (cb) {
    addons.push({
      value: cb.value,
      name: cb.getAttribute("data-name"),
      price: parseFloat(cb.getAttribute("data-price"))
    });
  });

  var tripFeeSelect = document.getElementById("tripFee");
  var tripFeeData = null;
  if (serviceType === "onsite" && tripFeeSelect.value) {
    var opt = tripFeeSelect.options[tripFeeSelect.selectedIndex];
    tripFeeData = {
      value: tripFeeSelect.value,
      label: opt.text,
      price: parseFloat(opt.getAttribute("data-price"))
    };
  }

  var formData = {
    client: selectedClient,
    technician: tech,
    serviceType: serviceType,
    quantity: parseInt(quantityInput.value, 10),
    tripFee: tripFeeData,
    addons: addons,
    notes: document.getElementById("invoiceNotes").value.trim()
  };

  // Save to sessionStorage and go to review page
  sessionStorage.setItem("invoiceData", JSON.stringify(formData));
  window.location.href = "review.html";
});

// ── Helpers ──
function showError(errorId, inputEl) {
  document.getElementById(errorId).classList.add("visible");
  if (inputEl) inputEl.classList.add("error");
}

function clearError(errorId, inputEl) {
  document.getElementById(errorId).classList.remove("visible");
  if (inputEl) inputEl.classList.remove("error");
}

function showAlert(msg, type) {
  formAlert.textContent = msg;
  formAlert.className = "alert alert--" + type + " visible";
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function getRadioValue(name) {
  var checked = document.querySelector('input[name="' + name + '"]:checked');
  return checked ? checked.value : null;
}

function escapeHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}