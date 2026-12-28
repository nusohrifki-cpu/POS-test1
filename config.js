/* ============================================================
   config.js — ไฟล์ตั้งค่าร้าน (แก้ไฟล์นี้ไฟล์เดียวสำหรับร้านใหม่)
   ทุกหน้าในระบบอ่านค่าจากไฟล์นี้ ไม่ต้องไปแก้ไฟล์อื่น
   ============================================================ */
window.SHOP = {
  // ชื่อร้าน — แสดงบนหัวเว็บ ชื่อแท็บ และใบเสร็จ
  name: 'Sedap Rastoran',

  // รหัสสั้น ๆ ภาษาอังกฤษพิมพ์เล็ก/ตัวเลขเท่านั้น (เช่น mycafe)
  // ใช้แยกค่าที่จำในเครื่อง ถ้ามีหลายร้านอยู่ใต้ github.io ของบัญชีเดียวกัน ต้องตั้งไม่ซ้ำกัน
  key: '000000',

  // อีเมลบัญชีพนักงานใน Firebase Authentication (ต้องตรงกับที่สร้างไว้ และตรงกับกฎใน firebase-rules.json)
  // ค่าเริ่มต้นใช้ได้เลยถ้าไม่ได้เปลี่ยนกฎ
  staffEmail: 'staff@shop.app',

  // ข้อความท้ายใบเสร็จ: บรรทัดแรกตัวหนา ตามด้วยบรรทัดอื่น ๆ (เพิ่ม/ลบบรรทัดได้)
  receiptThanks: 'ขอบคุณที่ใช้บริการ',
  receiptLines: ['แวะมาใหม่นะคะ'],
  // ข้อความท้ายใบเสร็จภาษาอังกฤษ / มลายู
  receiptIntl: {
    en: { thanks: 'Thank you', lines: ['Please come again'] },
    ms: { thanks: 'Terima kasih', lines: ['Sila datang lagi'] }
  },

  // จำนวนใบที่พิมพ์อัตโนมัติเมื่อมีออเดอร์เข้าครัว (เปิดใช้ที่หน้าครัว)
  kitchenCopies: 2,

  // สีของระบบ (ค่าเริ่มต้นคือธีมครีม + ดำ) — เปลี่ยนเป็นรหัสสี #RRGGBB ได้
  theme: {
    bg: '#f6f4ee',          // พื้นหลังหน้าเว็บ
    text: '#111111',        // สีตัวอักษร
    brand: '#111111',       // สีหลัก (ปุ่ม หัวเว็บ)
    brandLight: '#eeebe2',  // สีหลักแบบอ่อน
    border: '#e5e1d6',      // สีเส้นขอบ
    muted: '#8c887d'        // สีตัวอักษรรอง
  },

  // ค่าเชื่อมต่อ Firebase — คัดลอกจาก Firebase Console > Project settings > Your apps > Web app
  // (ดูขั้นตอนใน README-TH.md ข้อ 2)
  firebase: {
    apiKey: "AIzaSyDSCtS8dbfKX2EB_1N0RuilzXOm3nS18fM",
  authDomain: "pos-test-11.firebaseapp.com",
  databaseURL: "https://pos-test-11-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "pos-test-11",
  storageBucket: "pos-test-11.firebasestorage.app",
  messagingSenderId: "971156329398",
  appId: "1:971156329398:web:9976461f52cf4741f5a717",
  measurementId: "G-FSGH9YFV3M"
  }
};

/* ---- ส่วนล่างนี้ไม่ต้องแก้ ---- */
(function(){
  var S = window.SHOP, TOKEN = 'ชื่อร้านของคุณ';
  // สี
  var map = {bg:'--bg', text:'--text', brand:'--brand', brandLight:'--brand-light', border:'--border', muted:'--muted'};
  Object.keys(map).forEach(function(k){ if(S.theme && S.theme[k]) document.documentElement.style.setProperty(map[k], S.theme[k]); });
  // ชื่อร้านในชื่อแท็บและรูปโลโก้ (alt)
  function apply(){
    if(document.title.indexOf(TOKEN) > -1) document.title = document.title.split(TOKEN).join(S.name);
    var imgs = document.querySelectorAll('img[alt]');
    for(var i=0;i<imgs.length;i++){ if(imgs[i].alt === TOKEN) imgs[i].alt = S.name; }
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply); else apply();
})();
