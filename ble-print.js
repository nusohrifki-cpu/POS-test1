// ble-print.js — พิมพ์ตรงเข้าเครื่องพิมพ์ความร้อนผ่าน Bluetooth LE (Web Bluetooth) ไม่ต้องใช้แอปพิมพ์
//
// iPhone/iPad: Safari ไม่รองรับ ต้องเปิดเว็บด้วยเบราว์เซอร์ Bluefy · Android/คอมพิวเตอร์: ใช้ Chrome ได้
// ส่งเป็นภาพขาวดำ (ESC/POS raster GS v 0) จึงไม่ขึ้นกับฟอนต์ไทยในเครื่องพิมพ์

const SPEED_KEY = window.SHOP.key + '.blespeed';
const u16 = n => `0000${n.toString(16).padStart(4,'0')}-0000-1000-8000-00805f9b34fb`;
// บริการ/ช่องส่งข้อมูลที่เครื่องพิมพ์ BLE ทั่วไปใช้ (เรียงตามลำดับที่ลอง)
const KNOWN = [
  [u16(0x18f0), u16(0x2af1)],
  [u16(0xff00), u16(0xff02)],
  [u16(0xffe0), u16(0xffe1)],
  [u16(0xfff0), u16(0xfff2)],
  [u16(0xae30), u16(0xae01)],
  ['49535343-fe7d-4ae5-8fa9-9fafd205e455', '49535343-8841-43f4-a8d4-ecbe34729bb3'],
  ['e7810a71-73ae-499d-8c15-faa9aef0c3f2', 'bef8d6c9-9c21-4c9e-b632-bd58c1009f9f']
];
const SERVICES = [...KNOWN.map(k => k[0]), u16(0x18f1), u16(0xfee7), u16(0xff80)];

let device = null, channel = null, wanted = false, connecting = null, chain = Promise.resolve();
const listeners = new Set();
const emit = () => listeners.forEach(f => { try{ f(); }catch(e){} });
export const onBleChange = f => { listeners.add(f); };
export const bleSupported = () => !!(navigator.bluetooth && navigator.bluetooth.requestDevice);
export const bleReady = () => !!(channel && device && device.gatt && device.gatt.connected);
export const bleName = () => (device && device.name) || 'เครื่องพิมพ์';
export const getSpeed = () => { try{ return localStorage.getItem(SPEED_KEY) === 'slow' ? 'slow' : 'normal'; }catch(e){ return 'normal'; } };
export const setSpeed = v => { try{ localStorage.setItem(SPEED_KEY, v); }catch(e){} };
export const NEED_BROWSER = 'เบราว์เซอร์นี้ต่อบลูทูธไม่ได้ — บน iPhone/iPad ให้เปิดหน้านี้ด้วยแอป Bluefy';

const sleep = ms => new Promise(r => setTimeout(r, ms));
const within = (p, ms, msg) => { let tm; return Promise.race([p, new Promise((_, rej) => { tm = setTimeout(() => rej(new Error(msg)), ms); })]).finally(() => clearTimeout(tm)); };

