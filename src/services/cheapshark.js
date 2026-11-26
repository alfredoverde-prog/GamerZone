const API = 'https://www.cheapshark.com/api/1.0'
const CACHE_KEY = 'gamezoneJuegosIniciales'

async function request(url) {
  const response = await fetch(url, { headers: { Accept: 'application/json' } })
  if (!response.ok) throw new Error(`La API respondió con el estado ${response.status}.`)
  return response.json()
}

export async function getFeaturedGames(force = false) {
  if (!force) {
    const cached = localStorage.getItem(CACHE_KEY)
    if (cached) {
      try { return JSON.parse(cached) } catch { localStorage.removeItem(CACHE_KEY) }
    }
  }
  const games = await request(`${API}/deals?pageSize=60&sortBy=DealRating&desc=1`)
  localStorage.setItem(CACHE_KEY, JSON.stringify(games))
  return games
}

export async function searchGames(term) {
  return request(`${API}/games?title=${encodeURIComponent(term)}&limit=60`)
}

export async function getGameDetail(id) {
  return request(`${API}/games?id=${encodeURIComponent(id)}`)
}
