// i18n.js — ข้อความ 3 ภาษา (ไทย / อังกฤษ / มลายู) สำหรับหน้าลูกค้าและใบเสร็จ
//
// หลักการ: ออเดอร์ที่ส่งเข้าครัวเก็บเป็น "ภาษาไทย" เสมอ (ชื่อเมนู/ตัวเลือกตามที่ตั้งในแอดมิน)
// การแปลเกิดเฉพาะตอนแสดงผลบนหน้าลูกค้าและใบเสร็จเท่านั้น
//
// ลำดับการหาคำแปลของเมนู: ค่าที่กรอกในแอดมิน (name_en / name_ms) > คำแปลสำเร็จรูป GLOSSARY ด้านล่าง > ภาษาไทย

export const LANGS = [
  {code:'th', short:'ไทย', name:'ไทย',    locale:'th-TH'},
  {code:'en', short:'EN',  name:'English', locale:'en-GB'},
  {code:'ms', short:'BM',  name:'Melayu',  locale:'ms-MY'}
];
export const isLang = v => LANGS.some(l => l.code === v);
export const localeOf = lang => (LANGS.find(l => l.code === lang) || LANGS[0]).locale;

const TEXT = {
  th: {
    all:'ทั้งหมด', myOrders:'ออเดอร์ของฉัน', scanQr:'⚠ สแกน QR ที่โต๊ะ', table:'โต๊ะ', takeaway:'กลับบ้าน', loading:'⏳ กำลังโหลด...',
    howTitle:'วิธีใช้งาน', howH:'สั่งอาหาร 4 ขั้นตอน',
    how1:'<b>เลือกเมนู แล้วกดปุ่ม +</b><span>เมนูที่มีตัวเลือก จะให้เลือกก่อนเพิ่มลงตะกร้า และใส่หมายเหตุได้</span>',
    how2:'<b>กด “ดูออเดอร์และสั่งอาหาร” ตรวจรายการและยอด</b><span>ถ้ามีโปรลดอัตโนมัติ จะเห็นส่วนลดตรงนี้</span>',
    how3:'<b>กด “สั่งอาหาร”</b><span>ส่งแล้วแก้ไขเองไม่ได้ ถ้าจะเปลี่ยน แจ้งพนักงาน</span>',
    how4:'<b>ดูสถานะที่ “ออเดอร์ของฉัน”</b><span>รอดำเนินการ → กำลังทำ → เสร็จแล้ว</span>',
    callH:'ปุ่ม “เรียกพนักงานเก็บเงิน”',
    call1:'<b style="font-weight:600">อยู่ที่ไหน:</b> เปิด “ออเดอร์ของฉัน” แล้วดูใต้รายการออเดอร์',
    call2:'<b style="font-weight:600">กดเมื่อไหร่:</b> เมื่อทานเสร็จและพร้อมจ่ายเงิน',
    call3:'<b style="font-weight:600">แล้วจะเกิดอะไร:</b> พนักงานได้ยินเสียงเตือนและเห็นเลขโต๊ะ แล้วมาที่โต๊ะคุณ',
    call4:'<b style="font-weight:600">กดครั้งเดียวพอ:</b> ปุ่มจะเปลี่ยนเป็น “เรียกแล้ว” รอสักครู่',
    gotIt:'เข้าใจแล้ว', due:'ยอดค้างชำระ (ยังไม่รวมส่วนลดจากพนักงาน)',
    callBtn:'🔔 เรียกพนักงานเก็บเงิน', called:'✓ เรียกแล้ว รอสักครู่นะครับ', callHelp:'กดเมื่อพร้อมชำระเงิน พนักงานจะมาที่โต๊ะ กดครั้งเดียวพอ',
    callFail:'เรียกไม่สำเร็จ กรุณาลองใหม่ หรือโบกมือเรียกพนักงานครับ',
    cardT:'สั่งอาหารยังไง?', cardAll:'วิธีใช้ทั้งหมด', card1:'เลือกเมนู<br>แล้วกด +', card2:'เปิดตะกร้า<br>กดสั่งอาหาร', card3:'พร้อมจ่าย กด<br>เรียกพนักงาน',
    yourOrder:'ออเดอร์ของคุณ', recipient:'ชื่อผู้รับ', recipientPh:'ชื่อที่ใช้เรียกตอนรับของ', recipientErr:'กรุณาใส่ชื่อผู้รับก่อนสั่งครับ',
    total:'ยอดรวม', netTotal:'ยอดสุทธิ', netTotalLess:'ยอดสุทธิ (ลด ฿{d})', order:'สั่งอาหาร →', sending:'กำลังส่ง...',
    items:'รายการ', viewCart:'ดูออเดอร์และสั่งอาหาร →', emptyCart:'ยังไม่มีรายการ',
    done:'สั่งแล้วครับ!', doneTable:'ครัวได้รับออเดอร์แล้ว<br>กรุณารอสักครู่นะครับ ☕', doneTake:'ครัวได้รับออเดอร์แล้ว<br>เมื่อพร้อมแล้วจะเรียกชื่อรับของนะครับ ☕',
    saved:'🎉 ประหยัด ฿{d} จากโปร “{p}”', back:'กลับหน้าเมนู',
    st_wait:'⏳ รอดำเนินการ', st_cook:'🔥 กำลังทำ', st_done:'✅ เสร็จแล้ว', st_paid:'💳 ชำระแล้ว',
    nOrders:'{n} ออเดอร์', takeOrder:'สั่งกลับบ้าน', noOrders:'📋 ยังไม่มีออเดอร์', roundN:'รอบที่ {n}', orderN:'ออเดอร์ที่ {n}',
    promo:'โปรโมชั่น', promosUsable:'โปรโมชั่นที่ใช้ได้', tellStaff:'แจ้งพนักงานตอนชำระเงิน เพื่อตรวจสอบและใส่ส่วนลดในบิล',
    promosToday:'โปรโมชั่นวันนี้', nItems:'{n} รายการ', staffTag:'พนักงานกดให้ ไม่ลดในตะกร้า', morePromos:'และอีก {n} โปรโมชั่น',
    beforeDisc:'รวมก่อนลด', hint:'🎉 สั่งอีก ฿{g} รับส่วนลด ฿{d} จากโปร “{p}”',
    soldOut:'หมด', baht:'บาท', noMenu:'ไม่มีเมนู', options:'ตัวเลือก', mustPick:'ต้องเลือก 1 อย่าง', pickN:'เลือก {n} อย่าง (ซ้ำได้) · เลือกแล้ว {a}/{n}', pickUpTo:'ไม่บังคับ · เลือกได้ไม่เกิน {n} อย่าง (ซ้ำได้) · เลือกแล้ว {a}/{n}', pickFirst:'กรุณาเลือก: {g}', inSet:'ในชุดมี', optional:'ไม่บังคับ · แตะซ้ำเพื่อยกเลิก',
    qty:'จำนวน', note:'หมายเหตุ', notePh:'ระบุรายละเอียดเพิ่มเติม (ถ้ามี)', cancel:'ยกเลิก', addCart:'เพิ่มลงตะกร้า ฿{n}',
    needQr:'กรุณาสแกน QR Code ที่โต๊ะ (หรือ QR สั่งกลับบ้าน) ก่อนสั่งอาหารครับ',
    promoChanged:'โปรโมชั่นมีการเปลี่ยนแปลง ยอดสุทธิตอนนี้ ฿{n}\nกรุณาตรวจสอบแล้วกดสั่งอาหารอีกครั้งครับ', orderFail:'เกิดข้อผิดพลาด กรุณาลองใหม่ครับ',
    // ใบเสร็จ
    r_takeOrder:'ออเดอร์กลับบ้าน', r_rounds:'จำนวน {n} รอบ', r_discTotal:'ส่วนลดรวม', r_grand:'ยอดรวมทั้งหมด', r_promo:'โปร: {p}',
    r_scan:'สแกนจ่ายผ่าน PromptPay', r_payTitle:'💳 ชำระเงินผ่าน PromptPay', r_due:'ยอดชำระ {n}', r_thanks:'ขอบคุณที่ใช้บริการ', r_again:'แวะมาใหม่นะคะ'
  },
  en: {
    all:'All', myOrders:'My orders', scanQr:'⚠ Scan the table QR', table:'Table', takeaway:'Takeaway', loading:'⏳ Loading...',
    howTitle:'How to order', howH:'Order in 4 steps',
    how1:'<b>Choose a dish and tap +</b><span>Pick any options and add a note before adding it to your cart</span>',
    how2:'<b>Tap “View cart & order” to check items and total</b><span>Automatic discounts are shown here</span>',
    how3:'<b>Tap “Place order”</b><span>Orders can’t be edited once sent. Please ask our staff for changes</span>',
    how4:'<b>Follow the status in “My orders”</b><span>Received → Preparing → Ready</span>',
    callH:'The “Call staff for the bill” button',
    call1:'<b style="font-weight:600">Where:</b> open “My orders” and look below your orders',
    call2:'<b style="font-weight:600">When:</b> after your meal, when you are ready to pay',
    call3:'<b style="font-weight:600">What happens:</b> our staff are alerted with your table number and will come to you',
    call4:'<b style="font-weight:600">Tap only once:</b> the button changes to “Staff called”. Please wait a moment',
    gotIt:'Got it', due:'Amount due (before any staff-applied discount)',
    callBtn:'🔔 Call staff for the bill', called:'✓ Staff called. Please wait a moment', callHelp:'Tap once when you are ready to pay. Our staff will come to your table',
    callFail:'Could not call staff. Please try again or wave to our staff.',
    cardT:'How do I order?', cardAll:'Full guide', card1:'Choose a dish<br>and tap +', card2:'Open the cart<br>and order', card3:'Ready to pay?<br>Call our staff',
    yourOrder:'Your order', recipient:'Name for pickup', recipientPh:'We will call this name', recipientErr:'Please enter a name for pickup.',
    total:'Total', netTotal:'Net total', netTotalLess:'Net total (฿{d} off)', order:'Place order →', sending:'Sending...',
    items:'items', viewCart:'View cart & order →', emptyCart:'Your cart is empty',
    done:'Order placed!', doneTable:'The kitchen has your order.<br>Please wait a moment ☕', doneTake:'The kitchen has your order.<br>We will call your name when it is ready ☕',
    saved:'🎉 You saved ฿{d} with “{p}”', back:'Back to menu',
    st_wait:'⏳ Received', st_cook:'🔥 Preparing', st_done:'✅ Ready', st_paid:'💳 Paid',
    nOrders:'{n} order(s)', takeOrder:'Takeaway', noOrders:'📋 No orders yet', roundN:'Round {n}', orderN:'Order {n}',
    promo:'Promotion', promosUsable:'Available promotions', tellStaff:'tell our staff when paying so they can check and apply the discount',
    promosToday:'Today’s promotions', nItems:'{n} available', staffTag:'Applied by staff, not in the cart', morePromos:'and {n} more promotion(s)',
    beforeDisc:'Subtotal', hint:'🎉 Spend ฿{g} more to get ฿{d} off with “{p}”',
    soldOut:'Sold out', baht:'baht', noMenu:'No items', options:'Options', mustPick:'Required · choose 1', pickN:'Choose {n} (repeats OK) · {a}/{n} chosen', pickUpTo:'Optional · up to {n} (repeats OK) · {a}/{n} chosen', pickFirst:'Please choose: {g}', inSet:'Includes', optional:'Optional · tap again to remove',
    qty:'Quantity', note:'Note', notePh:'Any special request (optional)', cancel:'Cancel', addCart:'Add to cart ฿{n}',
    needQr:'Please scan the QR code on your table (or the takeaway QR) before ordering.',
    promoChanged:'A promotion has changed. Your net total is now ฿{n}.\nPlease check and place the order again.', orderFail:'Something went wrong. Please try again.',
    r_takeOrder:'Takeaway order', r_rounds:'{n} round(s)', r_discTotal:'Total discount', r_grand:'Grand total', r_promo:'Promo: {p}',
    r_scan:'Scan to pay with PromptPay', r_payTitle:'💳 Pay with PromptPay', r_due:'Amount due {n}', r_thanks:'Thank you', r_again:'Please come again'
  },
  ms: {
    all:'Semua', myOrders:'Pesanan saya', scanQr:'⚠ Imbas QR di meja', table:'Meja', takeaway:'Bungkus', loading:'⏳ Memuatkan...',
    howTitle:'Cara memesan', howH:'Pesan dalam 4 langkah',
    how1:'<b>Pilih menu dan tekan +</b><span>Pilih pilihan dan tulis nota sebelum menambah ke troli</span>',
    how2:'<b>Tekan “Lihat troli & pesan” untuk semak item dan jumlah</b><span>Diskaun automatik dipaparkan di sini</span>',
    how3:'<b>Tekan “Hantar pesanan”</b><span>Pesanan yang dihantar tidak boleh diubah. Sila beritahu staf untuk perubahan</span>',
    how4:'<b>Lihat status di “Pesanan saya”</b><span>Diterima → Sedang disediakan → Siap</span>',
    callH:'Butang “Panggil staf untuk bayar”',
    call1:'<b style="font-weight:600">Di mana:</b> buka “Pesanan saya” dan lihat di bawah senarai pesanan',
    call2:'<b style="font-weight:600">Bila:</b> selepas makan dan sedia untuk membayar',
    call3:'<b style="font-weight:600">Apa berlaku:</b> staf menerima makluman dengan nombor meja dan akan datang ke meja anda',
    call4:'<b style="font-weight:600">Tekan sekali sahaja:</b> butang bertukar kepada “Staf dipanggil”. Sila tunggu sebentar',
    gotIt:'Faham', due:'Jumlah perlu dibayar (sebelum diskaun oleh staf)',
    callBtn:'🔔 Panggil staf untuk bayar', called:'✓ Staf dipanggil. Sila tunggu sebentar', callHelp:'Tekan sekali apabila sedia untuk membayar. Staf akan datang ke meja anda',
    callFail:'Gagal memanggil staf. Sila cuba lagi atau lambai kepada staf.',
    cardT:'Bagaimana memesan?', cardAll:'Panduan penuh', card1:'Pilih menu<br>dan tekan +', card2:'Buka troli<br>dan pesan', card3:'Sedia bayar?<br>Panggil staf',
    yourOrder:'Pesanan anda', recipient:'Nama penerima', recipientPh:'Nama untuk dipanggil', recipientErr:'Sila masukkan nama penerima.',
    total:'Jumlah', netTotal:'Jumlah bersih', netTotalLess:'Jumlah bersih (diskaun ฿{d})', order:'Hantar pesanan →', sending:'Menghantar...',
    items:'item', viewCart:'Lihat troli & pesan →', emptyCart:'Troli anda kosong',
    done:'Pesanan dihantar!', doneTable:'Dapur telah menerima pesanan anda.<br>Sila tunggu sebentar ☕', doneTake:'Dapur telah menerima pesanan anda.<br>Kami akan memanggil nama anda apabila siap ☕',
    saved:'🎉 Anda jimat ฿{d} dengan “{p}”', back:'Kembali ke menu',
    st_wait:'⏳ Diterima', st_cook:'🔥 Sedang disediakan', st_done:'✅ Siap', st_paid:'💳 Telah dibayar',
    nOrders:'{n} pesanan', takeOrder:'Bungkus', noOrders:'📋 Belum ada pesanan', roundN:'Pusingan {n}', orderN:'Pesanan {n}',
    promo:'Promosi', promosUsable:'Promosi yang tersedia', tellStaff:'beritahu staf semasa membayar supaya diskaun boleh disemak dan diberikan',
    promosToday:'Promosi hari ini', nItems:'{n} promosi', staffTag:'Diberikan oleh staf, bukan dalam troli', morePromos:'dan {n} promosi lagi',
    beforeDisc:'Jumlah sebelum diskaun', hint:'🎉 Belanja ฿{g} lagi untuk diskaun ฿{d} dengan “{p}”',
    soldOut:'Habis', baht:'baht', noMenu:'Tiada menu', options:'Pilihan', mustPick:'Wajib · pilih 1', pickN:'Pilih {n} (boleh sama) · {a}/{n} dipilih', pickUpTo:'Tidak wajib · maksimum {n} (boleh sama) · {a}/{n} dipilih', pickFirst:'Sila pilih: {g}', inSet:'Termasuk', optional:'Tidak wajib · tekan lagi untuk batal',
    qty:'Kuantiti', note:'Nota', notePh:'Permintaan khas (jika ada)', cancel:'Batal', addCart:'Tambah ke troli ฿{n}',
    needQr:'Sila imbas kod QR di meja (atau QR bungkus) sebelum memesan.',
    promoChanged:'Promosi telah berubah. Jumlah bersih sekarang ฿{n}.\nSila semak dan hantar pesanan sekali lagi.', orderFail:'Ralat berlaku. Sila cuba lagi.',
    r_takeOrder:'Pesanan bungkus', r_rounds:'{n} pusingan', r_discTotal:'Jumlah diskaun', r_grand:'Jumlah keseluruhan', r_promo:'Promosi: {p}',
    r_scan:'Imbas & bayar PromptPay', r_payTitle:'💳 Bayar dengan PromptPay', r_due:'Jumlah bayaran {n}', r_thanks:'Terima kasih', r_again:'Sila datang lagi'
  }
};

