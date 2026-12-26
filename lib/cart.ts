import * as React from "react"

// The cart is saved in the buyer's browser as listing ids: "id1,id2".
const CART_KEY = "bechedaw-cart"
const CART_EVENT = "bechedaw-cart-change"

function readCart() {
  return localStorage.getItem(CART_KEY) ?? ""
}

function saveCart(ids: string[]) {
  localStorage.setItem(CART_KEY, ids.join(","))
  window.dispatchEvent(new Event(CART_EVENT))
}

// "storage" fires when another tab changes the cart, CART_EVENT when this tab does.
function watchCart(onChange: () => void) {
  window.addEventListener("storage", onChange)
  window.addEventListener(CART_EVENT, onChange)
  return () => {
    window.removeEventListener("storage", onChange)
    window.removeEventListener(CART_EVENT, onChange)
  }
}

function toIds(saved: string) {
  return saved ? saved.split(",") : []
}

// Every item is one of a kind, so the same id is never added twice.
export function addToCart(id: string) {
  saveCart([...new Set([...toIds(readCart()), id])])
}

export function removeFromCart(removed: string[]) {
  saveCart(toIds(readCart()).filter((id) => !removed.includes(id)))
}

// The listing ids in the cart. Updates the page when the cart changes.
export function useCart() {
  return toIds(React.useSyncExternalStore(watchCart, readCart, () => ""))
}
