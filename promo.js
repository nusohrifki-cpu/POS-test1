// promo.js — ตรรกะโปรโมชั่น ใช้ร่วมกันทั้งหน้าลูกค้า (index.html) และหน้า Admin
// ไม่ต้องล็อกอิน ไม่เรียก Firebase เอง — รับข้อมูลโปรเข้ามาแล้วคำนวณอย่างเดียว
//
// โปรโมชั่น 1 รายการ (เก็บที่ promotions/<id>):
//   name        ชื่อที่ลูกค้าเห็น
//   type        'percent' (ลดเป็น %) | 'amount' (ลดเป็นบาท)
//   value       ลดเท่าไร (percent: 1–100, amount: บาท)
//   minSpend    ยอดสั่งขั้นต่ำ (บาท) — ไม่ใส่/0 = ไม่มีขั้นต่ำ
//   startDate / endDate   'YYYY-MM-DD' รวมวันที่ระบุ — ไม่ใส่ = ไม่จำกัดฝั่งนั้น
//   startTime / endTime   'HH:MM' ช่วงเวลาในวัน (เริ่มรวม, สิ้นสุดไม่รวม; ข้ามเที่ยงคืนได้) — ต้องใส่ทั้งคู่หรือไม่ใส่เลย
//   days        วันในสัปดาห์ที่ใช้ได้ (0=อาทิตย์ … 6=เสาร์) — ไม่ใส่/ว่าง = ทุกวัน
//   active      false = ปิดใช้งานชั่วคราว
// วันที่/เวลา/วันในสัปดาห์ ตัดสินด้วยเวลาไทย (Asia/Bangkok) เสมอ ไม่ว่าเครื่องลูกค้าตั้งเขตเวลาไว้อย่างไร

export const TZ = 'Asia/Bangkok';
export const DOW_TH = ['อา','จ','อ','พ','พฤ','ศ','ส'];
const MONTH_TH = ['ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.'];

const fmt = new Intl.DateTimeFormat('en-GB', {
  timeZone: TZ, year:'numeric', month:'2-digit', day:'2-digit', hour:'2-digit', minute:'2-digit', hourCycle:'h23'
});

// เวลาตามร้าน (ไทย) ณ เวลา ts (มิลลิวินาที)
export function shopTime(ts){
  const p = Object.fromEntries(fmt.formatToParts(new Date(ts)).map(x=>[x.type, x.value]));
  const date = `${p.year}-${p.month}-${p.day}`;
  const dow = new Date(Date.UTC(+p.year, +p.month-1, +p.day)).getUTCDay();   // คำนวณจากวันที่ ไม่พึ่งชื่อวันของเบราว์เซอร์
  return { date, time: `${p.hour}:${p.minute}`, dow };
}

// days อาจมาในรูปแบบใดก็ได้ใน 3 แบบ:
//   {"1":true,"5":true}   แบบที่เก็บใน Firebase (วัน -> true)
//   [null,true,null,...]  Firebase คืนเป็น array ตามตำแหน่ง (ตำแหน่ง = วัน)
//   [1,5]                 array ของเลขวันโดยตรง (ใช้ในโค้ด)
export function normalizeDays(val){
  if(val == null) return [];
  let keys;
  if(Array.isArray(val)){
    const flags = val.every(v => v == null || typeof v === 'boolean');
    keys = flags ? Array.from(val, (v,i)=> v ? i : null) : val.filter(v => typeof v === 'number');
  } else keys = Object.keys(val).filter(k => val[k]);
  return [...new Set(keys.filter(k=>k!=null && /^[0-6]$/.test(String(k))).map(Number))].sort((a,b)=>a-b);
}

// สถานะของโปร ณ เวลา ts:
//   'running'   ใช้ได้ตอนนี้
//   'off'       ปิดใช้งานอยู่
//   'scheduled' ยังไม่ถึงวันเริ่ม
//   'expired'   เลยวันสิ้นสุดแล้ว
//   'outside'   อยู่ในช่วงวันที่ แต่ตอนนี้ไม่ตรงวัน/เวลาที่กำหนด (เช่น Happy hour ยังไม่ถึงเวลา)
export function promoState(p, ts){
  if(!p || p.active === false) return 'off';
  const t = shopTime(ts);
  if(p.startDate && t.date < p.startDate) return 'scheduled';
  if(p.endDate && t.date > p.endDate) return 'expired';
  const days = normalizeDays(p.days);
  if(days.length && !days.includes(t.dow)) return 'outside';
  if(p.startTime && p.endTime){
    const s = p.startTime, e = p.endTime;
    const inside = s <= e ? (t.time >= s && t.time < e) : (t.time >= s || t.time < e);
    if(!inside) return 'outside';
  }
  return 'running';
}