export function t(lang, key, vars){
  let s = (TEXT[lang] && TEXT[lang][key]) ?? TEXT.th[key] ?? key;
  if(vars) s = s.replace(/\{(\w+)\}/g, (m,k) => vars[k] == null ? m : String(vars[k]));
  return s;
}

const STATUS = {'รอดำเนินการ':'st_wait','กำลังทำ':'st_cook','เสร็จแล้ว':'st_done','ชำระแล้ว':'st_paid'};
export const statusText = (lang, status) => STATUS[status] ? t(lang, STATUS[status]) : status;

// คำแปลสำเร็จรูป: ใช้เมื่อยังไม่ได้กรอกคำแปลในแอดมิน — [อังกฤษ, มลายู]
const GLOSSARY = {
  // หมวดหมู่
  'กาแฟ':['Coffee','Kopi'], 'ชา':['Tea','Teh'], 'เครื่องดื่ม':['Drinks','Minuman'], 'สมูทตี้':['Smoothies','Smoothie'],
  'อาหาร':['Food','Makanan'], 'กับข้าว':['Main Dishes','Lauk'], 'ข้าว':['Rice','Nasi'], 'ของหวาน':['Desserts','Pencuci mulut'],
  // เมนู
  'ไมโลร้อน':['Hot Milo','Milo Panas'], 'ชาร้อน':['Hot Tea','Teh Panas'], 'ชามะนาว':['Lemon Tea','Teh Limau'],
  'ชาเขียวใส':['Green Tea, No Milk','Teh Hijau Tanpa Susu'],
  'ข้าวไก่ทอดกระเทียม':['Garlic Fried Chicken with Rice','Nasi Ayam Goreng Bawang Putih'],
  'ข้าวผัดไก่':['Chicken Fried Rice','Nasi Goreng Ayam'], 'ข้าวผัดกุ้ง':['Shrimp Fried Rice','Nasi Goreng Udang'],
  'ข้าวผัดกะเพราไก่':['Thai Basil Chicken with Rice','Nasi Ayam Pad Kra Pao'],
  // กับข้าว (ขนาด เล็ก/ใหญ่/จาน/โถ ที่ต่อท้ายชื่อ แปลจาก SIZES ด้านล่าง)
  'เนื้อแดดเดียวทอด':['Fried Sun-Dried Beef','Daging Jemur Goreng'], 'เนื้อแดดเดียวย่าง':['Grilled Sun-Dried Beef','Daging Jemur Bakar'],
  'แกงส้มเนื้อย่าง':['Thai Sour Curry with Grilled Beef','Gulai Asam Thai Daging Bakar'],
  'แกงส้มกุ้งชะอมไข่':['Thai Sour Curry with Prawns & Acacia Leaf Omelette','Gulai Asam Thai Udang & Telur Dadar Daun Cha-om'],
  'ต้มยำกุ้งแม่น้ำ':['River Prawn Tom Yum','Tom Yam Udang Galah'], 'กุ้งแม่น้ำต้มมะขามสด':['River Prawns in Fresh Tamarind Soup','Udang Galah Masak Asam Jawa Segar'],
  'ซุปซี่โครง':['Beef Rib Soup','Sup Tulang Rusuk Lembu'], 'ซุปหางวัว':['Oxtail Soup','Sup Ekor Lembu'],
  'ปลากะพงทรงเครื่อง':['Sea Bass with Spicy Thai Herbs','Ikan Siakap Berempah Herba Thai'], 'ปลากะพงนึ่งมะนาว':['Steamed Sea Bass with Lime','Ikan Siakap Kukus Limau'],
  'ปลากะพงราดพริก':['Sea Bass with Chilli Sauce','Ikan Siakap Sos Cili'], 'ข้าวเปล่า':['Steamed Rice','Nasi Putih'],
  // ตัวเลือก
  'ไข่เจียว':['Omelette','Telur Dadar'], 'ไข่ดาว':['Fried Egg','Telur Mata'],
  'ความหวาน':['Sweetness','Tahap Manis'], 'หวานน้อย':['Less Sweet','Kurang Manis'], 'หวานปกติ':['Normal Sweet','Manis Biasa'], 'ไม่หวาน':['No Sugar','Tanpa Gula'],
  'ความเผ็ด':['Spiciness','Tahap Pedas'], 'ไม่เผ็ด':['Not Spicy','Tidak Pedas'], 'เผ็ดน้อย':['Mild','Kurang Pedas'], 'เผ็ดมาก':['Very Spicy','Sangat Pedas'],
  // ชุดเซ็ต
  'ชุดเซ็ต':['Set Meals','Set Hidangan'], 'เลือกข้าว':['Choose a rice dish','Pilih nasi'], 'เลือกเครื่องดื่ม':['Choose a drink','Pilih minuman'], 'เลือกกับข้าว':['Choose a dish','Pilih lauk'],
  'น้ำเปล่า':['Water','Air Kosong'], 'ซุป':['Soup','Sup'], 'ข้าวสวย':['Steamed Rice','Nasi Putih'], 'ชาไทย':['Thai Tea','Teh Thai'],
  'ร้อน':['Hot','Panas'], 'เย็น':['Iced','Ais'], 'ปั่น':['Blended','Kisar'], 'พิเศษ':['Large','Besar']
};
const SIZES = {'เล็ก':['Small','Kecil'], 'กลาง':['Medium','Sederhana'], 'ใหญ่':['Large','Besar'], 'จาน':['Plate','Pinggan'], 'โถ':['Serving Bowl','Mangkuk Besar']};
// "แกงสัม เนื้อย่าง จานใหญ๋" → คำสะกดคลาดเคลื่อนและเว้นวรรคต่างกันยังหาคำแปลเจอ
const tidy = s => String(s||'').replace(/แกงสัม/g,'แกงส้ม').replace(/ใหญ๋/g,'ใหญ่').trim();
function sized(text){
  const s = tidy(text), m = /^(.+?)\s+(?:จาน)?(เล็ก|กลาง|ใหญ่|จาน|โถ)$/.exec(s);
  const g = GLOSSARY[(m ? m[1] : s).replace(/\s+/g,'')]; if(!Array.isArray(g)) return null;
  return m ? g.map((x,i)=>`${x} (${SIZES[m[2]][i]})`) : g;
}
export function gloss(text, lang){
  const g = Object.prototype.hasOwnProperty.call(GLOSSARY, String(text||'').trim()) ? GLOSSARY[String(text).trim()] : sized(text);
  return g ? (lang === 'en' ? g[0] : lang === 'ms' ? g[1] : '') : '';
}

