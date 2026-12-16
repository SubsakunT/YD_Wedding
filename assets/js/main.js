(() => {
  "use strict";

  const config = window.WEDDING_CONFIG || {};
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  // Fill editable wedding information from config.js
  $$("[data-config]").forEach((element) => {
    const key = element.dataset.config;
    if (config[key] !== undefined) element.textContent = config[key];
  });
  $$("[data-config-href]").forEach((element) => {
    const key = element.dataset.configHref;
    if (config[key]) element.href = config[key];
  });

  // Mobile navigation
  const menuToggle = $("#menuToggle");
  const mainNav = $("#mainNav");
  menuToggle?.addEventListener("click", () => {
    const isOpen = mainNav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });
  $$("#mainNav a").forEach(link => link.addEventListener("click", () => {
    mainNav.classList.remove("open");
    menuToggle?.setAttribute("aria-expanded", "false");
  }));

  // Language dictionary: Thai / English
  const translations = {
    en: {
      announcement:"WE'RE GETTING MARRIED · SAVE THE DATE", navStory:"Our Story", 
      navDetails:"The Details", 
      navSchedule:"Schedule", 
      navRsvp:"RSVP", 
      navGift:"Gift",
      heroEyebrow:"A DAY TO REMEMBER", 
      heroDescription:"We warmly invite you to be a part of our special day.", heroButton:"Explore the invitation", scroll:"SCROLL TO EXPLORE",
      storyEyebrow:"A LITTLE ABOUT US", storyTitle:"Two hearts, one story.", storyLead:"Some moments become memories. Some people become home. We found both in each other.", storyCaptionOne:"The beginning of something beautiful", storyQuote:"“And suddenly, all the love songs were about you.”", storyBody:"From a simple hello to a thousand little adventures, every chapter has led us here. Now, we'd be so happy to celebrate the next chapter with you.", storyCaptionTwo:"Our favorite adventure",
      countEyebrow:"THE BIG DAY IS ALMOST HERE", countTitle:"Counting down to forever", days:"DAYS", hours:"HOURS", minutes:"MINUTES", seconds:"SECONDS", countNote:"We can't wait to celebrate with you!",
      detailsEyebrow:"THE DETAILS", detailsTitle:"The day we've dreamed of.", detailsLead:"Here's everything you need to know. We hope to see you there!", whenKicker:"WHEN", whenTitle:"Save the date", whereKicker:"WHERE", whereTitle:"The venue", dressKicker:"DRESS CODE", dressTitle:"Colorful & lovely", dressMain:"Colorful shades", dressNote:"Wear a color that makes you feel wonderful.", mapButton:"Click Location",
      scheduleEyebrow:"LET'S CELEBRATE", scheduleTitle:"A day full of love & joy.", scheduleLead:"Timeline of our special day. Come celebrate every moment with us."
      , eventZero:"Welcome & Registration", eventZeroDesc:"Welcome our lovely guests"
      , eventOne:"Khan Maak Procession", eventOneDesc:"walking in the procession to propose for the bride"
      , eventTwo:"Engagement & Ring Exchange Ceremony", eventTwoDesc:"A beautiful beginning"
      , eventThree:"Tea Ceremony", eventThreeDesc:"Blessings from our loved ones"
      , eventFour:"Dinner & Celebration", eventFourDesc:"Good food, warm hugs and happy memories",

      galleryEyebrow:"LITTLE MOMENTS, BIG LOVE", galleryTitle:"Snapshots of us.", rsvpEyebrow:"KINDLY RESPOND", rsvpTitle:"Will you join us?", rsvpLead:"Your presence would mean the world to us. Please let us know by 31 December 2026", formName:"Your name *", formPhone:"Phone number", formAttendance:"Will you be attending? *", attendYes:"Joyfully accepts", attendNo:"Regretfully declines", formGuests:"Number of guests (including you)", formNote:"A little note for us *", submitRsvp:"Send my RSVP", rsvpFootnote:"This form is a visual preview in Phase 1. Submission will be connected to Google Sheets in a later phase.",
      giftEyebrow:"A LITTLE NOTE", 
      giftTitle:"For Wishing Well &Gifts", giftLead:"For those wishing to send a gift", qrPlaceholder:"QR CODE\nCOMING SOON", giftBankLabel:"BANK DETAILS", accountNameLabel:"Account name:", accountNumberLabel:"Account number:", copyAccount:"Copy account number", slipTitle:"Share your transfer slip", slipDesc:"Slip upload will be available in the next development phase.", uploadSlip:"Upload slip · Coming soon",
      closingEyebrow:"WITH ALL OUR LOVE", closingTitle:"Can't wait to see you there!"
    },
    th: {
      announcement:"เรากำลังจะแต่งงาน · ขอเชิญร่วมบันทึกวันสำคัญ", navStory:"เรื่องราวของเรา", navDetails:"รายละเอียดงาน", navSchedule:"กำหนดการ", navRsvp:"ตอบรับร่วมงาน", navGift:"ของขวัญ",
      heroEyebrow:"วันพิเศษที่อยากจดจำ", heroDescription:"ขอเรียนเชิญคุณมาร่วมเป็นส่วนหนึ่งในวันพิเศษของเรา", heroButton:"ดูรายละเอียดคำเชิญ", scroll:"เลื่อนลงเพื่อชมรายละเอียด",
      storyEyebrow:"เรื่องราวเล็ก ๆ ของเรา", storyTitle:"สองหัวใจ กับเรื่องราวเดียวกัน", storyLead:"บางช่วงเวลากลายเป็นความทรงจำ และบางคนกลายเป็นบ้านของหัวใจ เราพบสิ่งเหล่านั้นในกันและกัน", storyCaptionOne:"จุดเริ่มต้นของสิ่งสวยงาม", storyQuote:"“และทันใดนั้น เพลงรักทุกเพลงก็มีความหมายถึงเธอ”", storyBody:"จากคำทักทายธรรมดา สู่การเดินทางและเรื่องราวนับพัน ทุกบทพาเรามาถึงวันนี้ เราดีใจมากหากคุณจะมาร่วมฉลองบทต่อไปกับเรา", storyCaptionTwo:"การเดินทางที่เรารักที่สุด",
      countEyebrow:"วันสำคัญใกล้มาถึงแล้ว", countTitle:"เรารอที่จะได้ฉลองวันพิเศษนี้กับคุณ", days:"วัน", hours:"ชั่วโมง", minutes:"นาที", seconds:"วินาที", countNote:"เรารอที่จะได้ฉลองวันพิเศษนี้กับคุณ",
      detailsEyebrow:"รายละเอียดงาน", detailsTitle:"วันที่เราเฝ้ารอ", detailsLead:"รวมข้อมูลสำคัญสำหรับวันพิเศษของเรา แล้วพบกันนะ", whenKicker:"วันและเวลา", whenTitle:"เสาร์ 9 มกราคม 2570", whereKicker:"สถานที่", whereTitle:"สถานที่จัดงาน", dressKicker:"การแต่งกาย", dressTitle:"สดใสในแบบคุณ", dressMain:"คัลเลอร์ฟูล", dressNote:"เลือกสีที่ทำให้คุณรู้สึกมั่นใจและสดใส", mapButton:"ดูแผนที่และเส้นทาง",
      scheduleEyebrow:"มาร่วมฉลองไปด้วยกัน", scheduleTitle:"หนึ่งวันที่เต็มไปด้วยรักและความสุข", scheduleLead:"มาร่วมเก็บทุกช่วงเวลาที่น่าจดจำไปด้วยกัน"
      
      , eventZero:"ต้อนรับแขกและลงทะเบียน", eventZeroDesc:"ยินดีต้อนรับแขกคนสำคัญของเรา"
      , eventOne:"พิธีแห่ขันหมาก", eventOneDesc:"ร่วมเดินสู่ขอเจ้าสาว"
      , eventTwo:"พิธีหมั้นและสวมแหวน", eventTwoDesc:"เริ่มต้นวันดี ๆ ไปด้วยกัน"
      , eventThree:"พิธียกน้ำชา", eventThreeDesc:"รับคำอวยพรจากคนที่เรารัก"
      , eventFour:"งานฉลองมงคลสมรส", eventFourDesc:"อาหารอร่อย อ้อมกอดอบอุ่น และความทรงจำดี ๆ",
      galleryEyebrow:"ช่วงเวลาเล็ก ๆ กับความรักที่ยิ่งใหญ่", galleryTitle:"ภาพความทรงจำของเรา", rsvpEyebrow:"#RSVP", rsvpTitle:"ตอบรับคำเชิญร่วมงาน", rsvpLead:"การมีคุณอยู่ในวันสำคัญมีความหมายกับเรามาก กรุณาตอบรับภายในวันที่ 31 ธันวาคม 2570 ", formName:"ชื่อ-นามสกุล *", formPhone:"เบอร์โทรศัพท์", formAttendance:"คุณสะดวกมาร่วมงานหรือไม่ *", attendYes:"ยินดีเข้าร่วมงาน", attendNo:"ไม่สะดวกเข้าร่วมงาน", formGuests:"จำนวนผู้เข้าร่วม (รวมตัวคุณ)", formNote:"อวยพรถึงบ่าวสาว *", submitRsvp:"ส่งคำตอบ RSVP", rsvpFootnote:"แบบฟอร์มนี้เป็นตัวอย่างหน้าตาใน Phase 1 จะเชื่อมต่อ Google Sheets ในขั้นตอนถัดไป",
      giftEyebrow:"ข้อความเล็ก ๆ จากเรา", giftTitle:"สำหรับท่านที่ประสงค์จะฝากของขวัญแสดงความยินดี", giftLead:"หากต้องการมอบของขวัญ สามารถทำได้ที่นี่", qrPlaceholder:"QR CODE\nเร็ว ๆ นี้", giftBankLabel:"ข้อมูลบัญชีธนาคาร", accountNameLabel:"ชื่อบัญชี:", accountNumberLabel:"เลขที่บัญชี:", copyAccount:"คัดลอกเลขบัญชี", slipTitle:"ส่งหลักฐานการโอน", slipDesc:"ระบบแนบสลิปจะเปิดให้ใช้งานใน Phase ถัดไป", uploadSlip:"แนบสลิป · เร็ว ๆ นี้",
      closingEyebrow:"ด้วยรักจากเราทั้งสอง", closingTitle:"แล้วพบกันในวันสำคัญนะ"
    }
  };

  let currentLanguage = "en";
  const languageSwitch = $("#languageSwitch");
  function setLanguage(language) {
    currentLanguage = language;
    document.documentElement.lang = language;
    document.body.setAttribute("lang", language);
    $$("[data-i18n]").forEach(element => {
      const key = element.dataset.i18n;
      if (translations[language][key] !== undefined) {
        // Preserve nested strong element in RSVP deadline sentence.
        if (key === "rsvpLead") {
          const deadline = element.querySelector("[data-config='rsvpDeadline']");
          element.textContent = translations[language][key];
          if (deadline) {
            const strong = document.createElement("strong");
            strong.dataset.config = "rsvpDeadline";
            strong.textContent = config.rsvpDeadline || "1 December 2026";
            element.appendChild(strong);
            element.append(document.createTextNode(language === "th" ? " ด้วยนะ" : "."));
          }
        } else {
          element.textContent = translations[language][key];
        }
      }
    });
    languageSwitch.textContent = language === "en" ? "EN / TH" : "TH / EN";
  }
  languageSwitch?.addEventListener("click", () => setLanguage(currentLanguage === "en" ? "th" : "en"));

  // Countdown
  function updateCountdown() {
    const target = new Date(config.weddingDate || "2026-12-20T09:00:00+07:00").getTime();
    const distance = target - Date.now();
    if (Number.isNaN(target)) return;
    if (distance <= 0) {
      ["days","hours","minutes","seconds"].forEach(id => $("#" + id).textContent = "00");
      $(".count-note").textContent = currentLanguage === "th" ? "วันนี้คือวันพิเศษของเราแล้ว!" : "Today is our special day!";
      return;
    }
    const values = {
      days: Math.floor(distance / 86400000),
      hours: Math.floor((distance % 86400000) / 3600000),
      minutes: Math.floor((distance % 3600000) / 60000),
      seconds: Math.floor((distance % 60000) / 1000)
    };
    Object.entries(values).forEach(([id, value]) => $("#" + id).textContent = String(value).padStart(2, "0"));
  }
  updateCountdown();
  setInterval(updateCountdown, 1000);

  // Reveal on scroll
  const revealElements = $$(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealElements.forEach(element => observer.observe(element));
  } else {
    revealElements.forEach(element => element.classList.add("is-visible"));
  }

//   // RSVP visual-only preview; backend connection is intentionally not active in Phase 1.
//   const rsvpForm = $("#rsvpForm");
//   const attendanceInputs = $$("input[name='attendance']");
//   const guestCountField = $("#guestCountField");
//   attendanceInputs.forEach(input => input.addEventListener("change", () => {
//     guestCountField.hidden = $('input[name="attendance"]:checked').value === "NO";
//   }));
//   rsvpForm?.addEventListener("submit", event => {
//     event.preventDefault();
//     if (!rsvpForm.reportValidity()) return;
//     const status = $("#rsvpStatus");
//     status.textContent = currentLanguage === "th"
//       ? "ขอบคุณสำหรับการตอบรับ! ระบบบันทึกข้อมูลจะเปิดใช้งานใน Phase ถัดไป"
//       : "Thank you! RSVP submission will be connected in the next phase.";
//     showToast(currentLanguage === "th" ? "ตัวอย่างแบบฟอร์ม — ยังไม่ได้บันทึกข้อมูล" : "Preview only — your response was not saved.");
//   });

//   const attendanceRadios = document.querySelectorAll(
//   'input[name="attendance"]'
// );


  // Copy bank account number
  $("#copyAccount")?.addEventListener("click", async () => {
    const account = String(config.accountNumber || "").trim();
    if (!account || account.includes("000-0-00000-0")) {
      showToast(currentLanguage === "th" ? "กรุณาตั้งค่าเลขบัญชีใน config.js ก่อน" : "Please set the account number in config.js first.");
      return;
    }
    try {
      await navigator.clipboard.writeText(account);
      showToast(currentLanguage === "th" ? "คัดลอกเลขบัญชีแล้ว" : "Account number copied!");
    } catch {
      showToast(currentLanguage === "th" ? "ไม่สามารถคัดลอกได้" : "Could not copy. Please copy manually.");
    }
  });

  let toastTimer;
  function showToast(message) {
    const toast = $("#toast");
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2800);
  }

  const giftRevealButton = document.getElementById('giftRevealButton');
const giftDetails = document.getElementById('giftDetails');

if (giftRevealButton && giftDetails) {
  giftRevealButton.addEventListener('click', () => {
    const isHidden = giftDetails.hidden;

    giftDetails.hidden = !isHidden;

    giftRevealButton.setAttribute('aria-expanded', String(isHidden));

    giftRevealButton.innerHTML = isHidden
      ? '💝 ซ่อนรายละเอียดของขวัญ'
      : '🎁 ให้ของขวัญ (Send a Gift)';

    if (isHidden) {
      setTimeout(() => {
        giftDetails.scrollIntoView({
          behavior: 'smooth',
          block: 'center'
        });
      }, 100);
    }
  });
}


  // Start in English; visitors can switch to Thai.
  setLanguage("th");
})();
