// kitchen-print.js — พิมพ์ใบออเดอร์ครัว (ภาษาไทย) อัตโนมัติเมื่อมีออเดอร์เข้า
//
// - เปิด/ปิดแยกเป็นรายเครื่อง: เปิดเฉพาะเครื่องที่ต่อเครื่องพิมพ์ ไม่งั้นหลายเครื่องจะพิมพ์ซ้ำกัน
// - จำออเดอร์ที่พิมพ์แล้วไว้ในเครื่อง: รีเฟรชหน้าไม่พิมพ์ซ้ำ และออเดอร์ที่เข้าตอนหน้าปิดอยู่ (ของวันนี้) จะพิมพ์ตามให้
// - 'pc'    = window.print() — จะไม่มีหน้าต่างถามเมื่อเปิด Chrome ด้วย --kiosk-printing (ใช้ไฟล์ kitchen-autoprint.bat)
//   'rawbt' = แอป RawBT บน Android
//   'ble'   = ต่อเครื่องพิมพ์บลูทูธโดยตรง พิมพ์เองไม่ต้องแตะ (iPhone/iPad ต้องเปิดด้วย Bluefy) — ดู ble-print.js
//   'ios'   = แอป Bluetooth Print บน iPhone/iPad — iOS ไม่ยอมให้เว็บสั่งพิมพ์เอง จึงเตรียมใบไว้ให้แตะครั้งเดียว
import { parseItemName, wrapText as wrap } from './i18n.js?v=2';
import { bleRemembers, bleSupported, bleReady, bleName, bleConnect, blePrint, onBleChange, getSpeed, setSpeed, NEED_BROWSER } from './ble-print.js?v=3';

const K = window.SHOP.key + '.kprint';
export const COPIES = Math.max(1, Math.min(5, parseInt(window.SHOP.kitchenCopies, 10) || 2));
const read = (k, d) => { try{ const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; }catch(e){ return d; } };
const write = (k, v) => { try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} };

const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const cfg = Object.assign({on:false, mode:isIOS ? (bleSupported() ? 'ble' : 'ios') : /Android/i.test(navigator.userAgent) ? 'rawbt' : 'pc', paper:58}, read(K, {}));
let doneIds = new Set(read(K+'.done', []));
let orders = null, baseline = false, busy = false, again = false, ui = null, menuNames = [];

export const setMenuNames = names => { menuNames = names; };
function markDone(ids){
  read(K+'.done', []).forEach(i => doneIds.add(i));              // รวมกับที่แท็บอื่นในเครื่องเดียวกันบันทึกไว้
  ids.forEach(i => doneIds.add(i));
  doneIds = new Set([...doneIds].slice(-800));
  write(K+'.done', [...doneIds]);
}
const waiting = () => (orders || [])
  .filter(o => !doneIds.has(o.id) && (o.status === 'รอดำเนินการ' || o.status === 'กำลังทำ'))
  .sort((a,b) => a.createdAt - b.createdAt);

// ---------- วาดใบออเดอร์ ----------
// คืน canvas ขาวดำ กว้างเท่าพื้นที่พิมพ์จริง (58 มม. = 384 จุด, 80 มม. = 576 จุด) คูณ scale
export async function drawTicket(o, paper, scale){
  const W = Number(paper) === 80 ? 576 : 384, P = 6, F = '"Noto Sans Thai",sans-serif';
  try{ await Promise.all([document.fonts.load('400 28px "Noto Sans Thai"','ก'), document.fonts.load('600 28px "Noto Sans Thai"','ก')]); }catch(e){}
  const paint = (c) => {                                          // วาดสองรอบ: รอบแรกวัดความสูง รอบสองวาดจริง
    let y = 8;
    const font = (sz, b) => { c.font = `${b?600:400} ${sz}px ${F}`; };
    const text = (s, sz, b, x = P) => { font(sz, b); wrap(c, s, W-P-x).forEach(l => { c.fillText(l, x, y); y += Math.round(sz*1.45); }); };
    const center = (s, sz, b) => { font(sz, b); wrap(c, s, W-P*2).forEach(l => { c.fillText(l, (W - c.measureText(l).width)/2, y); y += Math.round(sz*1.4); }); };
    const line = () => { y += 6; c.fillRect(P, y, W-P*2, 2); y += 10; };
    c.fillStyle = '#000'; c.textBaseline = 'top';
    center('ใบออเดอร์ครัว', 24, false);
    if(o.type === 'takeaway'){ center('กลับบ้าน', 44, true); center(String(o.customerName || '-'), 34, true); }
    else center('โต๊ะ ' + o.table, 54, true);
    center(new Date(o.createdAt || Date.now()).toLocaleString('th-TH', {timeZone:'Asia/Bangkok', dateStyle:'medium', timeStyle:'short'}), 24, false);
    line();
    let n = 0;
    (Array.isArray(o.items) ? o.items : Object.values(o.items || {})).forEach(it => {
      const p = parseItemName(it && it.name, menuNames); n += p.qty;
      const q = p.qty + 'x'; font(32, true);
      const x = P + Math.max(52, c.measureText(q).width + 12);
      c.fillText(q, P, y); text(p.base, 32, true, x);
      p.opts.split(', ').filter(Boolean).forEach(s => text('- ' + s, 27, false, x));   // ของในชุด/ตัวเลือก บรรทัดละอย่าง
      if(p.note) text('** ' + p.note, 27, true, x);
      y += 8;
    });
    line();
    center('รวม ' + n + ' รายการ', 26, true);
    return y + 6;
  };
  const cv = document.createElement('canvas'), H = paint(cv.getContext('2d'));
  cv.width = W*scale; cv.height = H*scale;
  const c = cv.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, cv.width, cv.height); c.scale(scale, scale);
  paint(c);
  return cv;
}

