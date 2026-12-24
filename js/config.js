// Everything about the business that you may need to change is in this file.
const CONFIG = {
  // WhatsApp number with country code and digits only, for example "96170123456".
  // While it is empty, WhatsApp opens and lets you choose who gets the message.
  whatsapp: "",

  // Lebanese pounds for one US dollar. Check the current rate before going live.
  lbpRate: 89500,

  // Opening hours, one entry per day. 0 is Sunday and 6 is Saturday.
  // Keep these the same as the hours written in the HTML pages.
  hours: {
    0: ["07:00", "14:00"],
    1: ["06:00", "15:00"],
    2: ["06:00", "15:00"],
    3: ["06:00", "15:00"],
    4: ["06:00", "15:00"],
    5: ["06:00", "15:00"],
    6: ["06:00", "15:00"],
  },
};
