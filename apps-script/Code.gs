// ============================================================
// Code.gs — Google Apps Script backend
// Copy-paste this entire file into your Apps Script editor.
// ============================================================

// ---- CONFIG ----
var SHEET_NAME = "Registrations";
var SEMINAR_TITLE = "Seminar on Web Development";
var SEMINAR_DETAILS = "December 2026 · Manila";

// ============================================================
// Handle POST requests (new registration)
// ============================================================
function doPost(e) {
  try {
    // Support both JSON body and form parameters
    var body;
    if (e.parameter && e.parameter.name) {
      body = e.parameter;
    } else {
      body = JSON.parse(e.postData.contents);
    }

    var sheet = getOrCreateSheet();

    // Generate a unique Ticket ID: SEM-XXXXXX
    var ticketId = "SEM-" + generateId(6);

    // Append row: Timestamp | Ticket ID | Name | Email | Org | Contact | Status
    sheet.appendRow([
      new Date(),
      ticketId,
      body.name,
      body.email,
      body.organization,
      body.contact,
      "Registered"
    ]);

    // Send confirmation email with QR code
    sendConfirmationEmail(body.name, body.email, ticketId);

    return jsonResponse({ status: "success", ticketId: ticketId });
  } catch (err) {
    return jsonResponse({ status: "error", message: err.message });
  }
}

// ============================================================
// Handle GET requests (check-in)
// ============================================================
function doGet(e) {
  var action = e.parameter.action;

  if (action === "checkin") {
    return handleCheckin(e.parameter.ticket);
  }

  return jsonResponse({ status: "error", message: "Unknown action" });
}

// ============================================================
// Check-in logic — find ticket and update status
// ============================================================
function handleCheckin(ticketId) {
  var sheet = getOrCreateSheet();
  var data  = sheet.getDataRange().getValues();

  for (var i = 1; i < data.length; i++) {
    if (data[i][1] === ticketId) {
      var currentStatus = data[i][6];

      if (currentStatus === "Checked In") {
        return jsonResponse({ status: "already" });
      }

      sheet.getRange(i + 1, 7).setValue("Checked In");
      sheet.getRange(i + 1, 8).setValue(new Date());

      return jsonResponse({ status: "checked_in", name: data[i][2] });
    }
  }

  return jsonResponse({ status: "not_found" });
}

// ============================================================
// Send confirmation email with embedded QR code
// ============================================================
function sendConfirmationEmail(name, email, ticketId) {
  var qrUrl = "https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=" + encodeURIComponent(ticketId);

  var subject = "Your Ticket — " + SEMINAR_TITLE;

  var htmlBody =
    "<div style='font-family:Arial,sans-serif;max-width:480px;margin:auto'>" +
      "<h2>Hi " + name + "! 👋</h2>" +
      "<p>You're registered for <strong>" + SEMINAR_TITLE + "</strong>.</p>" +
      "<p>📅 " + SEMINAR_DETAILS + "</p>" +
      "<p>Your Ticket ID: <strong>" + ticketId + "</strong></p>" +
      "<p>Show this QR code at the door:</p>" +
      "<img src='" + qrUrl + "' alt='QR Code' />" +
      "<br/><br/>" +
      "<p style='color:#888;font-size:12px'>This is an automated email. Do not reply.</p>" +
    "</div>";

  MailApp.sendEmail({
    to: email,
    subject: subject,
    htmlBody: htmlBody
  });
}

// ============================================================
// Helpers
// ============================================================

function getOrCreateSheet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAME);

  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    sheet.appendRow(["Timestamp", "Ticket ID", "Full Name", "Email", "Organization", "Contact Number", "Status", "Check-in Time"]);
  }

  return sheet;
}

function generateId(len) {
  var chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  var id = "";
  for (var i = 0; i < len; i++) {
    id += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return id;
}

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
