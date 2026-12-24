// Contact page: check the form, then open WhatsApp with the message written.

const form = document.querySelector("#contact-form");
const sentElement = document.querySelector("#sent");

const RULES = {
  name: (value) => value.length >= 2 || t("Please write your name.", "الرجاء كتابة اسمك."),
  // Accepts numbers such as 70 123 456, 03 123 456 or +961 70 123 456.
  phone: (value) =>
    /^\+?\d{7,15}$/.test(value.replace(/[\s()-]/g, "")) ||
    t("Please write a phone number, for example 70 123 456.", "الرجاء كتابة رقم هاتف، مثلاً 70 123 456."),
  message: (value) => value.length >= 10 || t("Please write at least 10 characters.", "الرجاء كتابة 10 أحرف على الأقل."),
};

// Arabic keyboards can type ٠١٢٣ digits, so turn them into 0123.
const latinDigits = (text) => text.replace(/[٠-٩]/g, (digit) => "٠١٢٣٤٥٦٧٨٩".indexOf(digit));
const valueOf = (field) => latinDigits(form.elements[field].value.trim());

// Shows or clears the error under one field. Returns true when it is valid.
function check(field) {
  const result = RULES[field](valueOf(field));
  const valid = result === true;
  form.elements[field].setAttribute("aria-invalid", String(!valid));
  document.querySelector(`#${field}-error`).textContent = valid ? "" : result;
  return valid;
}

for (const field of Object.keys(RULES)) {
  // After a first mistake, update the error while the visitor fixes it.
  form.elements[field].addEventListener("input", () => {
    if (form.elements[field].getAttribute("aria-invalid") === "true") check(field);
  });
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const wrong = Object.keys(RULES).filter((field) => !check(field));
  if (wrong.length > 0) {
    sentElement.hidden = true;
    form.elements[wrong[0]].focus();
    return;
  }
  const message = [
    `${t("Name", "الاسم")}: ${valueOf("name")}`,
    `${t("Phone", "الهاتف")}: ${valueOf("phone")}`,
    valueOf("message"),
  ].join("\n");
  const link = whatsappLink(message);
  document.querySelector("#sent-link").href = link;
  sentElement.hidden = false;
  window.open(link, "_blank", "noopener");
});
