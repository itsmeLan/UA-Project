# Quick Test Setup Guide

## 1. Create Admin User (One-time setup)

Using curl:
```bash
curl -X POST http://localhost:5000/api/auth/bootstrap-admin \
  -H "Content-Type: application/json" \
  -d '{"name":"Admin User","email":"admin@ua-inventory.com","password":"admin123"}'
```

Or using PowerShell (Invoke-WebRequest):
```powershell
Invoke-WebRequest -Uri "http://localhost:5000/api/auth/bootstrap-admin" `
  -Method POST `
  -Headers @{"Content-Type"="application/json"} `
  -Body '{"name":"Admin User","email":"admin@ua-inventory.com","password":"admin123"}'
```

## 2. Login Credentials

After creating the admin, use these credentials on the login page:
- **Email**: `admin@ua-inventory.com`
- **Password**: `admin123`

## 3. Test Login

You can also test login via API:
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@ua-inventory.com","password":"admin123"}'
```

This will return a `token` that you can use for authenticated requests.

