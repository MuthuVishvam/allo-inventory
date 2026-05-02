export default function InventoryCard({ item }) {
  return (
    <div style={{
      border: "1px solid #ddd",
      padding: 12,
      margin: 10,
      borderRadius: 8
    }}>
      <h3>{item.product.name}</h3>
      <p>🏥 {item.warehouse.name}</p>
      <p>📦 Total: {item.totalStock}</p>
      <p>🔒 Reserved: {item.reservedStock}</p>
    </div>
  )
}