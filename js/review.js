/* =========================================================
   Invoice Ninja Creator — review.js
   Reads form data from sessionStorage and renders review page.
   ========================================================= */

document.addEventListener("DOMContentLoaded", function () {

  // ── Load data from sessionStorage ──
  var raw = sessionStorage.getItem("invoiceData");
  if (!raw) {
    window.location.href = "index.html";
    return;
  }

  var data = JSON.parse(raw);

  // ── Populate client info ──
  document.getElementById("r-clientName").textContent = data.client.name;
  document.getElementById("r-clientEmail").textContent = data.client.email;
  document.getElementById("r-technician").textContent = data.technician;

  // ── Service type ──
  var serviceLabel = data.serviceType === "onsite" ? "On-Site" : "Remote";
  document.getElementById("r-serviceType").textContent = serviceLabel;

  // ── Quantity ──
  var qtyLabel = data.serviceType === "onsite"
    ? data.quantity + (data.quantity === 1 ? " hour" : " hours")
    : data.quantity + (data.quantity === 1 ? " half-hour (30 min)" : " half-hours (" + (data.quantity * 30) + " min)");
  document.getElementById("r-quantity").textContent = qtyLabel;

  // ── Trip fee ──
  var tripFeeRow = document.getElementById("r-tripFeeRow");
  if (data.tripFee) {
    document.getElementById("r-tripFee").textContent =
      data.tripFee.label + " — $" + data.tripFee.price.toFixed(2);
  } else {
    tripFeeRow.style.display = "none";
  }

  // ── Add-ons ──
  var addonsCard = document.getElementById("r-addonsCard");
  var addonsList = document.getElementById("r-addonsList");
  if (data.addons && data.addons.length > 0) {
    data.addons.forEach(function (addon) {
      var row = document.createElement("div");
      row.className = "review-row";
      row.innerHTML =
        '<span class="review-label">' + escapeHtml(addon.name) + "</span>" +
        '<span class="review-value">$' + addon.price.toFixed(2) + "</span>";
      addonsList.appendChild(row);
    });
  } else {
    addonsCard.style.display = "none";
  }

  // ── Notes ──
  var notesCard = document.getElementById("r-notesCard");
  if (data.notes) {
    document.getElementById("r-notes").textContent = data.notes;
  } else {
    notesCard.style.display = "none";
  }

  // ── Line items & total ──
  var lineItemsEl = document.getElementById("r-lineItems");
  var total = 0;

  // Service line
  var serviceRate = data.serviceType === "onsite" ? 75 : 50;
  var serviceTotal = serviceRate * data.quantity;
  total += serviceTotal;
  addLineItem(lineItemsEl,
    serviceLabel + " Service (" + data.quantity + " × $" + serviceRate + ")",
    serviceTotal
  );

  // Trip fee line
  if (data.tripFee) {
    total += data.tripFee.price;
    addLineItem(lineItemsEl, data.tripFee.label, data.tripFee.price);
  }

  // Add-on lines
  if (data.addons) {
    data.addons.forEach(function (addon) {
      total += addon.price;
      addLineItem(lineItemsEl, addon.name, addon.price);
    });
  }

  document.getElementById("r-total").textContent = "$" + total.toFixed(2);

  // ── Submit button ──
  document.getElementById("submitBtn").addEventListener("click", function () {
    var btn = this;
    btn.disabled = true;
    btn.textContent = "Submitting...";

    // Mock API call (replace with real PHP fetch later)
    setTimeout(function () {
      sessionStorage.removeItem("invoiceData");
      showAlert(
        "successAlert",
        "✓ Invoice created and emailed to " + data.client.email + " successfully!"
      );
      btn.style.display = "none";
      document.querySelector(".btn--outline").textContent = "← Create Another Invoice";
    }, 1500);
  });

  // ── Helpers ──
  function addLineItem(container, label, price) {
    var row = document.createElement("div");
    row.className = "review-row";
    row.innerHTML =
      '<span class="review-label">' + escapeHtml(label) + "</span>" +
      '<span class="review-value">$' + price.toFixed(2) + "</span>";
    container.appendChild(row);
  }

  function showAlert(id, msg) {
    var el = document.getElementById(id);
    el.textContent = msg;
    el.classList.add("visible");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

});