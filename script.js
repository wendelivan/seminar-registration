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

  // Collect form data as URL-encoded (FormData avoids CORS preflight)
  const formData = new FormData();
  formData.append("name",         document.getElementById("name").value.trim());
  formData.append("email",        document.getElementById("email").value.trim());
  formData.append("organization", document.getElementById("org").value.trim());
  formData.append("contact",      document.getElementById("contact").value.trim());

  try {
    const res = await fetch(WEB_APP_URL, {
      method: "POST",
      body: formData
    });

    const text   = await res.text();
    const result = JSON.parse(text);

    if (result.status === "success") {
      statusDiv.textContent = "✅ Registered! Check your email for your QR ticket.";
      statusDiv.className   = "success";
      form.reset();
    } else {
      throw new Error(result.message || "Unknown error");
    }
  } catch (err) {
    statusDiv.textContent = "❌ Registration failed: " + err.message;
    statusDiv.className   = "error";
  } finally {
    submitBtn.disabled    = false;
    submitBtn.textContent = "Register";
  }
});
