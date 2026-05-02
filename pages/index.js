import { useEffect, useState } from "react"
import { getInventory, createReservation } from "../lib/api"
import { useRouter } from "next/router"
import toast from "react-hot-toast"
export default function Home() {
  const [inventory, setInventory] = useState([])
  const [loading, setLoading] = useState(true)
  const [reserving, setReserving] = useState(null)
  const [error, setError] = useState("")
  const router = useRouter()
  const loadData = async () => {
    try {
      setLoading(true)
      const data = await getInventory()
      setInventory(data)
    } catch (err) {
      setError("Failed to load inventory")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleReserve = async (item) => {
    try {
      setError("")
      setReserving(item.id)

      const res = await createReservation({
  productId: item.productId,
  warehouseId: item.warehouseId,
  quantity: 1
})
toast.success("Reservation created!")

// 🔥 Navigate to checkout page
router.push(`/reservation/${res.reservation.id}`)

      await loadData()
    } catch (err) {
      toast.error(err.message || "Reservation failed")
    } finally {
      setReserving(null)
    }
  }

  if (loading) {
    return (
      <div className="p-10 text-center">
        Loading inventory...
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">

      <h1 className="text-3xl font-bold mb-6">
        📦 Allo Inventory Dashboard
      </h1>

      {error && (
        <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-xl">
          ⚠ {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

        {inventory.map((item) => {
          const available = item.totalStock - item.reservedStock

          return (
            <div
              key={item.id}
              className="bg-white p-5 rounded-xl shadow"
            >

              <h2 className="text-lg font-semibold">
                {item.product.name}
              </h2>

              <p className="text-sm text-gray-500">
                {item.warehouse.name}
              </p>

              <div className="mt-3 text-sm space-y-1">
                <p>Total: {item.totalStock}</p>
                <p>Reserved: {item.reservedStock}</p>
                <p>Available: {available}</p>
              </div>

              <button
                onClick={() => handleReserve(item)}
                disabled={reserving === item.id || available <= 0}
                className="mt-4 w-full bg-blue-600 text-white py-2 rounded-lg"
              >
                {reserving === item.id ? "Reserving..." : "Reserve"}
              </button>

            </div>
          )
        })}

      </div>
    </div>
  )
}