const BASE_URL = "http://localhost:3000"

// 1. Get inventory
export const getInventory = async () => {
  const res = await fetch(`${BASE_URL}/inventory`)
  if (!res.ok) throw res
  return res.json()
}

// 2. Create reservation
export const createReservation = async (data) => {
  const res = await fetch("http://localhost:3000/reservation", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(data)
  })

  const responseData = await res.json()

  if (!res.ok) {
    // IMPORTANT: pass backend error properly
    throw {
      status: res.status,
      message: responseData.error || "Something went wrong"
    }
  }

  return responseData
}

// 3. Confirm reservation
export const confirmReservation = async (id) => {
  const res = await fetch(`${BASE_URL}/reservation/confirm/${id}`, {
    method: "POST"
  })

  if (!res.ok) throw res
  return res.json()
}

// 4. Cancel reservation
export const cancelReservation = async (id) => {
  const res = await fetch(`${BASE_URL}/reservation/cancel/${id}`, {
    method: "POST"
  })

  if (!res.ok) throw res
  return res.json()
}

// 5. Get single reservation (for next step)
//export const getReservation = async (id) => {
  //const res = await fetch(`${BASE_URL}/reservation/${id}`)
  //if (!res.ok) throw res
  //return res.json()
//}
export const getReservation = async (id) => {
  const res = await fetch(`http://localhost:3000/reservation/${id}`)

  if (!res.ok) {
    throw new Error("Reservation not found")
  }

  return res.json()
}