// ค่าของฟิลด์ตามภาษา เช่น pickText(item,'name','en') — ไม่มีคำแปลก็คืนภาษาไทย
export function pickText(obj, field, lang){
  const base = obj && typeof obj === 'object' ? (obj[field] || '') : (obj || '');
  if(lang === 'th') return base;
  return (obj && typeof obj === 'object' && obj[field+'_'+lang]) || gloss(base, lang) || base;
}
// ชื่อกลุ่มตัวเลือก — กลุ่มที่ไม่ได้ตั้งชื่อ (เก็บเป็นว่างหรือ opt0, opt1) ใช้คำว่า "ตัวเลือก"
export function groupText(group, lang){
  const l = String((group && group.label) || '').trim();
  return !l || /^opt\d+$/.test(l) ? t(lang, 'options') : pickText(group, 'label', lang);
}

// ของที่ได้ทุกชุด (เมนูชุดเซ็ต) เก็บที่ menu/<id>/includes = [{label, label_en, label_ms}]
// รายการที่เลือกมาจากเมนูหลักเก็บ ref = id ของเมนูนั้น: ชื่อ/คำแปล/หมด ตามเมนูหลักเสมอ (ลบเมนูหลักแล้ว = ถือว่าหมด)
export function linked(c, menu){
  const o = c && typeof c === 'object' ? c : {label:c};
  if(!o.ref) return o;
  const m = menu && menu[o.ref];
  return m ? {...o, label:m.name, label_en:m.name_en, label_ms:m.name_ms, out:!!m.soldOut} : {...o, out:true};
}
// กลุ่มนี้ให้ลูกค้าเลือกกี่อย่าง (ไม่ได้ตั้ง = 1)
export const pickCount = g => Math.min(20, Math.max(1, parseInt(g && g.pick) || 1));
export const includesOf = item => Object.values((item && item.includes) || {}).filter(x => x && x.label);

