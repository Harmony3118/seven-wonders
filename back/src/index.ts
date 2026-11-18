import express from 'express'
import cors from 'cors'
import gameRouter from './routes/gameRoute'
import playerRouter from './routes/playerRoute'

const app = express()
app.use(cors())
app.use(express.json())

app.get('/health', (_req, res) => {
  res.json({ ok: true })
})

app.use('/game', gameRouter)
app.use('/game', playerRouter)

const PORT = 3000
app.listen(PORT, () => {
  console.log(`Serveur démarré sur http://localhost:${PORT}`)
})
