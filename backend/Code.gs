const KEYS = ['email','department','lead','staff','volunteers','event','activity','other','date','school','district','classes','count','summary','expenses','rating','follow','geo','social'];
const REQUIRED = ['email','department','lead','event','activity','date','school','district','classes','count','summary','expenses','rating','geo','social'];

function doGet() {
  return HtmlService.createHtmlOutputFromFile('Report')
    .setTitle('School Promotional Activity Report')
    .addMetaTag('viewport','width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

// Run from the Apps Script editor before deploying. The trailing underscore
// prevents calling this provisioning function from client-side code.
function setup_() {
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const props = PropertiesService.getScriptProperties();
    if (!props.getProperty('FOLDER_ID')) {
      props.setProperty('FOLDER_ID', DriveApp.createFolder('School promotional activity attachments').getId());
    }
    if (!props.getProperty('SHEET_ID')) {
      const book = SpreadsheetApp.create('School Promotional Activity Reports');
      book.getSheets()[0].setName('Reports').appendRow(['Reference','Submitted',...KEYS,'Attachment folder']);
      props.setProperty('SHEET_ID',book.getId());
    }
    console.log(SpreadsheetApp.openById(props.getProperty('SHEET_ID')).getUrl());
  } finally {lock.releaseLock();}
}

function saveReport(id, rows, files, photoCount) {
  if (!/^[0-9a-f-]{36}$/i.test(id) || !rows || REQUIRED.some(k=>typeof rows[k]!=='string'||!rows[k].trim())) throw Error('Complete all required fields.');
  if (!/^\d+$/.test(rows.count) || (rows.activity==='Other'&&!String(rows.other||'').trim())) throw Error('Check the event details.');
  if (!Array.isArray(files)||!Number.isInteger(photoCount)||photoCount<3||photoCount>10||files.length<photoCount||files.length>photoCount+1) throw Error('Check the supporting files.');
  if(files.some((f,i)=>!f||typeof f.data!=='string'||typeof f.name!=='string'||!(/^image\/[a-z0-9.+-]+$/i.test(f.type)||(i===photoCount&&f.type==='application/pdf')))) throw Error('Invalid supporting file.');
  if(files.reduce((n,f)=>n+f.data.length,0)>20*1024*1024+44) throw Error('Combined files exceed 15 MB.');
  const blobs=files.map((f,i)=>Utilities.newBlob(Utilities.base64Decode(f.data),f.type,(i<photoCount?'Photo '+(i+1):'School document')+' - '+f.name.slice(0,150)));
  const props=PropertiesService.getScriptProperties();
  const sheet=SpreadsheetApp.openById(props.getProperty('SHEET_ID')).getSheetByName('Reports');
  const root=DriveApp.getFolderById(props.getProperty('FOLDER_ID'));
  const lock=LockService.getScriptLock();
  lock.waitLock(30000);
  let folder;
  try {
    if(sheet.getRange('A:A').createTextFinder(id).matchEntireCell(true).findNext()) return id;
    folder=root.createFolder(id);
    blobs.forEach(blob=>folder.createFile(blob));
    const values=KEYS.map(k=>String(rows[k]||'')).map(v=>/^[\s]*[=+@-]/.test(v)?"'"+v:v);
    sheet.appendRow([id,new Date(),...values,folder.getUrl()]);
    return id;
  } catch(err) {
    if(folder && !sheet.getRange('A:A').createTextFinder(id).matchEntireCell(true).findNext()) folder.setTrashed(true);
    throw err;
  } finally {lock.releaseLock();}
}
