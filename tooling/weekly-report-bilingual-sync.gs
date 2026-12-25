// Weekly Mon 09:00: read every TAB of source doc -> bilingual (zh + en) -> write matching tab of company doc.
//
// Locked-down company Workspace (external accounts blocked, same as the MS DB project):
// install on the COMPANY doc, authorize with the COMPANY account. Do NOT install on the source doc.
//
// The source doc uses Google Docs "tabs" (left sidebar). getBody() only sees the first tab, so we
// iterate getTabs() and sync each tab. The COMPANY doc must have the SAME NUMBER of tabs (same order)
// as the source; the script renames the company tabs to match the source titles.
//
// Setup (all with the COMPANY account):
//   0. Share the source doc to the company account (viewer is enough).
//   1. In the COMPANY doc, create the same number of tabs as the source (left "Document tabs" -> +).
//   2. Company account: open the COMPANY doc -> Extensions -> Apps Script -> paste this -> save.
//   3. Project Settings (gear) -> time zone (GMT+08:00) Taipei.
//   4. Run createWeeklyTrigger once (authorize with the COMPANY account).
// Manual: the COMPANY doc gets a "Sync" menu -> "Sync now".
// Note: translation uses Google Translate (LanguageApp); tables are copied zh-only (dropdown chips may not survive cross-doc copy).

const SOURCE_DOC_ID  = 'YOUR_GOOGLE_ID';
const COMPANY_DOC_ID = 'YOUR_GOOGLE_ID';

function onOpen() {
  DocumentApp.getUi().createMenu('Sync')
    .addItem('Sync now (zh + en)', 'syncBilingual')
    .addToUi();
}

function syncBilingual() {
  const srcTabs = DocumentApp.openById(SOURCE_DOC_ID).getTabs();
  const dstTabs = DocumentApp.openById(COMPANY_DOC_ID).getTabs();

  for (let i = 0; i < srcTabs.length; i++) {
    if (i >= dstTabs.length) {
      throw new Error('Company doc has fewer tabs (' + dstTabs.length +
        ') than source (' + srcTabs.length + '). Add tabs to the company doc first.');
    }
    const sTab = srcTabs[i], dTab = dstTabs[i];
    try { dTab.setTitle(sTab.getTitle()); } catch (e) {}
    syncBody_(sTab.asDocumentTab().getBody(), dTab.asDocumentTab().getBody());
  }
}

function clearBody_(body) {
  body.appendParagraph('');                    // safe anchor at the end
  let guard = 0;
  while (body.getNumChildren() > 1 && guard < 5000) {
    guard++;
    try { body.removeChild(body.getChild(0)); } catch (e) { break; }
  }
  return body.getChild(0).asParagraph();
}

function syncBody_(src, dst) {
  const first = clearBody_(dst);
  const stamp = Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyy/MM/dd HH:mm');
  first.setText('Last sync: ' + stamp + ' (auto-generated, do not edit)');
  first.editAsText().setForegroundColor('#888888').setItalic(true);

  const n = src.getNumChildren();
  for (let i = 0; i < n; i++) {
    const el = src.getChild(i);
    const type = el.getType();
    try {
      if (type === DocumentApp.ElementType.PARAGRAPH) {
        const p = el.asParagraph();
        dst.appendParagraph(p.copy());
        appendEn_(dst, p.getText(), p.getHeading());
      } else if (type === DocumentApp.ElementType.LIST_ITEM) {
        const li = el.asListItem();
        dst.appendListItem(li.copy());
        appendEnList_(dst, li);
      } else if (type === DocumentApp.ElementType.TABLE) {
        dst.appendTable(el.asTable().copy());
      }
    } catch (e) {
      dst.appendParagraph('[sync error: ' + e + ']').editAsText().setForegroundColor('#cc0000');
    }
  }
}

function appendEn_(dst, text, heading) {
  const t = (text || '').trim();
  if (!hasCJK_(t)) return;
  const en = tr_(t);
  if (!en) return;
  const p = dst.appendParagraph(en);
  if (heading) p.setHeading(heading);
  p.editAsText().setForegroundColor('#666666').setItalic(true);
}

function appendEnList_(dst, li) {
  const t = (li.getText() || '').trim();
  if (!hasCJK_(t)) return;
  const en = tr_(t);
  if (!en) return;
  const item = dst.appendListItem(en);
  item.setGlyphType(li.getGlyphType()).setNestingLevel(li.getNestingLevel());
  item.editAsText().setForegroundColor('#666666').setItalic(true);
}

function hasCJK_(s) { return /[一-鿿]/.test(s); }

function tr_(t) {
  try { return LanguageApp.translate(t, '', 'en'); }
  catch (e) { return ''; }
}

function createWeeklyTrigger() {
  ScriptApp.getProjectTriggers().forEach(function (tr) {
    if (tr.getHandlerFunction() === 'syncBilingual') ScriptApp.deleteTrigger(tr);
  });
  ScriptApp.newTrigger('syncBilingual').timeBased()
    .onWeekDay(ScriptApp.WeekDay.MONDAY).atHour(9).create();
}
