(() => {
  const form = document.getElementById("rsvpForm");
  if (!form) return;
  const field = document.getElementById("guestCountField");
  const count = form.elements.guest_count;
  const name = form.elements.guest_name;
  const phone = form.elements.phone;
  const note = form.elements.note;
  const status = document.getElementById("rsvpStatus");
  const thai = () => document.documentElement.lang === "th";
  const message = (th, en) => thai() ? th : en;
  let busy = false;
  let lastAttempt = null;

  function syncCount() {
    const yes = form.elements.attendance.value === "YES";
    field.hidden = !yes;
    count.disabled = !yes;
    count.required = yes;
    if (!yes) count.value = "";
  }
  form.querySelectorAll('input[name="attendance"]').forEach(radio => radio.addEventListener("change", syncCount));
  form.addEventListener("reset", () => setTimeout(syncCount, 0));
  syncCount();

  [name, phone, note].forEach(input => input.addEventListener("input", () => input.setCustomValidity("")));
  function showStatus(text, state) {
    status.textContent = text;
    status.dataset.state = state;
  }

  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (busy) return;
    name.value = name.value.trim().replace(/\s+/g, " ");
    note.value = note.value.trim();
    const normalizedPhone = phone.value.trim().replace(/[\s()-]/g, "");
    name.setCustomValidity(/^\S+\s+\S/.test(name.value) && name.value.length >= 3 ? "" :
      message("กรุณากรอกชื่อและนามสกุล", "Please enter your first and last name."));
    phone.setCustomValidity(/^\+?\d{7,15}$/.test(normalizedPhone) ? "" :
      message("กรุณากรอกเบอร์โทรศัพท์ให้ถูกต้อง", "Please enter a valid phone number."));
    note.setCustomValidity(note.value.length >= 3 ? "" :
      message("กรุณาเขียนคำอวยพรเจ้าสาวอย่างน้อย 3 ตัวอักษร", "Please write a wish for the bride (at least 3 characters)."));
    if (!form.reportValidity()) return;
    const data = {
      guest_name: name.value,
      phone: normalizedPhone,
      attendance: form.elements.attendance.value,
      guest_count: form.elements.attendance.value === "YES" ? Number(count.value) : 0,
      note: note.value,
      website: form.elements.website?.value || ""
    };
    const signature = JSON.stringify(data);
    const lockedControls = [...form.querySelectorAll("input, textarea, select, button")].filter(control => !control.disabled);
    try {
      // Same ID for retries with unchanged data; prevents duplicate rows after an uncertain response.
      if (!lastAttempt || lastAttempt.signature !== signature) {
        lastAttempt = { signature, id: crypto.randomUUID() };
      }
      data.request_id = lastAttempt.id;
      busy = true;
      lockedControls.forEach(control => { control.disabled = true; });
      form.setAttribute("aria-busy", "true");
      showStatus(message("กำลังบันทึกข้อมูล...", "Saving your RSVP..."), "loading");
      const result = await window.WeddingAPI.saveRSVP(data);
      if (result?.rsvp_id !== data.request_id) throw new Error("Missing receipt");
      showStatus(message("ขอบคุณค่ะ บันทึกคำตอบและคำอวยพรเรียบร้อยแล้ว ♡", "Thank you! Your RSVP and wishes have been saved ♡"), "success");
      form.reset();
      syncCount();
      lastAttempt = null;
    } catch (error) {
      // Keep all fields and the request ID so guests can safely retry.
      if (error.code === "SERVER_NOT_CONFIGURED") {
        showStatus(message("ระบบตอบรับยังไม่ได้ตั้งค่า กรุณาแจ้งเจ้าภาพ", "RSVP service is not configured. Please contact the organizers."), "error");
      } else {
        showStatus(message("ยังยืนยันการบันทึกไม่ได้ กรุณาลองส่งอีกครั้งโดยไม่เปลี่ยนข้อมูล", "We could not confirm your RSVP. Please retry without changing your answers."), "error");
      }
    } finally {
      busy = false;
      lockedControls.forEach(control => { control.disabled = false; });
      syncCount();
      form.removeAttribute("aria-busy");
    }
  });
})();
