# 🏥 Allo Inventory Reservation System

A full-stack inventory reservation system inspired by real-world healthcare and e-commerce workflows.
This project demonstrates how stock can be reserved, confirmed, or released with proper concurrency handling and expiry logic.

---

## 🚀 Features

* 📦 View products and warehouse-wise inventory
* 🔒 Reserve stock (temporary lock with expiry)
* ⏳ Live countdown timer for reservation expiry
* ✅ Confirm reservation (final purchase)
* ❌ Cancel reservation (release stock)
* 🔄 Auto-release expired reservations
* ⚠️ Proper error handling (409: insufficient stock, 410: expired reservation)
* 🔔 Toast notifications for better UX
* 📊 Clean dashboard UI with status badges

---

## 🛠 Tech Stack

**Frontend**

* Next.js (Pages Router)
* React
* Tailwind CSS

**Backend**

* Node.js + Express
* Prisma ORM

**Database**

* PostgreSQL (Supabase)

---

## 📂 Project Structure

```
allo-inventory/
├── pages/                 # Frontend (Next.js)
│   ├── index.js           # Dashboard
│   └── reservation/[id].js # Reservation page
│
├── src/
│   ├── routes/            # Express routes
│   ├── utils/             # Background jobs (expiry)
│   └── server.js          # Backend server
│
├── prisma/
│   └── schema.prisma      # Database schema
│
├── lib/
│   └── api.js             # Frontend API calls
```

---

## ⚙️ Setup Instructions

### 1️⃣ Clone the repository

```
git clone https://github.com/your-username/allo-inventory.git
cd allo-inventory
```

---

### 2️⃣ Install dependencies

```
npm install
```

---

### 3️⃣ Setup environment variables

Create a `.env` file:

```
DATABASE_URL=your_postgresql_connection_string
```

👉 Use Supabase / Neon / Railway for hosted PostgreSQL

---

### 4️⃣ Run database migrations

```
npx prisma migrate dev
```

---

### 5️⃣ Seed sample data

```
node seed.js
```

---

### 6️⃣ Run backend server

```
npm run server
```

---

### 7️⃣ Run frontend

```
npm run dev
```

👉 Open: http://localhost:3000

---

## 🔄 Reservation Flow

1. User selects a product and clicks **Reserve**
2. System:

   * Checks available stock
   * Creates a reservation (PENDING)
   * Locks stock (reservedStock++)
3. Reservation expires after 10 minutes if not confirmed
4. User can:

   * ✅ Confirm → status becomes CONFIRMED
   * ❌ Cancel → stock is released
5. Expired reservations are automatically cleaned up

---

## ⏳ Reservation Expiry Strategy

Implemented using:

* Background interval job (`setInterval`)
* Runs every minute
* Finds expired reservations
* Releases reserved stock
* Updates status

👉 In production, this can be replaced with:

* Vercel Cron Jobs
* Queue workers (BullMQ, RabbitMQ)

---

## ⚠️ Error Handling

| Status Code | Meaning             |
| ----------- | ------------------- |
| 400         | Invalid request     |
| 404         | Resource not found  |
| 409         | Not enough stock    |
| 410         | Reservation expired |

All errors are properly shown in UI using toast notifications.

---

## 🌟 Bonus (Optional Improvements)

* Idempotency-Key support for safe retries
* Redis for distributed locking
* API rate limiting
* Authentication layer
* Deployment on Vercel + Supabase

---

## 📸 Screenshots (Add later)

* Dashboard page
* Reservation checkout page
* Countdown timer
* Status badges

---

## 🧠 Key Learnings

* Inventory consistency handling
* Reservation pattern design
* Backend + frontend integration
* Error handling in real-world systems
* UX improvements with live updates

---

## 👨‍💻 Author

**Muthu Vishvam S**
GitHub: https://github.com/MuthuVishvam

---

## ⭐ If you like this project

Give it a star ⭐ and feel free to fork!

---
