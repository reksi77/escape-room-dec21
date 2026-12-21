// inventory.js — what the keeper left lying around, and the bar that holds
// it. Items are picked up in the room, selected here, used back in the room.

export const ITEMS = {
  crank:   { icon: "⚙️", name: "Crank handle", blurb: "A heavy brass crank. Its square socket matches the tide lever's bare shaft." },
  key:     { icon: "🗝️", name: "Brass key",    blurb: "The keeper's key, green with salt. It swam up to you on its cork float." },
  logbook: { icon: "📖", name: "Tide logbook", blurb: "“Keypad: the hour the clock died, then count the gulls. Dial: follow the three bright stars.”" },
  lamp:    { icon: "🏮", name: "Oil lamp",     blurb: "Still warm. Its light makes carved letters and painted stars stand out." },
  bottle:  { icon: "🍾", name: "Bottle note",  blurb: "“When the sea stands high in this room, my key swims up to meet you. — E. Vane, keeper”" },
};

const SLOT_COUNT = 6;

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function giveItem(state, id) {
  if (!hasItem(state, id)) state.inventory.push(id);
}

export function renderInventory(state, container, onSelect) {
  container.innerHTML = "";
  for (let i = 0; i < SLOT_COUNT; i++) {
    const id = state.inventory[i];
    const slot = document.createElement("div");
    slot.className = "slot" + (id ? " filled" : "") + (id && state.selectedItem === id ? " selected" : "");
    if (id) {
      slot.innerHTML = `<span class="icon">${ITEMS[id].icon}</span><span>${ITEMS[id].name}</span>`;
      slot.title = ITEMS[id].blurb;
      slot.addEventListener("click", () => onSelect(id));
    } else {
      slot.innerHTML = `<span class="icon">·</span><span>empty</span>`;
    }
    container.appendChild(slot);
  }
}