// ---------- ส่งเข้าเครื่องพิมพ์ ----------
// คอมพิวเตอร์: งานพิมพ์เดียว หลายหน้า (1 หน้า = 1 ใบ)
async function printPc(o, copies){
  const cv = await drawTicket(o, cfg.paper, 3);
  const w = cfg.paper === 80 ? 72 : 48, h = Math.ceil(cv.height / cv.width * w) + 6;
  const f = document.createElement('iframe');
  f.style.cssText = 'position:fixed;left:-9999px;top:0;width:400px;height:400px;border:0;';
  const src = cv.toDataURL('image/png');
  f.srcdoc = `<!DOCTYPE html><style>@page{size:${cfg.paper}mm ${h}mm;margin:0}html,body{margin:0;padding:0}`
    + `div{height:${h-1}mm;overflow:hidden;text-align:center;break-after:page}div:last-child{break-after:auto}img{width:${w}mm;display:inline-block;vertical-align:top}</style>`
    + `<div><img src="${src}"></div>`.repeat(copies);
  await new Promise(res => { f.onload = res; document.body.appendChild(f); });
  await Promise.all([...f.contentDocument.images].map(i => i.decode().catch(()=>{})));
  try{
    await new Promise((res, rej) => {
      f.contentWindow.onafterprint = () => res();
      setTimeout(res, 60000);
      try{ f.contentWindow.focus(); f.contentWindow.print(); }catch(e){ rej(e); }
    });
  } finally { setTimeout(() => f.remove(), 1000); }
}
// Android: ส่งภาพแบบ ESC/POS ให้แอป RawBT — ถือว่าสำเร็จเมื่อแอปเปิดขึ้นมาจริง (หน้าเว็บเสียโฟกัส)
async function printRawbt(o, copies){
  const cv = await drawTicket(o, cfg.paper, 1), W = cv.width, H = cv.height, bpr = Math.ceil(W/8);
  const px = cv.getContext('2d').getImageData(0, 0, W, H).data, one = [];
  for(let y0=0; y0<H; y0+=200){
    const h = Math.min(200, H-y0);
    one.push(0x1d,0x76,0x30,0, bpr&255,bpr>>8, h&255,h>>8);
    for(let y=y0; y<y0+h; y++) for(let bx=0; bx<bpr; bx++){
      let b = 0; for(let k=0; k<8; k++){ const x = bx*8+k; if(x<W && px[(y*W+x)*4] < 150) b |= 0x80>>k; }
      one.push(b);
    }
  }
  one.push(0x1b,0x64,4, 0x1d,0x56,0x42,0);
  const all = [0x1b,0x40]; for(let i=0; i<copies; i++) for(const b of one) all.push(b);
  let s = ''; for(let i=0; i<all.length; i+=8192) s += String.fromCharCode.apply(null, all.slice(i, i+8192));
  const opened = new Promise(res => {
    const ok = () => { clearTimeout(tm); res(true); };
    const tm = setTimeout(() => { window.removeEventListener('blur', ok); res(false); }, 3000);
    window.addEventListener('blur', ok, {once:true});
  });
  window.top.location.href = 'intent:base64,' + btoa(s) + '#Intent;scheme=rawbt;package=ru.a402d.rawbtprinter;end;';
  if(!await opened) throw new Error('แอป RawBT ไม่เปิดเอง');
}
// iPhone/iPad: ฝากใบไว้ที่ receipts/ แล้วเปิดแอป Bluetooth Print ด้วยลิงก์ bprint:// (วิธีเดียวกับใบเสร็จในหน้าเช็คบิล)
let store = null;                                                // {save(id,data), remove(id), url(id)} จากหน้าครัว
async function uploadIos(list, copies){
  const lines = [], gap = {type:0, content:' ', bold:0, align:0, format:0};
  for(const o of list){
    const cv = await drawTicket(o, cfg.paper, 1), c = cv.getContext('2d'), im = c.getImageData(0, 0, cv.width, cv.height), px = im.data;
    for(let i=0; i<px.length; i+=4){ px[i] = px[i+1] = px[i+2] = px[i] < 150 ? 0 : 255; }
    c.putImageData(im, 0, 0);
    const path = cv.toDataURL('image/png');
    for(let n=0; n<copies; n++) lines.push({type:1, path, align:0}, gap, gap, gap);
  }
  // เวลาในรหัสใช้ลบใบเก่า (หน้าเช็คบิลลบใบที่เกิน 10 นาที) ใบครัวอาจรอแตะนานกว่านั้น จึงบวกเวลาไว้ 2 ชั่วโมง
  const id = (Date.now() + 72e5).toString(36) + '-' + Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(36).padStart(2,'0')).join('');
  await store.save(id, Object.fromEntries(lines.map((l,i) => [String(i).padStart(3,'0'), l])));
  return {id, href:'bprint://' + store.url(id), ids:list.map(o => o.id)};
}
async function printIos(o, copies){
  const j = await uploadIos([o], copies);
  setTimeout(() => store.remove(j.id), 5*60*1000);
  window.top.location.href = j.href;
}
// เตรียมใบที่ค้างทั้งหมดไว้ล่วงหน้า ปุ่มจึงเปิดแอปได้ทันทีที่แตะ (iOS บล็อกถ้ารอโหลดหลังแตะ)
const BATCH = 5;
let job = null;
async function prepareIos(){
  markDone([]);
  const list = waiting().slice(0, BATCH), sig = list.map(o => o.id).join() + cfg.paper;
  if(job && job.sig === sig) return;
  const old = job; job = null; paintUi();
  if(old && !old.used) store.remove(old.id);
  if(!list.length) return;
  status('กำลังเตรียมใบออเดอร์…');
  job = Object.assign(await uploadIos(list, COPIES), {sig, text:list.map(who).join(', ')});
  status('');
}
// แตะแล้วแอปเปิดจริง (หน้าเว็บถูกซ่อน) จึงถือว่าพิมพ์แล้ว ถ้าแอปไม่เปิด ปุ่มยังอยู่ให้แตะใหม่
function tapIos(){
  const j = job; if(!j) return;
  const hid = () => {
    if(document.visibilityState !== 'hidden') return;
    stop(); j.used = true; markDone(j.ids);
    setTimeout(() => store.remove(j.id), 5*60*1000);
    status('ส่งพิมพ์ ' + j.text + ' แล้ว อย่างละ ' + COPIES + ' ใบ'); drain();
  };
  const stop = () => { document.removeEventListener('visibilitychange', hid); clearTimeout(tm); };
  const tm = setTimeout(() => { stop(); if(!j.used) status('ถ้าแอปไม่เปิด ตรวจว่าติดตั้ง Bluetooth Print แล้ว', true); }, 20000);
  document.addEventListener('visibilitychange', hid);
}
const printBle = async (o, copies) => blePrint(await drawTicket(o, cfg.paper, 1), copies);
const send = (o, copies) => cfg.mode === 'ble' ? printBle(o, copies) : cfg.mode === 'ios' ? printIos(o, copies) : cfg.mode === 'rawbt' ? printRawbt(o, copies) : printPc(o, copies);

