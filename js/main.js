// Shared by every page: language helpers, the WhatsApp link and "open now".

// The <html lang="..."> attribute decides the language of all generated text.
const LANG = document.documentElement.lang === "ar" ? "ar" : "en";

// Returns the English or Arabic text, depending on the page.
function t(english, arabic) {
  return LANG === "ar" ? arabic : english;
}

// Opens WhatsApp with the message already written. The visitor still presses send.
function whatsappLink(message) {
  return `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(message)}`;
}

// The current day and time in Beirut, wherever the visitor is.
function beirutNow() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Beirut",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const get = (type) => parts.find((part) => part.type === type).value;
  const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
  return { day, time: `${get("hour")}:${get("minute")}` };
}

// Times written as "HH:MM" sort alphabetically, so they can be compared as text.
function openingStatus({ day, time }) {
  const [opens, closes] = CONFIG.hours[day];
  if (time < opens) {
    return { open: false, text: t(`Closed now, opens at ${opens}`, `مغلق الآن، نفتح الساعة ${opens}`) };
  }
  if (time < closes) {
    return { open: true, text: t(`Open now until ${closes}`, `مفتوح الآن حتى الساعة ${closes}`) };
  }
  const nextOpens = CONFIG.hours[(day + 1) % 7][0];
  return { open: false, text: t(`Closed now, opens tomorrow at ${nextOpens}`, `مغلق الآن، نفتح غداً الساعة ${nextOpens}`) };
}

const statusElement = document.querySelector("#status");
if (statusElement) {
  const status = openingStatus(beirutNow());
  statusElement.textContent = status.text;
  statusElement.classList.toggle("open", status.open);
}
