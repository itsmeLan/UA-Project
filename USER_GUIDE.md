# UA Inventory Management System - User Guide

## System Overview

The UA Inventory Management System is a comprehensive inventory and order management solution designed to help businesses track products, manage stock levels, process orders, and monitor sales. The system supports multiple product variants (size, color, etc.) and provides real-time inventory tracking with automatic stock adjustments.

---

## Table of Contents

1. [Initial Setup](#initial-setup)
2. [User Roles & Permissions](#user-roles--permissions)
3. [System Modules](#system-modules)
4. [Step-by-Step Procedures](#step-by-step-procedures)
5. [Common Workflows](#common-workflows)
6. [Best Practices](#best-practices)

---

## Initial Setup

### 1. First-Time System Setup

**Step 1: Create Admin User**
- The system requires an initial admin user to be created via API
- Use the bootstrap endpoint: `POST /api/auth/bootstrap-admin`
- Provide: name, email, and password
- Example credentials:
  - Email: `admin@ua-inventory.com`
  - Password: `admin123` (change after first login)

**Step 2: Access the System**
- Navigate to the login page
- Enter admin credentials
- You'll be redirected to the Dashboard upon successful login

**Step 3: Create Additional Users (Admin Only)**
- Go to **Users** page
- Click **"+ Create User"**
- Fill in user details (Name, Email, Password, Role)
- Assign appropriate role (Admin or Staff)

---

## User Roles & Permissions

### Admin Role
- ✅ Full access to all modules
- ✅ Can create, edit, and archive products
- ✅ Can adjust inventory stock levels
- ✅ Can create and manage orders
- ✅ Can create and manage users
- ✅ Can change user passwords
- ✅ Can view all reports and dashboards

### Staff Role
- ✅ Can view products and inventory
- ✅ Can create and view orders
- ✅ Can update order statuses
- ❌ Cannot create/edit products
- ❌ Cannot adjust inventory
- ❌ Cannot manage users
- ❌ Cannot access Users page

---

## System Modules

### 1. Dashboard
- Overview of key metrics
- Recent orders summary
- Quick access to all modules

### 2. Products
- Manage product catalog
- Create products with variants (size, color, price)
- Archive inactive products

### 3. Inventory
- View current stock levels
- Monitor low stock items
- Adjust inventory quantities

### 4. Orders
- Create new orders
- View order history
- Update order statuses
- Track sales

### 5. Users (Admin Only)
- Manage system users
- Assign roles and permissions
- Change passwords

---

## Step-by-Step Procedures

### Module 1: Product Management

#### Creating a New Product

**Step 1:** Navigate to **Products** page (click "Products" in the top menu)

**Step 2:** Click **"+ Create Product"** button (Admin only)

**Step 3:** Fill in product information:
- **Product Name** (required): e.g., "UA Premium T-Shirt"
- **SKU** (required): Unique product identifier, e.g., "UA-TSH-001"
- **Description**: Product details and specifications
- **Category**: Product category (optional)
- **Brand**: Brand name (optional)

**Step 4:** Add Product Variants:
- Click **"+ Add Variant"**
- For each variant, provide:
  - **Variant SKU** (required): e.g., "UA-TSH-001-SM-BLK"
  - **Size**: e.g., "Small", "Medium", "Large"
  - **Color**: e.g., "Black", "White", "Blue"
  - **Price** (required): e.g., "599.00" (in PHP)
  - **Is Active**: Check to enable the variant
- Add multiple variants for different sizes/colors
- Click **"Remove"** to delete a variant if needed

**Step 5:** Click **"Create Product"** to save

**Note:** After creating a product, inventory records are automatically created for each variant with 0 stock.

---

#### Editing a Product

**Step 1:** Go to **Products** page

**Step 2:** Find the product you want to edit

**Step 3:** Click **"Edit"** button on the product row

**Step 4:** Modify the information as needed

**Step 5:** Click **"Update Product"** to save changes

---

#### Archiving a Product

**Step 1:** Go to **Products** page

**Step 2:** Find the product you want to archive

**Step 3:** Click **"Archive"** button (only for active products)

**Step 4:** Confirm the action

**Note:** Archived products cannot be used in new orders but remain in the system for historical reference.

---

### Module 2: Inventory Management

#### Viewing Inventory

**Step 1:** Navigate to **Inventory** page

**Step 2:** View the inventory table showing:
- Product name
- Variant details (size/color)
- Current stock quantity
- Reorder level
- Stock status (OK or Low Stock)

**Step 3:** Items with stock below reorder level are highlighted in orange

---

#### Adjusting Stock Levels (Admin Only)

**Step 1:** Go to **Inventory** page

**Step 2:** Find the product variant you want to adjust

**Step 3:** Click **"Adjust Stock"** button

**Step 4:** In the modal, review current stock information

**Step 5:** Select adjustment type:
- **Stock In (Add)**: Add stock to inventory
- **Stock Out (Remove)**: Remove stock from inventory
- **Adjustment (Add)**: Adjustment that increases stock
- **Adjustment (Remove)**: Adjustment that decreases stock

**Step 6:** Enter the quantity to adjust

**Step 7:** Enter a reason (required): e.g., "Initial stock", "Return", "Damage", "Correction"

**Step 8:** Click **"Adjust Stock"** to save

**Note:** All stock adjustments are logged for audit purposes.

---

### Module 3: Order Management

#### Creating a New Order

**Step 1:** Navigate to **Orders** page

**Step 2:** Click **"+ Create Order"** button

**Step 3:** Fill in order information:
- **Channel** (required): Select from dropdown
  - Manual
  - Website
  - POS (Point of Sale)
  - Instagram
  - Other
- **Customer Name**: Name of the customer (optional)
- **Customer Contact**: Contact information (optional)

**Step 4:** Add Items to Order:
- Select a **Product** from the dropdown (only active products shown)
- Select a **Variant** from the dropdown (shows available stock and price)
- Enter **Quantity**
- Click **"Add"** button
- Repeat for additional items

**Step 5:** Review Order Items:
- View all added items in the table
- Adjust quantities if needed (edit in the Quantity column)
- Remove items using the **"Remove"** button if needed
- Check the total amount at the bottom

**Step 6:** Click **"Create Order"** to finalize

**Important:** 
- Stock is automatically deducted when order is created
- Order number is automatically generated
- Order status is set to "PENDING" by default

---

#### Viewing Orders

**Step 1:** Go to **Orders** page

**Step 2:** View the orders table showing:
- Order Number
- Channel
- Status (with color coding)
- Total Amount
- Date

**Step 3:** Click on any order row to view details in the sidebar

---

#### Viewing Order Details

**Step 1:** On the **Orders** page, click on an order row

**Step 2:** View order details in the sidebar:
- Order number
- Status
- Channel
- Customer information
- List of items with quantities and prices
- Total amount

**Step 3:** Update order status if needed (see next section)

---

#### Updating Order Status

**Step 1:** Open an order to view its details

**Step 2:** Scroll to **"Update Status"** section

**Step 3:** Click on the desired status:
- **PENDING**: Order is awaiting payment/processing
- **PAID**: Payment has been received
- **FULFILLED**: Order has been completed/shipped
- **CANCELLED**: Order has been cancelled

**Step 4:** Confirm the status change

**Note:** Status changes are immediate and cannot be undone (except by changing to another status).

---

### Module 4: Dashboard Overview

#### Viewing Dashboard Metrics

**Step 1:** Navigate to **Dashboard** (default page after login)

**Step 2:** View key metrics cards:
- **Total Products**: Number of active products
- **Total Stock**: Total quantity of all items in inventory
- **Low Stock Items**: Count of items below reorder level
- **Orders Today**: Number of orders created today
- **Sales Today**: Total sales amount for today (in PHP)

**Step 3:** View **Recent Orders** table:
- See the latest orders
- Click on any order to view details
- Monitor recent sales activity

---

### Module 5: User Management (Admin Only)

#### Creating a New User

**Step 1:** Navigate to **Users** page

**Step 2:** Click **"+ Create User"** button

**Step 3:** Fill in user details:
- **Name** (required): Full name of the user
- **Email** (required): Email address (used for login)
- **Password** (required): Initial password
- **Role** (required): Select "Staff" or "Admin"

**Step 4:** Click **"Create User"** to save

---

#### Editing a User

**Step 1:** Go to **Users** page

**Step 2:** Find the user you want to edit

**Step 3:** Click **"Edit"** button

**Step 4:** Modify user information (Note: Email cannot be changed)

**Step 5:** Click **"Update User"** to save

---

#### Changing User Password

**Step 1:** Go to **Users** page

**Step 2:** Find the user

**Step 3:** Click **"Change Password"** button

**Step 4:** Enter new password

**Step 5:** Click **"Update Password"** to save

---

#### Activating/Deactivating Users

**Step 1:** Go to **Users** page

**Step 2:** Find the user

**Step 3:** Click **"Activate"** or **"Deactivate"** button

**Step 4:** Confirm the action

**Note:** Deactivated users cannot log into the system.

---

## Common Workflows

### Workflow 1: Adding New Product to Inventory

1. **Create Product** (Products → Create Product)
   - Enter product details
   - Add all variants (sizes, colors, prices)
   - Save product

2. **Add Initial Stock** (Inventory → Adjust Stock)
   - Find the product variant
   - Click "Adjust Stock"
   - Select "Stock In (Add)"
   - Enter initial quantity
   - Enter reason: "Initial stock"
   - Save adjustment

3. **Set Reorder Level** (Optional - can be set during stock adjustment or manually later)

---

### Workflow 2: Processing a Sale

1. **Create Order** (Orders → Create Order)
   - Select channel
   - Add customer information (if available)
   - Add items with quantities
   - Review total
   - Create order

2. **Update Order Status** (Orders → View Order → Update Status)
   - Change status to "PAID" when payment received
   - Change status to "FULFILLED" when order completed

**Note:** Stock is automatically deducted when order is created.

---

### Workflow 3: Restocking Inventory

1. **Check Inventory** (Inventory page)
   - Review current stock levels
   - Identify items with low stock

2. **Adjust Stock** (Inventory → Adjust Stock)
   - Select the product variant
   - Choose "Stock In (Add)"
   - Enter quantity received
   - Enter reason: "Restock" or "Purchase Order #XXX"
   - Save adjustment

---

### Workflow 4: Handling Returns/Damages

1. **Navigate to Inventory** page

2. **Find the product variant** to adjust

3. **Click "Adjust Stock"**

4. **Select adjustment type:**
   - **Stock In (Add)** for returns
   - **Stock Out (Remove)** for damages/losses

5. **Enter quantity and reason:**
   - Return: "Customer return - Order #XXX"
   - Damage: "Damaged item - disposal"
   - Loss: "Inventory loss - reason"

6. **Save adjustment**

---

### Workflow 5: Daily Operations Check

1. **View Dashboard** (First page after login)
   - Check today's orders count
   - Review today's sales
   - Monitor low stock alerts

2. **Review Recent Orders**
   - Check status of pending orders
   - Update order statuses as needed

3. **Check Inventory**
   - Review low stock items
   - Plan restocking if needed

---

## Best Practices

### Product Management
- ✅ Use descriptive and unique SKUs
- ✅ Keep product information up-to-date
- ✅ Archive products that are no longer sold (don't delete)
- ✅ Ensure all variants have correct pricing

### Inventory Management
- ✅ Set appropriate reorder levels for each product
- ✅ Regularly review low stock items
- ✅ Always provide clear reasons for stock adjustments
- ✅ Conduct regular inventory audits

### Order Management
- ✅ Update order statuses promptly
- ✅ Verify stock availability before creating orders
- ✅ Include customer information when available
- ✅ Select the correct channel for accurate reporting

### User Management
- ✅ Create separate accounts for each user
- ✅ Use strong passwords and change them regularly
- ✅ Assign appropriate roles (limit admin access)
- ✅ Deactivate accounts for former employees

### Security
- ✅ Keep login credentials secure
- ✅ Log out when finished, especially on shared computers
- ✅ Don't share passwords between users
- ✅ Report any suspicious activity immediately

---

## Quick Reference

### Order Statuses
- **PENDING**: Order created, awaiting processing
- **PAID**: Payment received
- **FULFILLED**: Order completed/shipped
- **CANCELLED**: Order cancelled

### Stock Adjustment Types
- **Stock In (Add)**: Adding stock (purchases, returns)
- **Stock Out (Remove)**: Removing stock (sales, damages)
- **Adjustment (Add/Remove)**: Corrections and adjustments

### Currency
- All prices and amounts are displayed in **Philippine Peso (PHP)**
- Format: ₱1,234.56

---

## Troubleshooting

### Cannot Create Product
- Ensure you're logged in as Admin
- Check that SKU is unique
- Verify all required fields are filled

### Cannot Adjust Inventory
- Verify you have Admin role
- Check that product variant exists
- Ensure quantity and reason are provided

### Order Creation Fails
- Check if items are in stock
- Verify product/variant is active
- Ensure all required fields are completed

### Low Stock Not Showing
- Check reorder levels are set correctly
- Verify stock is below reorder level
- Refresh the inventory page

---

## Support & Contact

For technical support or questions about using the system, please contact your system administrator.

---

**Last Updated:** December 2024
**System Version:** 1.0

