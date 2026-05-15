/**
 * Zdunskie Rzemioslo — webhook do Google Sheets
 *
 * Deployment:
 * 1. Otwórz https://script.google.com → New project
 * 2. Wklej ten kod
 * 3. Ustaw SHEET_ID (z URL arkusza Google Sheets) i opcjonalnie NOTIFY_EMAIL
 * 4. Deploy → New deployment → Type: Web app
 *    - Execute as: Me
 *    - Who has access: Anyone (must!)
 * 5. Skopiuj URL deployment → wklej do `WEBHOOK_URL` w script.js
 *
 * Jeśli zmieniasz kod, użyj "Deploy → Manage deployments → Edit (ołówek) → New version".
 * Stara URL zostaje aktywna.
 */

// === KONFIGURACJA ===
const SHEET_ID = "[GOOGLE_SHEET_ID]"; // ID arkusza z URL: docs.google.com/spreadsheets/d/[TUTAJ]/edit
const SHEET_NAME = "Leads";
const NOTIFY_EMAIL = ""; // np. "zdun@example.pl" — zostaw puste, by wyłączyć powiadomienia mailem
const ADMIN_TOKEN = ""; // opcjonalne — żeby ograniczyć dostęp; jeśli ustawisz, dodaj `token` do payloadu we frontendzie

// === HANDLER ===
function doPost(e) {
  try {
    let data = {};

    // Body przychodzi jako tekst (z text/plain content-type)
    if (e.postData && e.postData.contents) {
      data = JSON.parse(e.postData.contents);
    }

    if (ADMIN_TOKEN && data.token !== ADMIN_TOKEN) {
      return jsonResponse({ ok: false, error: "unauthorized" });
    }

    // Otwórz lub utwórz arkusz
    const ss = SpreadsheetApp.openById(SHEET_ID);
    let sheet = ss.getSheetByName(SHEET_NAME);
    if (!sheet) {
      sheet = ss.insertSheet(SHEET_NAME);
      sheet.appendRow([
        "Timestamp", "Form type", "Source", "Segment", "Segment (z radia)",
        "Imię", "Telefon", "E-mail", "Województwo", "Miasto",
        "Timing", "Wiadomość", "RODO", "Page URL", "Referrer",
        "GCLID", "FBCLID", "UTM Source", "UTM Medium", "UTM Campaign", "UTM Content", "UTM Term",
        "User Agent"
      ]);
      // Header style
      sheet.getRange(1, 1, 1, sheet.getLastColumn())
        .setFontWeight("bold")
        .setBackground("#1F1B17")
        .setFontColor("#F5EFE6");
      sheet.setFrozenRows(1);
    }

    sheet.appendRow([
      data.timestamp || new Date().toISOString(),
      data.form_type || "",
      data.source || "",
      data.segment || "",
      data.segment_choice || "",
      data.imie || "",
      data.telefon || "",
      data.email || "",
      data.wojewodztwo || "",
      data.miasto || "",
      data.timing || "",
      data.wiadomosc || "",
      data.rodo ? "TAK" : "",
      data.page_url || "",
      data.referrer || "",
      data.gclid || "",
      data.fbclid || "",
      data.utm_source || "",
      data.utm_medium || "",
      data.utm_campaign || "",
      data.utm_content || "",
      data.utm_term || "",
      data.user_agent || ""
    ]);

    // E-mail powiadomienie (opcjonalnie)
    if (NOTIFY_EMAIL) {
      const subject = `🔥 Nowy lead: ${data.imie || "?"} — ${data.segment_choice || data.segment || data.form_type || ""}`;
      const segmentLabel = data.segment_choice || data.segment || "(brak)";
      const body = [
        `Imię: ${data.imie || "—"}`,
        `Telefon: ${data.telefon || "—"}`,
        `E-mail: ${data.email || "—"}`,
        `Segment: ${segmentLabel}`,
        `Lokalizacja: ${[data.miasto, data.wojewodztwo].filter(Boolean).join(", ") || "—"}`,
        `Timing: ${data.timing || "—"}`,
        `Źródło: ${data.source || "—"} (form: ${data.form_type || "—"})`,
        `Wiadomość: ${data.wiadomosc || "—"}`,
        ``,
        `Strona: ${data.page_url || "—"}`,
        `GCLID: ${data.gclid || "—"} | FBCLID: ${data.fbclid || "—"}`,
        `UTM: ${[data.utm_source, data.utm_medium, data.utm_campaign].filter(Boolean).join(" / ") || "—"}`,
        ``,
        `Czas: ${data.timestamp || "—"}`
      ].join("\n");

      MailApp.sendEmail({
        to: NOTIFY_EMAIL,
        subject: subject,
        body: body
      });
    }

    return jsonResponse({ ok: true });

  } catch (err) {
    console.error(err);
    return jsonResponse({ ok: false, error: String(err) });
  }
}

// GET ping (dla testów: otwórz URL w przeglądarce)
function doGet() {
  return jsonResponse({ ok: true, message: "Zdunskie Rzemioslo webhook is alive." });
}

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
