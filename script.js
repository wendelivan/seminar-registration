// ============================================================
// script.js — Registration form logic
// ============================================================

// Apps Script web app URL
const WEB_APP_URL = "https://script.google.com/macros/s/AKfycbyWdmGBv1rt87rPZZJ_sMAvxx45XzuKabR9OZUGcEbRkx8uoj_W2gAAJBUHrkxkVzVGkA/exec";

const form      = document.getElementById("reg-form");
const submitBtn = document.getElementById("submit-btn");
const statusDiv = document.getElementById("status");

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  // Disable button while submitting
  submitBtn.disabled    = true;
  submitBtn.textContent = "Submitting…";
  statusDiv.className   = "";
  statusDiv.style.display = "none";

  // Collect form data
  const data = {
    name:         document.getElementById("name").value.trim(),
    email:        document.getElementById("email").value.trim(),
    organization: document.getElementById("org").value.trim(),
    contact:      document.getElementById("contact").value.trim()
  };

  try {
    // Use no-cors mode to avoid Google Apps Script redirect/CORS issues
    await fetch(WEB_APP_URL, {
      method: "POST",
      mode: "no-cors",
      body: JSON.stringify(data)
    });

    // With no-cors we can't read the response, but the request goes through
    statusDiv.textContent = "✅ Registered! Check your email for your QR ticket.";
    statusDiv.className   = "success";
    form.reset();
  } catch (err) {
    statusDiv.textContent = "❌ Registration failed: " + err.message;
    statusDiv.className   = "error";
  } finally {
    submitBtn.disabled    = false;
    submitBtn.textContent = "Register";
  }
});
