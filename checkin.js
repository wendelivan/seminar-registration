// ============================================================
// checkin.js — QR scanner + check-in logic
// ============================================================

// ⚠️ REPLACE this with your deployed Apps Script web app URL
const WEB_APP_URL = "https://script.google.com/macros/s/AKfycbyWdmGBv1rt87rPZZJ_sMAvxx45XzuKabR9OZUGcEbRkx8uoj_W2gAAJBUHrkxkVzVGkA/exec";

const resultDiv = document.getElementById("scan-result");
let isProcessing = false;   // prevent duplicate scans

// Initialize the QR scanner
const scanner = new Html5Qrcode("reader");

scanner.start(
  { facingMode: "environment" },        // use back camera on phones
  { fps: 10, qrbox: { width: 250, height: 250 } },
  onScanSuccess
).catch(err => {
  resultDiv.textContent = "⚠️ Camera error: " + err;
  resultDiv.className   = "red";
});

// Called every time a QR code is successfully read
async function onScanSuccess(ticketId) {
  if (isProcessing) return;             // ignore rapid-fire reads
  isProcessing = true;

  resultDiv.textContent = "⏳ Checking in…";
  resultDiv.className   = "yellow";
  resultDiv.style.display = "block";

  try {
    // Send ticket ID to Apps Script for check-in
    const url = WEB_APP_URL + "?action=checkin&ticket=" + encodeURIComponent(ticketId);
    const res = await fetch(url);
    const data = await res.json();

    if (data.status === "checked_in") {
      resultDiv.textContent = "✅ Checked In: " + data.name;
      resultDiv.className   = "green";
    } else if (data.status === "already") {
      resultDiv.textContent = "⚠️ Already checked in";
      resultDiv.className   = "yellow";
    } else {
      resultDiv.textContent = "❌ Ticket not found";
      resultDiv.className   = "red";
    }
  } catch (err) {
    resultDiv.textContent = "❌ Error: " + err.message;
    resultDiv.className   = "red";
  }

  // Allow next scan after 3 seconds
  setTimeout(() => { isProcessing = false; }, 3000);
}

