/**
 * Apps Script cho app "Tra cứu chứng từ vận chuyển".
 * Dán vào Google Sheet "Tra cứu chứng từ vận chuyển - Data & Lịch sử bắn"
 * (Tiện ích mở rộng > Apps Script), rồi Triển khai > Tuỳ chọn triển khai mới > Ứng dụng web:
 *   - Thực thi với tư cách: Tôi
 *   - Người có quyền truy cập: Bất kỳ ai
 * Copy URL ứng dụng web (…/exec) dán vào ⚙️ Cài đặt của app.
 *
 *  GET  ?action=data  -> { vouchers: [[...]], routes: [[...]] }  (dữ liệu chứng từ + Tuyến Tổng hợp)
 *  POST {action:"log", rows:[[...]]}     -> ghi lịch sử bắn vào sheet LICH_SU_BAN
 *  POST {action:"upload", rows:[[...]]}  -> thay toàn bộ sheet CHUNG_TU bằng file Excel mới
 */
const DATA_ID     = "1tHLG1g8Yg8deg_RHgVB7oWIUBH_yyivtGYgS4xSb3Eg"; // Sheet Data & Lịch sử bắn
const DATA_SHEET  = "CHUNG_TU";
const LOG_SHEET   = "LICH_SU_BAN";
const ROUTE_ID    = "1DXsen120vKs_2xjLW3a4MWV3YDDHtyfK8mzHugw1Ejw"; // TUYẾN GNNB TGDĐ-ĐMX-AK-AVA
const ROUTE_SHEET = "Tuyến Tổng hợp";

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
  try {
    const action = (e && e.parameter && e.parameter.action) || "data";
    if (action === "ping") return json_({ ok: true });
    const ss = SpreadsheetApp.openById(DATA_ID);
    const v = ss.getSheetByName(DATA_SHEET);
    const vouchers = v ? v.getDataRange().getDisplayValues() : [];
    let routes = [], routeErr = "";
    try {
      const r = SpreadsheetApp.openById(ROUTE_ID).getSheetByName(ROUTE_SHEET);
      routes = r.getDataRange().getDisplayValues();
    } catch (err) { routeErr = String(err); }
    return json_({ ok: true, at: new Date().toISOString(), vouchers: vouchers, routes: routes, routeErr: routeErr });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    const body = JSON.parse(e.postData.contents);
    const ss = SpreadsheetApp.openById(DATA_ID);
    const rows = body.rows || [];
    if (body.action === "log") {
      const sh = ss.getSheetByName(LOG_SHEET) || ss.insertSheet(LOG_SHEET);
      if (rows.length) sh.getRange(sh.getLastRow() + 1, 1, rows.length, rows[0].length).setValues(rows);
      return json_({ ok: true, saved: rows.length });
    }
    if (body.action === "upload") {
      if (!rows.length) return json_({ ok: false, error: "Không có dữ liệu" });
      const sh = ss.getSheetByName(DATA_SHEET) || ss.insertSheet(DATA_SHEET);
      sh.clearContents();
      const w = Math.max.apply(null, rows.map(r => r.length));
      const data = rows.map(r => { const x = r.slice(); while (x.length < w) x.push(""); return x; });
      sh.getRange(1, 1, data.length, w).setNumberFormat("@").setValues(data);
      return json_({ ok: true, saved: data.length - 1 });
    }
    return json_({ ok: false, error: "action không hợp lệ" });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}
