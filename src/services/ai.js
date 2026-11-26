
import { getAI, getGenerativeModel, GoogleAIBackend } from 'firebase/ai'
import { firebaseApp } from './firebase'

let modelInstance

function getAssistantModel() {
  if (modelInstance) return modelInstance

  const ai = getAI(firebaseApp, { backend: new GoogleAIBackend() })

  modelInstance = getGenerativeModel(ai, {
    model: 'gemini-3.5-flash-lite',
    generationConfig: {
      responseMimeType: 'application/json',
    },
  })

  return modelInstance
}

export async function askGameAssistant(question, games = []) {
  const requiredConfig = [
    import.meta.env.VITE_FIREBASE_API_KEY,
    import.meta.env.VITE_FIREBASE_PROJECT_ID,
    import.meta.env.VITE_FIREBASE_APP_ID,
  ]

  if (requiredConfig.some((value) => !value)) {
    throw new Error(
      'Falta configurar Firebase. Revisá las variables VITE_FIREBASE_* del archivo .env y reiniciá npm run dev.',
    )
  }

  const context = games
    .filter((game) => game.gameID)
    .map((game) => ({
      id: String(game.gameID),
      title: game.title || game.external || 'Juego sin título',
      price: game.salePrice || game.cheapest || 'No informado',
    }))

  const prompt = `Sos GameBot, el asistente de GamerZone.

Recomendá videojuegos según el pedido del usuario.

Usá exclusivamente los videojuegos del catálogo.
No inventes títulos, precios, géneros ni características.
Elegí únicamente juegos cuyos identificadores estén en el catálogo.
Si no encontrás coincidencias, explicalo y devolvé una lista vacía.
Respondé en español, de forma breve y clara.

Devolvé exclusivamente un JSON con esta estructura:
{
  "answer": "Tu respuesta para el usuario",
  "gameIds": ["identificador1", "identificador2"]
}

En gameIds colocá los identificadores exactos de los juegos que recomendás.
No incluyas identificadores que no existan en el catálogo.

Catálogo:
${JSON.stringify(context)}

Pedido del usuario:
${question}`

  try {
    const result = await getAssistantModel().generateContent(prompt)
    const response = JSON.parse(result.response.text())

    const recommendedIds = Array.isArray(response.gameIds)
      ? response.gameIds.map(String)
      : []

    const recommendedGames = games.filter((game) =>
      recommendedIds.includes(String(game.gameID)),
    )

    return {
      answer: response.answer || 'No se pudo generar una respuesta.',
      games: recommendedGames,
    }
  } catch (error) {
    const message = String(error?.message || '').toLowerCase()

    if (
      message.includes('quota') ||
      message.includes('429') ||
      message.includes('resource_exhausted')
    ) {
      throw new Error(
        'Se alcanzó el límite de uso gratuito de Gemini. Esperá un momento y volvé a intentarlo.',
      )
    }

    if (message.includes('app check')) {
      throw new Error(`Error de App Check: ${error?.message || 'revisá la configuración de Firebase.'}`)
    }

    if (message.includes('403') || message.includes('permission')) {
      throw new Error(`Firebase rechazó la solicitud. Revisá los permisos de Firebase AI Logic: ${error?.message || 'acceso denegado.'}`)
    }

    throw new Error(`No se pudo conectar con G-Zone: ${error?.message || 'error desconocido'}`)
  }
}
