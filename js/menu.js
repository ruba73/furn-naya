// Menu page: filter and search the menu, build an order, send it on WhatsApp.

const CATEGORIES = [
  { id: "all", label: t("All", "الكل") },
  { id: "manakish", label: t("Manakish", "مناقيش") },
  { id: "pastries", label: t("Pastries", "معجّنات") },
  { id: "sweets", label: t("Sweets", "حلويات") },
  { id: "drinks", label: t("Drinks", "مشروبات") },
];
const STORAGE_KEY = "furn-naya-order";
const MAX_QUANTITY = 50;

const filtersElement = document.querySelector("#filters");
const searchElement = document.querySelector("#search");
const itemsElement = document.querySelector("#items");
const noResultsElement = document.querySelector("#no-results");
const orderListElement = document.querySelector("#order-list");
const orderEmptyElement = document.querySelector("#order-empty");
const orderSummaryElement = document.querySelector("#order-summary");
const totalElement = document.querySelector("#total");
const totalLbpElement = document.querySelector("#total-lbp");
const sendElement = document.querySelector("#send");
const orderBarElement = document.querySelector("#order-bar");
const announceElement = document.querySelector("#announce");

let activeCategory = "all";
let order = loadOrder(); // for example { zaatar: 2, tea: 1 }

// ---------- Helpers ----------

// Creates an element. Using textContent means text can never run as HTML.
function create(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

const nameOf = (item) => item[LANG][0];
const descriptionOf = (item) => item[LANG][1];
const usd = (amount) => `$${amount.toFixed(2)}`;

function lbp(amount) {
  const pounds = Math.round((amount * CONFIG.lbpRate) / 1000) * 1000;
  return `${pounds.toLocaleString("en-US")} ${t("LBP", "ل.ل.")}`;
}

// Lets a search for "منقوشه" or "سماق" match "منقوشة" and "سمّاق".
function normalise(text) {
  return text
    .toLowerCase()
    .replace(/[\u064B-\u0652]/g, "") // Arabic vowel marks
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي");
}

// ---------- Saving the order in this browser ----------

function loadOrder() {
  const clean = {};
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
    // Keep only items that are still on the menu, with a sensible quantity.
    for (const item of MENU) {
      const quantity = saved[item.id];
      if (Number.isInteger(quantity) && quantity > 0) clean[item.id] = Math.min(quantity, MAX_QUANTITY);
    }
  } catch {
    // Storage is blocked or damaged, so start with an empty order.
  }
  return clean;
}

function saveOrder() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(order));
  } catch {
    // The order still works, but it is lost when the page closes.
  }
}

function changeQuantity(item, difference) {
  const quantity = Math.min((order[item.id] || 0) + difference, MAX_QUANTITY);
  if (quantity > 0) order[item.id] = quantity;
  else delete order[item.id];
  saveOrder();
  renderOrder();
  announceElement.textContent = t(`${nameOf(item)}: ${Math.max(quantity, 0)} in your order`, `${nameOf(item)}: ${Math.max(quantity, 0)} في طلبك`);
}

// ---------- Drawing the page ----------

function renderFilters() {
  for (const category of CATEGORIES) {
    const button = create("button", "", category.label);
    button.type = "button";
    button.setAttribute("aria-pressed", String(category.id === activeCategory));
    button.addEventListener("click", () => {
      activeCategory = category.id;
      for (const other of filtersElement.children) {
        other.setAttribute("aria-pressed", String(other === button));
      }
      renderItems();
    });
    filtersElement.append(button);
  }
}

function renderItems() {
  const words = normalise(searchElement.value.trim());
  const visible = MENU.filter((item) => {
    const inCategory = activeCategory === "all" || item.category === activeCategory;
    // Search both languages, so "cheese" also works on the Arabic page.
    const text = normalise([...item.en, ...item.ar].join(" "));
    return inCategory && text.includes(words);
  });
  itemsElement.replaceChildren(...visible.map(createItem));
  noResultsElement.hidden = visible.length > 0;
}

function createItem(item) {
  const row = create("li", "item");

  const image = create("img");
  image.src = `${document.documentElement.dataset.root}images/${item.image}`;
  image.alt = "";
  image.width = 92;
  image.height = 92;

  const text = create("div");
  const price = create("p", "price");
  price.append(create("bdi", "", usd(item.price)), create("small", "", lbp(item.price)));
  text.append(create("h3", "", nameOf(item)), create("p", "", descriptionOf(item)), price);

  const add = create("button", "add", t("Add", "أضف"));
  add.type = "button";
  add.setAttribute("aria-label", t(`Add ${nameOf(item)}`, `أضف ${nameOf(item)}`));
  add.addEventListener("click", () => changeQuantity(item, 1));

  row.append(image, text, add);
  return row;
}

function renderOrder() {
  const lines = MENU.filter((item) => order[item.id]);
  const total = lines.reduce((sum, item) => sum + item.price * order[item.id], 0);
  const count = lines.reduce((sum, item) => sum + order[item.id], 0);

  // Remember which button had the focus, because the list is drawn again.
  const focusedKey = document.activeElement?.dataset?.key;
  orderListElement.replaceChildren(...lines.map(createOrderLine));
  if (focusedKey) {
    const sameButton = orderListElement.querySelector(`[data-key="${focusedKey}"]`);
    (sameButton || searchElement).focus({ preventScroll: true });
  }

  orderEmptyElement.hidden = count > 0;
  orderSummaryElement.hidden = count === 0;
  orderBarElement.hidden = count === 0;
  totalElement.textContent = usd(total);
  totalLbpElement.textContent = lbp(total);
  sendElement.href = whatsappLink(orderMessage(lines, total));
  orderBarElement.replaceChildren(create("span", "", t(`Your order (${count})`, `طلبك (${count})`)), create("bdi", "", usd(total)));
}

function createOrderLine(item) {
  const line = create("li");
  const quantity = create("div", "qty");
  const button = (symbol, difference, label) => {
    const element = create("button", "", symbol);
    element.type = "button";
    element.dataset.key = `${item.id}${difference}`;
    element.setAttribute("aria-label", label);
    element.addEventListener("click", () => changeQuantity(item, difference));
    return element;
  };
  quantity.append(
    button("−", -1, t(`Remove one ${nameOf(item)}`, `أزل واحدة من ${nameOf(item)}`)),
    create("span", "", String(order[item.id])),
    button("+", 1, t(`Add one ${nameOf(item)}`, `أضف واحدة من ${nameOf(item)}`)),
  );
  line.append(create("span", "", nameOf(item)), quantity);
  return line;
}

function orderMessage(lines, total) {
  return [
    t("Hello Furn Naya, I would like to order:", "مرحباً فرن نايا، أودّ أن أطلب:"),
    ...lines.map((item) => `${order[item.id]} × ${nameOf(item)}`),
    `${t("Total", "المجموع")}: ${usd(total)} (${lbp(total)})`,
  ].join("\n");
}

searchElement.addEventListener("input", renderItems);
renderFilters();
renderItems();
renderOrder();