// ส่วนลด (บาท จำนวนเต็ม) ของโปรนี้ สำหรับยอด subtotal — ไม่เกินยอดที่สั่ง
export function calcDiscount(p, subtotal){
  const S = Math.max(0, Number(subtotal) || 0), v = Number(p && p.value) || 0;
  if(S <= 0 || v <= 0) return 0;
  const d = p.type === 'percent' ? Math.round(S * Math.min(v,100) / 100) : Math.min(v, S);
  return Math.max(0, Math.min(Math.round(d), S));
}

// โปรที่ให้ส่วนลดมากที่สุดสำหรับยอดนี้ (ใช้ได้โปรเดียว ไม่ซ้อนกัน) → {promo, discount} หรือ null
// promos = [{id, ...ข้อมูลโปร}]
export const isManual = p => !!p && p.mode === 'manual';   // โปรที่พนักงานกดใช้เอง (เช่น เช็คอิน) — ไม่ใช่โปรอัตโนมัติ

export function bestPromo(promos, subtotal, ts){
  let best = null;
  for(const p of promos || []){
    if(isManual(p)) continue;
    if(promoState(p, ts) !== 'running') continue;
    if((Number(p.minSpend) || 0) > subtotal) continue;
    const d = calcDiscount(p, subtotal);
    if(d > 0 && (!best || d > best.discount)) best = {promo: p, discount: d};
  }
  return best;
}

// โปรที่ "ใกล้ได้" — ใช้ได้ตอนนี้แต่ยังไม่ถึงขั้นต่ำ (เพื่อชวนสั่งเพิ่ม) → {promo, gap, discountAtMin} หรือ null
export function nearestHint(promos, subtotal, ts){
  if(!(subtotal > 0)) return null;
  let hint = null;
  for(const p of promos || []){
    if(isManual(p)) continue;
    const min = Number(p.minSpend) || 0;
    if(promoState(p, ts) !== 'running' || min <= subtotal) continue;
    const gap = min - subtotal;
    if(!hint || gap < hint.gap) hint = {promo: p, gap, discountAtMin: calcDiscount(p, min)};
  }
  return hint;
}

// ส่วนลดใหม่ของออเดอร์ที่มีโปรอยู่แล้ว เมื่อยอดรวมเปลี่ยน (เช่น แอดมินลบบางรายการออก)
// ใช้ชนิด/ค่าที่บันทึกไว้ในออเดอร์ ไม่ดูเงื่อนไขเวลา/ขั้นต่ำซ้ำ
export function recalcOrderDiscount(order, newSubtotal){
  return calcDiscount({type: order && order.promoType, value: order && order.promoValue}, newSubtotal);
}

