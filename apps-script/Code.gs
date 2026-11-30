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
    var body = JSON.parse(e.postData.contents);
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

  for (var i = 1; i < data.length; i++) {        // skip header row
    if (data[i][1] === ticketId) {                // column B = Ticket ID
      var currentStatus = data[i][6];             // column G = Status

      if (currentStatus === "Checked In") {
        return jsonResponse({ status: "already" });
      }

      // Update status and add check-in timestamp
      sheet.getRange(i + 1, 7).setValue("Checked In");          // col G
      sheet.getRange(i + 1, 8).setValue(new Date());            // col H = check-in time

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

// Get the sheet (create with headers if it doesn't exist)
function getOrCreateSheet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAME);

  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    sheet.appendRow(["Timestamp", "Ticket ID", "Full Name", "Email", "Organization", "Contact Number", "Status", "Check-in Time"]);
  }

  return sheet;
}

// Generate a random alphanumeric string of given length
function generateId(len) {
  var chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  var id = "";
  for (var i = 0; i < len; i++) {
    id += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return id;
}

// Return a JSON response (for both doGet and doPost)
function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

