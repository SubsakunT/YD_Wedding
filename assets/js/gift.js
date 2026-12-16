(() => {
  const form = document.getElementById("giftForm");
  if (!form) return;
  const name = form.elements.guest_name, phone = form.elements.phone;
  const amount = form.elements.amount, date = form.elements.transfer_date, slip = form.elements.slip;
  const preview = document.getElementById("giftSlipPreview");
  const image = document.getElementById("giftSlipImage");
  const remove = document.getElementById("giftRemoveSlip");
  const status = document.getElementById("giftStatus");
  const MAX = 3 * 1024 * 1024;
  const MIME = new Set(["image/jpeg", "image/png", "image/webp"]);
  const strings = {
    en: { title:"Share your transfer slip", intro:"After transferring your gift, please send us the slip below.", name:"Full name", phone:"Phone number", amount:"Amount (THB)", date:"Transfer date", slip:"Transfer slip", fileHint:"JPG, PNG or WebP · Maximum 3 MiB", remove:"Remove image", privacy:"Your details and slip are shared privately with the wedding organizers for manual payment review. Please do not attach other personal documents.", submit:"Send transfer slip", invalidName:"Please enter your first and last name.", invalidPhone:"Please enter a valid phone number.", invalidFile:"Please select a JPG, PNG or WebP image.", tooLarge:"The image is larger than 3 MiB. Please choose a smaller image.", loading:"Uploading and saving your slip…", success:"Thank you! Your slip has been received and is awaiting review.", failed:"We could not confirm saving your slip. Please retry without changing the details.", notReady:"Gift storage is not ready. Please contact the organizers.", conflict:"This receipt could not be reused. Please contact the organizers.", badData:"Please check the transfer details and image.", receipt:"Reference:" },
    th: { title:"ส่งหลักฐานการโอนเงิน", intro:"หลังโอนเงินเรียบร้อยแล้ว กรุณาแนบสลิปให้เราด้วยนะคะ", name:"ชื่อ-นามสกุล", phone:"เบอร์โทรศัพท์", amount:"จำนวนเงิน (บาท)", date:"วันที่โอน", slip:"แนบสลิปการโอน", fileHint:"JPG, PNG หรือ WebP · ขนาดไม่เกิน 3 MiB", remove:"ลบรูป", privacy:"ข้อมูลและสลิปของคุณจะถูกส่งให้เจ้าภาพเป็นการส่วนตัวเพื่อรอตรวจสอบยอดโอน กรุณาไม่แนบเอกสารส่วนบุคคลอื่น", submit:"ส่งสลิปการโอน", invalidName:"กรุณากรอกชื่อและนามสกุล", invalidPhone:"กรุณากรอกเบอร์โทรศัพท์ให้ถูกต้อง", invalidFile:"กรุณาเลือกรูป JPG, PNG หรือ WebP", tooLarge:"รูปมีขนาดเกิน 3 MiB กรุณาเลือกรูปขนาดเล็กลง", loading:"กำลังอัปโหลดและบันทึกสลิป…", success:"ขอบคุณสำหรับของขวัญค่ะ ♡ ได้รับสลิปแล้ว อยู่ระหว่างรอตรวจสอบ", failed:"ยังยืนยันการบันทึกสลิปไม่ได้ กรุณาลองส่งซ้ำโดยไม่เปลี่ยนข้อมูล", notReady:"ระบบรับสลิปยังไม่พร้อม กรุณาติดต่อเจ้าภาพ", conflict:"ไม่สามารถใช้รหัสรายการเดิมได้ กรุณาติดต่อเจ้าภาพ", badData:"กรุณาตรวจสอบข้อมูลการโอนและรูปสลิป", receipt:"เลขอ้างอิง:" }
  };
  const tr = key => strings[document.documentElement.lang === "th" ? "th" : "en"][key];
  let previewUrl, busy = false, attempt = null, statusKey = "", receipt = "";
  const updateText = () => {
    form.querySelectorAll("[data-gift-text]").forEach(el => { el.textContent = tr(el.dataset.giftText); });
    if (statusKey) status.textContent = tr(statusKey) + (receipt ? " " + tr("receipt") + " " + receipt : "");
  };
  const show = (key, state, id = "") => { statusKey = key; receipt = id; status.dataset.state = state; updateText(); };
  new MutationObserver(updateText).observe(document.documentElement, { attributes:true, attributeFilter:["lang"] });
  updateText();

  function todayTH() {
    const parts = new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Bangkok",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts();
    const part = k => parts.find(p=>p.type===k).value;
    return part("year")+"-"+part("month")+"-"+part("day");
  }
  function defaultDate() { date.max=todayTH(); date.value=date.max; }
  defaultDate();

  function clearPreview() {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    previewUrl = undefined;
    image.removeAttribute("src");
    preview.hidden = true;
  }
  function checkFile(file) {
    if (!file || !MIME.has(file.type) || !file.size) return "invalidFile";
    if (file.size > MAX) return "tooLarge";
    return "";
  }
  slip.addEventListener("change", () => {
    clearPreview();
    slip.setCustomValidity("");
    const file=slip.files[0];
    if (!file) return;
    const error=checkFile(file);
    if (error) { slip.value=""; slip.setCustomValidity(tr(error)); show(error,"error"); slip.reportValidity(); return; }
    previewUrl=URL.createObjectURL(file);
    image.src=previewUrl;
    preview.hidden=false;
    statusKey=""; receipt=""; status.textContent=""; delete status.dataset.state;
  });
  remove.addEventListener("click", () => { if (!busy) { slip.value=""; slip.setCustomValidity(""); clearPreview(); } });
  [name, phone].forEach(input => input.addEventListener("input",()=>input.setCustomValidity("")));
  function toBase64(file) {
    return new Promise((resolve,reject)=>{
      const reader=new FileReader();
      reader.onload=()=>{ const result=String(reader.result); const comma=result.indexOf(","); if(comma<0) reject(new Error("FILE_READ")); else resolve(result.slice(comma+1)); };
      reader.onerror=()=>reject(new Error("FILE_READ"));
      reader.onabort=()=>reject(new Error("FILE_READ"));
      reader.readAsDataURL(file);
    });
  }
  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (busy) return;
    name.value=name.value.trim().replace(/\s+/g," ");
    const normalizedPhone=phone.value.trim().replace(/[\s()-]/g,"");
    name.setCustomValidity(/^\S+\s+\S/.test(name.value) && name.value.length>=3 ? "" : tr("invalidName"));
    phone.setCustomValidity(/^\+?\d{7,15}$/.test(normalizedPhone) ? "" : tr("invalidPhone"));
    date.max=todayTH();
    const file=slip.files[0];
    const fileError=checkFile(file);
    slip.setCustomValidity(fileError ? tr(fileError) : "");
    if (!form.reportValidity()) return;
    const data={guest_name:name.value,phone:normalizedPhone,amount:Number(amount.value),transfer_date:date.value,slip_mime:file.type,website:form.elements.website.value};
    const signature=JSON.stringify(data);
    const controls=[...form.querySelectorAll("input,button")].filter(el=>!el.disabled);
    busy=true;
    controls.forEach(el=>el.disabled=true);
    form.setAttribute("aria-busy","true");
    show("loading","loading");
    try {
      // Same ID and bytes are reused for a retry without edits in this page.
      if (!attempt || attempt.signature!==signature || attempt.file!==file) attempt={signature,file,id:crypto.randomUUID()};
      data.request_id=attempt.id;
      data.slip_base64=await toBase64(file);
      const result=await window.WeddingAPI.saveGift(data);
      if (result?.gift_id!==data.request_id) throw new Error("MISSING_RECEIPT");
      form.reset(); clearPreview(); defaultDate();
      show("success","success",result.gift_id); attempt=null;
    } catch(error) {
      const code=error.code;
      const key=code==="TOO_LARGE" ? "tooLarge" : code==="INVALID_SLIP" ? "invalidFile" :
        code==="REQUEST_ID_CONFLICT" ? "conflict" :
        ["SERVER_NOT_CONFIGURED","GIFT_STORAGE_NOT_CONFIGURED","GIFT_STORAGE_NOT_PRIVATE","GIFT_SHEET_INVALID"].includes(code) ? "notReady" :
        ["INVALID_NAME","INVALID_PHONE","INVALID_AMOUNT","INVALID_DATE","INVALID_DATA"].includes(code) ? "badData" : "failed";
      show(key,"error");
    } finally {
      busy=false; controls.forEach(el=>el.disabled=false); form.removeAttribute("aria-busy");
    }
  });
})();
