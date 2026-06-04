# How to View and Manage the UA Project Database

The UA system uses **MongoDB** as its database. The default database name is **`ua_inventory`**. You can view and manage it in two ways: inside the app (read-only) and with MongoDB Compass (full management).

---

## 1. In-App Database Browser (Read-Only)

**Who:** Admin users only.

**How:**
1. Log in as an **Admin**.
2. In the sidebar, click **Database** (🗄️).
3. Use the **Collection** dropdown to pick a collection.
4. Browse the table (paginated). Click **View JSON** on any row to see the full document.

**What you see:**
- **Users** – system users (passwords are never shown).
- **Products** – product catalog and variants.
- **Orders** – orders and line items.
- **Inventory** – stock per product/variant.
- **Inventory Movements** – stock change history.
- **Audit Logs** – audit trail entries.

This is **read-only**: you can view data but not edit or delete it here.

---

## 2. MongoDB Compass (Full View & Management)

For full control (run queries, edit/delete documents, create indexes), use **MongoDB Compass**, the official GUI for MongoDB.

### Install MongoDB Compass

1. Download: [https://www.mongodb.com/try/download/compass](https://www.mongodb.com/try/download/compass)
2. Install and open Compass.

### Connect to Your Database

1. **If MongoDB runs on your machine (localhost):**
   - Connection string: `mongodb://localhost:27017`
   - In Compass, paste that into the connection field and click **Connect**.
   - In the left sidebar, open the database **`ua_inventory`**.

2. **If you use MongoDB Atlas (cloud):**
   - In the Atlas dashboard, open your cluster and click **Connect** → **Connect using MongoDB Compass**.
   - Copy the connection string (e.g. `mongodb+srv://user:password@cluster.xxxxx.mongodb.net/`).
   - Paste it into Compass and connect. Then select the database that holds your app data (e.g. `ua_inventory` if you set it in `MONGODB_URI`).

3. **If the backend uses a custom URI:**
   - Check the backend `.env` (or `BACKEND/.env`). The variable is **`MONGODB_URI`**.
   - Use that same URI in Compass (replace the database name at the end if you want to open a different one).

### Navigate in Compass

- **Left sidebar:** Lists **Databases** → inside each, **Collections** (e.g. `users`, `products`, `orders`).
- **Click a collection** (e.g. `users`): the main area shows the list of documents.
- **Documents:** Each row is one document (JSON). You can:
  - **Filter:** Use the **Filter** bar (e.g. `{ "role": "ADMIN" }`).
  - **View/Edit:** Click a document to open it and edit fields (then **Update**).
  - **Add document:** **ADD DATA** → **Insert Document**.
  - **Delete:** Open the document and use the delete option.

### Main collections in `ua_inventory`

| Collection             | Purpose                                      |
|------------------------|----------------------------------------------|
| `users`                | Login accounts (Admin/Staff).                |
| `products`             | Products and their variants (size, color…).  |
| `orders`               | Orders, items, status, totals.               |
| `inventories`          | Current stock per product/variant.          |
| `inventorymovements`   | History of stock in/out.                    |
| `auditlogs`            | Audit trail (who did what, when).           |

### Quick tips

- **Backup:** In Compass you can export a collection (e.g. to JSON). Back up the whole database using `mongodump` (command-line) or Atlas backups if you use Atlas.
- **Don’t change `_id`** when editing; it’s the document’s unique key.
- **Users:** The app stores a hash in `passwordHash`; never edit that by hand. Create/change users through the app or by running a small script that hashes the password.

---

## 3. Making Sure the Database Is Running

- **Local MongoDB:**  
  - Windows: run `mongod` or start the “MongoDB Server” service.  
  - Mac: `brew services start mongodb-community` (if installed via Homebrew).
- **MongoDB Atlas:** No local install; the backend connects using `MONGODB_URI` in `.env`.

Backend env (e.g. `BACKEND/.env`):

```env
MONGODB_URI=mongodb://localhost:27017/ua_inventory
PORT=5000
JWT_SECRET=your-secret
```

Copy from `BACKEND/.env.example` if you don’t have a `.env` yet.

---

## Summary

| Goal                    | Where to go                          |
|-------------------------|--------------------------------------|
| Quick read-only browse  | App → **Database** (Admin only).    |
| Run queries, edit, manage | **MongoDB Compass** → connect → `ua_inventory` → pick collection. |
| Change connection DB    | Edit `MONGODB_URI` in `BACKEND/.env`. |
