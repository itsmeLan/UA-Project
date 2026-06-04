# UA Inventory System - Quick Flow Guide

## System Flow Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                     SYSTEM STARTUP                               │
│  1. Login with Admin Credentials                                │
│  2. Dashboard appears with overview                             │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                  SETUP PHASE (One-Time)                         │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Step 1: Create Products                                 │  │
│  │  • Go to Products Page                                    │  │
│  │  • Add Product Info (Name, SKU, Description)             │  │
│  │  • Add Variants (Size, Color, Price)                     │  │
│  │  • Save Product                                           │  │
│  └──────────────────────────────────────────────────────────┘  │
│                              │                                   │
│                              ▼                                   │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Step 2: Set Initial Inventory                           │  │
│  │  • Go to Inventory Page                                   │  │
│  │  • Click "Adjust Stock" for each variant                 │  │
│  │  • Select "Stock In (Add)"                               │  │
│  │  • Enter initial quantity                                │  │
│  │  • Set reorder level                                     │  │
│  │  • Save                                                  │  │
│  └──────────────────────────────────────────────────────────┘  │
│                              │                                   │
│                              ▼                                   │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Step 3: Create Users (Optional)                         │  │
│  │  • Go to Users Page (Admin Only)                         │  │
│  │  • Create Staff accounts                                 │  │
│  │  • Assign appropriate roles                              │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                 DAILY OPERATIONS FLOW                            │
│                                                                 │
│  ┌──────────────┐      ┌──────────────┐      ┌──────────────┐ │
│  │   Dashboard  │◄─────┤   Orders     │◄─────┤  Inventory   │ │
│  │  (Overview)  │      │  (Sales)     │      │  (Stock)     │ │
│  └──────────────┘      └──────────────┘      └──────────────┘ │
│         │                    │                    │            │
│         └────────────────────┼────────────────────┘            │
│                              │                                  │
│                              ▼                                  │
│                    ┌──────────────────┐                        │
│                    │  Products Page   │                        │
│                    │  (Catalog Mgmt)  │                        │
│                    └──────────────────┘                        │
└─────────────────────────────────────────────────────────────────┘
```

---

## Main Processes

### 1. PRODUCT LIFECYCLE
```
Create Product → Add Variants → Set Initial Stock → Monitor Stock → Restock as Needed
```

### 2. ORDER PROCESSING
```
Create Order → Add Items → Stock Auto-Deducted → Update Status → Fulfill Order
     ↓
  (PENDING → PAID → FULFILLED)
```

### 3. INVENTORY MANAGEMENT
```
View Stock → Identify Low Stock → Adjust Stock → Track Movements → Maintain Levels
```

---

## Key User Journeys

### Journey 1: New Product Setup
```
1. Products → Create Product
2. Enter product details
3. Add all variants (sizes/colors)
4. Save product
5. Inventory → Adjust Stock
6. Add initial stock for each variant
7. Set reorder levels
```

### Journey 2: Customer Sale
```
1. Orders → Create Order
2. Select channel
3. Add customer info (optional)
4. Select product & variant
5. Enter quantity
6. Add to order
7. Review total
8. Create order (stock auto-deducted)
9. Update status: PENDING → PAID → FULFILLED
```

### Journey 3: Inventory Replenishment
```
1. Dashboard → Check Low Stock Items
2. Inventory → Find item
3. Click Adjust Stock
4. Select "Stock In (Add)"
5. Enter quantity
6. Add reason: "Restock"
7. Save
```

### Journey 4: Daily Monitoring
```
1. Login → Dashboard
2. Review today's metrics:
   - Orders count
   - Sales amount
   - Low stock alerts
3. Check Recent Orders
4. Update order statuses
5. Review Inventory for low stock
```

---

## Module Relationships

```
PRODUCTS
  │
  ├── Creates inventory records automatically
  │
  └── Used in ORDERS
       │
       └── Auto-adjusts INVENTORY
            │
            └── Reflected in DASHBOARD
```

---

## Access Control

```
ADMIN
├── Full access to all modules
├── Can create/edit products
├── Can adjust inventory
├── Can manage users
└── Can view all reports

STAFF
├── Can view products
├── Can view inventory
├── Can create orders
└── Can update order statuses
```

---

## Status Flow

### Order Status Progression
```
PENDING → PAID → FULFILLED
    │
    └── CANCELLED (can occur at any stage)
```

### Product Status
```
ACTIVE → Used in orders, visible in catalog
ARCHIVED → Hidden from new orders, kept for history
```

### User Status
```
ACTIVE → Can log in and use system
INACTIVE → Cannot access system
```

---

## Quick Actions Reference

| Action | Location | Permission |
|--------|----------|------------|
| Create Product | Products → + Create Product | Admin |
| Adjust Stock | Inventory → Adjust Stock | Admin |
| Create Order | Orders → + Create Order | All |
| View Dashboard | Dashboard (Home) | All |
| Manage Users | Users | Admin |
| Update Order Status | Orders → View Order | All |

---

## Common Scenarios

### Scenario 1: New Item Arrives
1. Inventory → Adjust Stock
2. Select variant
3. Stock In (Add)
4. Enter quantity
5. Reason: "New shipment"
6. Save

### Scenario 2: Customer Purchase
1. Orders → Create Order
2. Add items
3. Create order
4. Status: PAID (when payment received)
5. Status: FULFILLED (when shipped/delivered)

### Scenario 3: Item Damaged/Lost
1. Inventory → Adjust Stock
2. Select variant
3. Stock Out (Remove)
4. Enter quantity
5. Reason: "Damaged" or "Lost"
6. Save

### Scenario 4: Price Change
1. Products → Edit Product
2. Update variant price
3. Save
4. New orders use updated price

---

**Tip:** Always start your day by checking the Dashboard for low stock alerts and pending orders!