const bleHint = () => !bleSupported() ? NEED_BROWSER : bleRemembers() ? 'กำลังลองต่อเครื่องเดิม ถ้าไม่ติดให้แตะปุ่มส้ม' : 'เบราว์เซอร์นี้จำเครื่องพิมพ์หลังรีเฟรชไม่ได้ แตะปุ่มส้ม 1 ครั้ง';

// ---------- คิวพิมพ์ ----------
async function drain(){
  if(!cfg.on || !orders) return paintUi();
  if(busy){ again = true; return; }
  busy = true;
  const work = async () => {
    if(cfg.mode === 'ios') return prepareIos();
    if(cfg.mode === 'ble' && !bleReady()) return status('⚠️ ' + bleHint(), true);
    markDone([]);                                                // อ่านรายการที่แท็บอื่นพิมพ์ไปแล้ว
    let o;
    while(cfg.on && (o = waiting()[0])){
      status('กำลังพิมพ์ ' + who(o) + '…');
      await send(o, COPIES);
      markDone([o.id]);
      status('ส่งพิมพ์ ' + who(o) + ' แล้ว ' + COPIES + ' ใบ · ' + new Date().toLocaleTimeString('th-TH', {hour:'2-digit', minute:'2-digit'}));
    }
  };
  try{
    if(navigator.locks) await navigator.locks.request(K, work); else await work();   // เปิดหลายแท็บก็พิมพ์แท็บเดียว
  }catch(e){ status('⚠️ พิมพ์ไม่สำเร็จ: ' + e.message, true); }
  busy = false; paintUi();
  if(again){ again = false; drain(); }
}
const who = o => o.type === 'takeaway' ? 'กลับบ้าน ' + (o.customerName || '-') : 'โต๊ะ ' + o.table;

