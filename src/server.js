import express from "express"
import cors from "cors"
import bodyParser from "body-parser"

import { reservationRouter } from "./routes/reservationRoutes.js"
import { inventoryRouter } from "./routes/inventoryRoutes.js"
import { expireReservations } from "./utils/expireReservations.js"

const app = express()

app.use(cors())
app.use(bodyParser.json())

// Routes
app.use("/reservation", reservationRouter)
app.use("/inventory", inventoryRouter)

// Auto expiry job (background cleanup)
setInterval(async () => {
  try {
    await expireReservations()
    console.log("Expired reservations cleaned")
  } catch (err) {
    console.log("Expiry job error:", err.message)
  }
}, 30000)

// Start server
app.listen(3000, () => {
  console.log("Server running on http://localhost:3000")
})