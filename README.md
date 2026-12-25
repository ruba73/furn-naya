# Furn Naya

A bilingual (Arabic and English) website for an invented bakery in Batroun, Lebanon. Built with plain HTML, CSS and JavaScript, with no framework and no build step.

## Features

- Every page in English and Arabic, with a full right-to-left layout
- Menu with categories and a search that works in both languages
- Prices in US dollars and Lebanese pounds
- Order list that is saved in the browser and sent as a ready-written WhatsApp message
- Contact form with clear error messages, including support for Arabic digits
- "Open now" status that always uses Beirut time
- Works on phones, and with a keyboard

## Run it

Download the files and open `index.html` in a browser.

## Files

| File | What it does |
| --- | --- |
| `index.html`, `menu.html`, `contact.html` | English pages |
| `ar/` | The same pages in Arabic |
| `css/style.css` | All styles, with the colours at the top |
| `js/config.js` | WhatsApp number, exchange rate and opening hours |
| `js/menu-data.js` | Menu items, in both languages |
| `js/main.js` | Code shared by every page |
| `js/menu.js` | Menu filter, search and order |
| `js/contact.js` | Contact form checks |


#images 
<img width="1916" height="870" alt="image" src="https://github.com/user-attachments/assets/462ee966-4f9d-428c-8e7a-87604a30f287" />
<img width="1917" height="867" alt="image" src="https://github.com/user-attachments/assets/631f4302-f7cb-47bf-8e77-2cc056d8fcb9" />
<img width="1917" height="870" alt="image" src="https://github.com/user-attachments/assets/8e69a0e7-52be-44bd-90dd-24887fa00f03" />



## Known limits

- The bakery, prices and phone number are invented.
- `whatsapp` in `js/config.js` is empty, so WhatsApp asks who to send the message to.
- There is no server. Orders are messages, not records in a database.

## Credits

Font: [Alexandria](https://github.com/Gue3bara/Alexandria), under the SIL Open Font License (`fonts/OFL.txt`).