// ---------- ข้อความอธิบายโปร (ภาษาไทย) ----------
export function fmtDateTh(ymd){
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(ymd || '');
  return m ? `${+m[3]} ${MONTH_TH[+m[2]-1]} ${+m[1] + 543}` : '';
}
export function headline(p, lang){
  const v = Number(p && p.value) || 0;
  if(lang === 'en' || lang === 'ms'){
    const x = p && p.type === 'percent' ? `${v}%` : `฿${v}`;
    return lang === 'en' ? `${x} off` : `Diskaun ${x}`;
  }
  return p && p.type === 'percent' ? `ลด ${v}%` : `ลด ฿${v}`;
}
export function conditions(p, lang){
  if(lang === 'en' || lang === 'ms') return conditionsIntl(p, lang);
  const parts = [];
  const min = Number(p.minSpend) || 0;
  parts.push(min > 0 ? `เมื่อสั่งครบ ฿${min}` : 'ทั้งบิล');
  if(p.startDate && p.endDate) parts.push(p.startDate === p.endDate ? `วันที่ ${fmtDateTh(p.startDate)}` : `${fmtDateTh(p.startDate)} – ${fmtDateTh(p.endDate)}`);
  else if(p.endDate) parts.push(`ถึง ${fmtDateTh(p.endDate)}`);
  else if(p.startDate) parts.push(`ตั้งแต่ ${fmtDateTh(p.startDate)}`);
  const days = normalizeDays(p.days);
  if(days.length && days.length < 7) parts.push('วัน ' + days.map(d=>DOW_TH[d]).join(' '));
  if(p.startTime && p.endTime) parts.push(`${p.startTime}–${p.endTime} น.`);
  return parts.join(' · ');
}
// เงื่อนไขภาษาอังกฤษ / มลายู
const DOW_INTL = {en:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'], ms:['Ahd','Isn','Sel','Rab','Kha','Jum','Sab']};
function conditionsIntl(p, lang){
  const en = lang === 'en', parts = [], min = Number(p.minSpend) || 0;
  const d = ymd => new Date(ymd+'T00:00:00Z').toLocaleDateString(en?'en-GB':'ms-MY', {timeZone:'UTC', day:'numeric', month:'short', year:'numeric'});
  parts.push(min > 0 ? (en ? `Spend ฿${min} or more` : `Belanja ฿${min} ke atas`) : (en ? 'Whole bill' : 'Seluruh bil'));
  if(p.startDate && p.endDate) parts.push(p.startDate === p.endDate ? d(p.startDate) : `${d(p.startDate)} – ${d(p.endDate)}`);
  else if(p.endDate) parts.push((en ? 'Until ' : 'Hingga ') + d(p.endDate));
  else if(p.startDate) parts.push((en ? 'From ' : 'Mulai ') + d(p.startDate));
  const days = normalizeDays(p.days);
  if(days.length && days.length < 7) parts.push(days.map(x=>DOW_INTL[lang][x]).join(' '));
  if(p.startTime && p.endTime) parts.push(`${p.startTime}–${p.endTime}`);
  return parts.join(' · ');
}
// ชื่อโปรตามภาษา — ชื่อที่ตั้งเป็นภาษาไทยจะใช้ชื่อกลาง ๆ แทนในภาษาอื่น (ส่วนลดเท่าไรดูจาก headline)
export function promoTitle(p, lang){
  const name = (p && p.name) || '';
  if((lang !== 'en' && lang !== 'ms') || (name && !/[\u0E00-\u0E7F]/.test(name))) return name;
  if(/เช็คอิน/.test(name)) return lang === 'en' ? 'Check-in offer' : 'Tawaran daftar masuk';
  return lang === 'en' ? 'Special offer' : 'Tawaran istimewa';
}
// ชื่อ + ส่วนลด ในบรรทัดเดียว (ตะกร้า ประวัติ ใบเสร็จ)
export function promoLabel(p, lang){
  const title = promoTitle(p, lang);
  return title === ((p && p.name) || '') || !(Number(p && p.value) > 0) ? title : `${title} (${headline(p, lang)})`;
}
export const describePromo = (p, lang) => ({ title: promoTitle(p, lang), headline: headline(p, lang), details: conditions(p, lang) });

// แบ่งส่วนลดของโปรที่พนักงานกดใช้ ลงทีละออเดอร์ (ข้ามออเดอร์ที่มีส่วนลดอยู่แล้ว)
// orders: [{id,total,discount?}] → {items:[{id,subtotal,discount}], skipped, base, discount} หรือ {error}
export function allocateManual(p, orders){
  const free = (orders || []).filter(o => !(Number(o.discount) > 0));
  const skipped = (orders || []).length - free.length;
  const base = free.reduce((t,o)=>t + (Number(o.total)||0), 0);
  const min = Number(p.minSpend) || 0;
  if(!free.length) return {error:'ทุกออเดอร์มีส่วนลดอยู่แล้ว', skipped};
  if(base < min) return {error:`ยอดยังไม่ถึงขั้นต่ำ ฿${min}`, skipped};
  // คิดส่วนลดจากยอดรวมทั้งบิลครั้งเดียว แล้วกระจายลงแต่ละออเดอร์ตามสัดส่วน (ผลรวมต้องเท่ากับส่วนลดรวมพอดี ไม่เพี้ยนจากการปัดเศษทีละออเดอร์)
  const D = Math.min(calcDiscount(p, base), base);
  const subs = free.map(o => Number(o.total) || 0);
  const exact = subs.map(s => base > 0 ? s * D / base : 0);
  const part = exact.map(Math.floor);
  let rest = D - part.reduce((t,x)=>t+x, 0);
  exact.map((x,i)=>[x-Math.floor(x), i]).sort((a,b)=>b[0]-a[0] || a[1]-b[1]).forEach(([,i])=>{
    if(rest > 0 && part[i] < subs[i]){ part[i]++; rest--; }
  });
  const items = [];
  free.forEach((o,i)=>{ if(part[i] > 0) items.push({id:o.id, subtotal:subs[i], discount:part[i]}); });
  const discount = items.reduce((t,i)=>t+i.discount, 0);
  if(!(discount > 0)) return {error:'ไม่มีส่วนลด', skipped};
  return {items, skipped, base, discount};
}
