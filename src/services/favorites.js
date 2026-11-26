const KEY = 'gamezoneFavoritos'

export function readFavorites() {
  try { return JSON.parse(localStorage.getItem(KEY)) || [] }
  catch { return [] }
}
export function isFavorite(id) {
  return readFavorites().some(game => String(game.gameID) === String(id))
}
export function addFavorite(game) {
  const items = readFavorites()
  if (!items.some(item => String(item.gameID) === String(game.gameID))) {
    items.push(game)
    localStorage.setItem(KEY, JSON.stringify(items))
    window.dispatchEvent(new Event('favorites-updated'))
  }
  return items
}
export function removeFavorite(id) {
  const items = readFavorites().filter(game => String(game.gameID) !== String(id))
  localStorage.setItem(KEY, JSON.stringify(items))
  window.dispatchEvent(new Event('favorites-updated'))
  return items
}