export function onOrders(list){
  orders = list;
  if(baseline){ baseline = false; markDone(list.map(o => o.id)); }
  drain();
}
export async function reprint(o){
  try{ await send(o, 1); status('พิมพ์ซ้ำ ' + who(o) + ' แล้ว 1 ใบ'); }
  catch(e){ status('⚠️ พิมพ์ไม่สำเร็จ: ' + e.message, true); }
}

// ---------- แถบตั้งค่าในหน้าครัว ----------
function status(msg, bad){ if(ui){ ui.st.textContent = msg; ui.st.style.color = bad ? '#b45309' : '#166534'; } }
function paintUi(){
  if(!ui) return;
  const label = cfg.mode === 'ios' ? 'แตะเพื่อพิมพ์เมื่อมีออเดอร์' : 'พิมพ์อัตโนมัติ';
  ui.on.textContent = cfg.on ? `🖨️ ${label}: เปิด (${COPIES} ใบ)` : `🖨️ ${label}: ปิด`;
  ui.on.setAttribute('aria-pressed', cfg.on);
  ui.on.style.background = cfg.on ? '#16a34a' : '#fff'; ui.on.style.color = cfg.on ? '#fff' : '#111';
  ui.mode.value = cfg.mode; ui.paper.value = String(cfg.paper);
  const ble = cfg.mode === 'ble';
  ui.con.style.display = ui.speed.style.display = ble ? '' : 'none';
  ui.con.textContent = bleReady() ? '✓ ต่อกับ ' + bleName() : '🔗 เชื่อมต่อเครื่องพิมพ์';
  ui.con.style.borderColor = ui.con.style.color = bleReady() ? '#166534' : '#ea580c';
  ui.big.style.display = ble && cfg.on && bleSupported() && !bleReady() ? 'block' : 'none';
  const ios = cfg.on && cfg.mode === 'ios' && job;
  ui.tap.style.display = ios ? 'block' : 'none';
  if(ios){ ui.tap.href = job.href; ui.tap.textContent = `🖨️ แตะเพื่อพิมพ์ ${job.text} (${COPIES} ใบ)`; }
  const n = cfg.on && !busy && cfg.mode !== 'ios' ? waiting().length : 0;
  ui.retry.style.display = n ? '' : 'none'; ui.retry.textContent = `พิมพ์ที่ค้าง ${n} ออเดอร์`;
}
export function mountPrintBar(receiptStore){
  store = receiptStore;
  const bar = document.createElement('div'); bar.className = 'kp-bar';
  bar.innerHTML = `<style>.kp-bar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:10px 16px 0;font:500 .76rem 'Noto Sans Thai',sans-serif;}
    .kp-bar button,.kp-bar select{border:1.5px solid #111;background:#fff;color:#111;border-radius:99px;padding:6px 14px;font:600 .76rem 'Noto Sans Thai',sans-serif;cursor:pointer;}
    .kp-tap{position:fixed;left:12px;right:12px;bottom:56px;z-index:9400;background:#ea580c;color:#fff;text-align:center;text-decoration:none;border-radius:16px;padding:20px 16px;font:700 1.15rem 'Noto Sans Thai',sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.35);}
    .kp-big{width:calc(100% - 24px);border:0;cursor:pointer;}
    @media print{.kp-tap{display:none!important;}}
    .kp-bar .kp-retry{background:#ea580c;border-color:#ea580c;color:#fff;}</style>
    <button type="button" class="kp-on"></button>
    <select class="kp-mode" aria-label="วิธีพิมพ์"><option value="ble">📶 บลูทูธตรง (Bluefy/Chrome)</option><option value="ios">📱 แอป Bluetooth Print</option><option value="pc">💻 คอมพิวเตอร์</option><option value="rawbt">🤖 Android (RawBT)</option></select>
    <select class="kp-paper" aria-label="ขนาดกระดาษ"><option value="58">กระดาษ 58 มม.</option><option value="80">กระดาษ 80 มม.</option></select>
    <select class="kp-speed" aria-label="ความเร็วส่งข้อมูล"><option value="normal">ความเร็วปกติ</option><option value="slow">ช้า (ถ้าพิมพ์เพี้ยน)</option></select>
    <button type="button" class="kp-con"></button>
    <button type="button" class="kp-test">พิมพ์ทดสอบ</button>
    <button type="button" class="kp-retry" style="display:none"></button><span class="kp-st" role="status"></span>`;
  const q = s => bar.querySelector(s);
  ui = {on:q('.kp-on'), mode:q('.kp-mode'), paper:q('.kp-paper'), retry:q('.kp-retry'), tap:document.createElement('a'), big:document.createElement('button'), con:q('.kp-con'), speed:q('.kp-speed'), st:q('.kp-st')};
  ui.tap.className = 'kp-tap'; ui.tap.target = '_top'; ui.tap.onclick = tapIos; document.body.appendChild(ui.tap);
  ui.big.type = 'button'; ui.big.className = 'kp-tap kp-big'; ui.big.textContent = '🔗 แตะเพื่อต่อเครื่องพิมพ์'; document.body.appendChild(ui.big);
  const save = () => { write(K, cfg); paintUi(); };
  ui.on.onclick = () => {
    cfg.on = !cfg.on;
    if(cfg.on){                                                  // เริ่มพิมพ์จากออเดอร์ถัดไป ไม่ย้อนพิมพ์ของที่มีอยู่แล้ว
      if(orders) markDone(orders.map(o => o.id)); else baseline = true;
      status(cfg.mode === 'ble' && !bleReady() ? 'แตะ “เชื่อมต่อเครื่องพิมพ์” ก่อน' : 'พร้อมพิมพ์ออเดอร์ใหม่', cfg.mode === 'ble' && !bleReady());
    } else status('');
    save();
  };
  ui.mode.onchange = () => { cfg.mode = ui.mode.value; save(); drain(); };
  ui.paper.onchange = () => { cfg.paper = Number(ui.paper.value); save(); drain(); };
  // ต่อเครื่องพิมพ์ (ต้องเริ่มจากการแตะ) — ต่อติดแล้วพิมพ์ใบที่ค้างให้เลย
  const connect = async () => {
    status('กำลังเชื่อมต่อ…');
    try{ await bleConnect(); status('เชื่อมต่อแล้ว'); }catch(e){ status('⚠️ ' + e.message, true); }
    paintUi();
  };
  ui.con.onclick = ui.big.onclick = connect;
  ui.speed.value = getSpeed(); ui.speed.onchange = () => setSpeed(ui.speed.value);
  let wasReady = bleReady();
  onBleChange(() => {
    const r = bleReady(); paintUi();
    if(cfg.mode === 'ble' && r !== wasReady){ if(r) drain(); else status('⚠️ เครื่องพิมพ์หลุด กำลังต่อใหม่…', true); }
    wasReady = r;
  });
  ui.retry.onclick = () => cfg.mode === 'ble' && !bleReady() ? connect() : drain();
  q('.kp-test').onclick = () => reprint({table:'0', createdAt:Date.now(), items:[{name:'ทดสอบเครื่องพิมพ์ (ไข่ดาว +10) [ไม่เผ็ด] x2'}]});
  document.querySelector('.stats').before(bar);
  if(cfg.on) status(cfg.mode === 'ble' && !bleReady() ? bleHint() : 'พร้อมพิมพ์ออเดอร์ใหม่', cfg.mode === 'ble' && !bleReady());
  paintUi();
}
