/**
 * Winners Assessment Center - Google Sheets backend (Apps Script web app).
 * Setup: open the Google Sheet > Extensions > Apps Script > paste this file >
 * run setup() once (authorise) > Deploy > New deployment > Web app:
 *   Execute as: Me   |   Who has access: Anyone
 * Copy the web app URL into the page (Backend box). Codes live in the "Access" sheet (SHA-256).
 * Roles: admin (read/write/delete), assessor (read/write), viewer (read only).
 * NOTE: access codes are shared secrets over HTTPS, not full user authentication.
 * Do not store real candidate data until data-protection (Egypt PDPL 151/2020) review is done.
 */
var CHUNK = 40000, MAXCH = 5;

function sha_(s) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s, Utilities.Charset.UTF_8)
    .map(function (b) { return ('0' + (b & 255).toString(16)).slice(-2); }).join('');
}
function sheet_(name, headers) {
  var ss = SpreadsheetApp.getActiveSpreadsheet(), sh = ss.getSheetByName(name);
  if (!sh) { sh = ss.insertSheet(name); sh.appendRow(headers); }
  return sh;
}
function setup() {
  sheet_('Projects', ['project_id', 'name', 'company', 'saved_at', 'data_1', 'data_2', 'data_3', 'data_4', 'data_5']);
  sheet_('Audit_Log', ['timestamp', 'action', 'entity', 'entity_id', 'actor', 'notes']);
  var acc = sheet_('Access', ['code_sha256', 'role', 'name', 'status', 'created_at']);
  if (acc.getLastRow() < 2) {
    var code = Utilities.getUuid().replace(/-/g, '').slice(0, 12);
    acc.appendRow([sha_(code), 'admin', 'Admin', 'active', new Date()]);
    Logger.log('FIRST ADMIN CODE (shown once, store it safely): ' + code);
  }
}
/** Add a user: addUser_('assessor','Name') then read the code from the log. */
function addUser_(role, name) {
  var code = Utilities.getUuid().replace(/-/g, '').slice(0, 12);
  sheet_('Access', []).appendRow([sha_(code), role, name, 'active', new Date()]);
  Logger.log(name + ' (' + role + ') code: ' + code);
}
function who_(code) {
  if (!code) return null;
  var h = sha_(String(code)), rows = sheet_('Access', []).getDataRange().getValues();
  for (var i = 1; i < rows.length; i++) if (rows[i][0] === h && rows[i][3] === 'active') return { role: rows[i][1], name: rows[i][2] };
  return null;
}
function audit_(action, id, actor, notes) {
  sheet_('Audit_Log', []).appendRow([new Date().toISOString(), action, 'project', id, actor, notes || '']);
}
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    var b = JSON.parse(e.postData.contents), u = who_(b.code);
    if (!u) return out_({ ok: false, error: 'access_denied' });
    var sh = sheet_('Projects', []), rows = sh.getDataRange().getValues();
    if (b.action === 'ping') return out_({ ok: true, role: u.role, name: u.name });
    if (b.action === 'list') {
      var items = [];
      for (var i = 1; i < rows.length; i++) items.push({ id: rows[i][0], name: rows[i][1], company: rows[i][2], savedAt: Number(rows[i][3]) });
      return out_({ ok: true, items: items });
    }
    if (b.action === 'get') {
      for (var j = 1; j < rows.length; j++) if (rows[j][0] === b.id) return out_({ ok: true, item: { id: rows[j][0], name: rows[j][1], company: rows[j][2], savedAt: Number(rows[j][3]), data: rows[j].slice(4, 4 + MAXCH).join('') } });
      return out_({ ok: false, error: 'not_found' });
    }
    if (u.role === 'viewer') return out_({ ok: false, error: 'read_only' });
    lock.waitLock(20000);
    if (b.action === 'set') {
      var d = String(b.data || '');
      if (d.length > CHUNK * MAXCH) return out_({ ok: false, error: 'too_large' });
      var parts = []; for (var k = 0; k < MAXCH; k++) parts.push(d.slice(k * CHUNK, (k + 1) * CHUNK));
      var row = [b.id, b.name || '', b.company || '', Date.now()].concat(parts), at = -1;
      for (var m = 1; m < rows.length; m++) if (rows[m][0] === b.id) at = m + 1;
      if (at > 0) sh.getRange(at, 1, 1, row.length).setValues([row]); else sh.appendRow(row);
      audit_('project_saved', b.id, u.name, u.role);
      return out_({ ok: true });
    }
    if (b.action === 'delete') {
      if (u.role !== 'admin') return out_({ ok: false, error: 'admin_only' });
      for (var n = rows.length - 1; n >= 1; n--) if (rows[n][0] === b.id) { sh.deleteRow(n + 1); audit_('project_deleted', b.id, u.name, ''); return out_({ ok: true }); }
      return out_({ ok: false, error: 'not_found' });
    }
    return out_({ ok: false, error: 'bad_action' });
  } catch (err) {
    return out_({ ok: false, error: 'server_error' });
  } finally { try { lock.releaseLock(); } catch (_) {} }
}
function doGet() { return out_({ ok: true, service: 'winners-assessment-center' }); }