async function findChannel(server){
  let services = [];
  try{ services = await server.getPrimaryServices(); }catch(e){}
  if(!services.length) for(const id of SERVICES){ try{ services.push(await server.getPrimaryService(id)); }catch(e){} }
  const found = [];
  for(const s of services){
    let list = []; try{ list = await s.getCharacteristics(); }catch(e){}
    for(const c of list) if(c.properties.write || c.properties.writeWithoutResponse) found.push({s:String(s.uuid).toLowerCase(), c});
  }
  for(const [s, c] of KNOWN){ const hit = found.find(f => f.s === s && String(f.c.uuid).toLowerCase() === c); if(hit) return hit.c; }
  if(found.length) return found[0].c;
  throw new Error('อุปกรณ์นี้ไม่ใช่เครื่องพิมพ์ที่รองรับ');
}
function open(){                                                  // ต่อ (หรือต่อใหม่) กับอุปกรณ์ที่เลือกไว้แล้ว ไม่ต้องแตะ
  if(bleReady()) return Promise.resolve();
  if(!device) return Promise.reject(new Error('ยังไม่ได้เชื่อมต่อเครื่องพิมพ์'));
  if(!connecting) connecting = within((async () => { channel = null; channel = await findChannel(await device.gatt.connect()); })(), 15000, 'เชื่อมต่อเครื่องพิมพ์ไม่ได้ ตรวจว่าเปิดเครื่องอยู่และไม่ได้ต่อกับมือถือเครื่องอื่น')
    .finally(() => { connecting = null; emit(); });
  return connecting;
}
async function onLost(){
  channel = null; emit();
  for(const wait of [1000, 3000, 6000, 10000, 20000, 30000, 60000, 60000]){
    await sleep(wait);
    if(!wanted || bleReady()) return;
    try{ await open(); return; }catch(e){}
  }
}
// ต้องเรียกจากการแตะโดยตรง (เบราว์เซอร์จะแสดงรายชื่ออุปกรณ์ให้เลือก)
export async function bleConnect(){
  if(!bleSupported()) throw new Error(NEED_BROWSER);
  if(device && !bleReady()){ try{ await within(open(), 6000, 'x'); return; }catch(e){} }
  let d;
  try{ d = await navigator.bluetooth.requestDevice({acceptAllDevices:true, optionalServices:SERVICES}); }
  catch(e){
    if(e && e.name === 'TypeError') d = await navigator.bluetooth.requestDevice({filters:SERVICES.map(s => ({services:[s]})), optionalServices:SERVICES});
    else if(e && e.name === 'NotFoundError') throw new Error('ยังไม่ได้เลือกเครื่องพิมพ์');
    else throw e;
  }
  if(device && device !== d){ wanted = false; try{ device.gatt.disconnect(); }catch(e){} }
  if(device !== d) d.addEventListener('gattserverdisconnected', () => { if(device === d) onLost(); });
  device = d; wanted = true; channel = null;
  await open();
}

// canvas -> ESC/POS: แบ่งเป็นแถบ และตัดที่ว่างด้านขวาของแต่ละแถบออก เพื่อให้ข้อมูลน้อย พิมพ์เร็วขึ้น
export function rasterBytes(cv){
  const W = cv.width, H = cv.height, bpr = Math.ceil(W/8), px = cv.getContext('2d').getImageData(0, 0, W, H).data, out = [0x1b,0x40];
  const BAND = 24;
  for(let y0=0; y0<H; y0+=BAND){
    const h = Math.min(BAND, H-y0), rows = []; let used = 1;
    for(let y=y0; y<y0+h; y++){
      const row = new Uint8Array(bpr);
      for(let x=0; x<W; x++) if(px[(y*W+x)*4] < 150) row[x>>3] |= 0x80 >> (x&7);
      for(let b=bpr-1; b>=used; b--) if(row[b]){ used = b+1; break; }
      rows.push(row);
    }
    out.push(0x1d,0x76,0x30,0, used&255,used>>8, h&255,h>>8);
    for(const r of rows) for(let b=0; b<used; b++) out.push(r[b]);
  }
  out.push(0x1b,0x64,4, 0x1d,0x56,0x42,0);
  return Uint8Array.from(out);
}
async function writeAll(bytes){
  await open();
  const c = channel, slow = getSpeed() === 'slow', p = c.properties;
  const ack = p.write && (slow || !p.writeWithoutResponse);         // ช้า = รอเครื่องพิมพ์ตอบรับทุกก้อน (ถ้ารองรับ)
  const size = slow ? 20 : 100, gap = ack ? 0 : slow ? 12 : 18;
  const put = b => ack ? (c.writeValueWithResponse ? c.writeValueWithResponse(b) : c.writeValue(b))
                       : (c.writeValueWithoutResponse ? c.writeValueWithoutResponse(b) : c.writeValue(b));
  for(let i=0; i<bytes.length; i+=size){
    if(!bleReady()) throw new Error('เครื่องพิมพ์หลุดระหว่างพิมพ์');
    await within(put(bytes.slice(i, i+size)), 8000, 'เครื่องพิมพ์ไม่ตอบสนอง');
    if(gap) await sleep(gap);
  }
}
// พิมพ์ทีละงานตามคิว
export function blePrint(canvas, copies){
  const run = async () => { const b = rasterBytes(canvas); for(let i=0; i<(copies||1); i++) await writeAll(b); };
  const job = chain.then(run, run);
  chain = job.catch(() => {});
  return job;
}