// ชื่อรายการในออเดอร์: "เมนู (ตัวเลือก, ตัวเลือก +10) [หมายเหตุ] x2" -> {base, opts, note, qty}
export function parseItemName(full, menuNames){
  let s = String(full == null ? '' : full), qty = 1, note = '', opts = '';
  const q = / x(\d+)$/.exec(s);
  if(q){ qty = Number(q[1]); s = s.slice(0, q.index); }
  // ชื่อเมนูเองอาจมีวงเล็บ จึงเทียบกับชื่อจริงในเมนูก่อน (เอาชื่อที่ยาวที่สุด)
  const known = (menuNames || []).filter(n => n && (s === n || s.startsWith(n+' (') || s.startsWith(n+' ['))).sort((a,b)=>b.length-a.length)[0];
  let base, rest;
  if(known){ base = known; rest = s.slice(known.length); }
  else { const m = / [(\[]/.exec(s); base = m ? s.slice(0, m.index) : s; rest = m ? s.slice(m.index) : ''; }
  const n = / \[([\s\S]*)\]$/.exec(rest);
  if(n){ note = n[1]; rest = rest.slice(0, n.index); }
  const o = /^ \(([\s\S]*)\)$/.exec(rest);
  if(o) opts = o[1]; else base += rest;
  return {base, opts, note, qty};
}

// แปลชื่อรายการในออเดอร์ (เก็บเป็นไทย) เป็นภาษาที่ต้องการ — หมายเหตุที่ลูกค้าพิมพ์คงไว้ตามเดิม
export function translateItemName(full, menu, lang){
  if(lang === 'th') return String(full == null ? '' : full);
  const list = Object.values(menu || {}).filter(m => m && m.name);
  const p = parseItemName(full, list.map(m => m.name));
  const same = list.filter(m => m.name === p.base);
  const item = same.find(m => m['name_'+lang]) || same[0] || {name:p.base};
  const labels = new Map();
  same.forEach(m => includesOf(m).forEach(x => labels.set(x.label, pickText(x, 'label', lang))));
  same.forEach(m => Object.values(m.options || {}).forEach(g => Object.values((g && g.choices) || {}).forEach(c => {
    const c2 = typeof c === 'object' ? c : {label:c}, tr = pickText(c2, 'label', lang);
    if(c2.label && (!labels.has(c2.label) || tr !== c2.label)) labels.set(c2.label, tr);
  })));
  const opts = p.opts.split(', ').filter(Boolean).map(o => {
    if(labels.has(o) && labels.get(o) !== o) return labels.get(o);
    const m = /^([\s\S]*?)((?: x\d+)?(?: \+\d+)?)$/.exec(o);      // "ชามะนาว x2 +20"
    const main = list.find(x => x.name === m[1]);                 // ของในชุดที่มาจากเมนูหลัก
    const own = labels.get(m[1]);
    return ((own !== m[1] && own) || (main && pickText(main, 'name', lang)) || gloss(m[1], lang) || m[1]) + (m[2] || '');
  }).join(', ');
  return pickText(item, 'name', lang) + (opts ? ` (${opts})` : '') + (p.note ? ` [${p.note}]` : '') + (p.qty > 1 ? ` x${p.qty}` : '');
}

// ตัดบรรทัดตามคำ (ไทย/อังกฤษ/มลายู) ให้ไม่เกินความกว้าง max ของ canvas context c — ใช้ทั้งใบเสร็จและใบออเดอร์ครัว
export function wrapText(c, text, max){
  const seg = (s, g) => window.Intl && Intl.Segmenter ? [...new Intl.Segmenter('th', {granularity:g}).segment(s)].map(x => x.segment) : Array.from(s);
  const out = []; let cur = '';
  for(const w of seg(text, 'word')){
    if(c.measureText(cur + w).width <= max){ cur += w; continue; }
    if(cur.trim()) out.push(cur.trimEnd());
    cur = '';
    if(c.measureText(w).width <= max){ cur = w.trimStart(); continue; }
    for(const g of seg(w, 'grapheme')){                          // คำยาวเกินบรรทัด ตัดทีละตัวอักษร (ไม่แยกสระ/วรรณยุกต์)
      if(c.measureText(cur + g).width > max && cur){ out.push(cur); cur = ''; }
      cur += g;
    }
  }
  if(cur.trim()) out.push(cur.trimEnd());
  return out.length ? out : [''];
}
