# Nova - API Reference

## Base URL

```
Production: https://yourdomain.com/api
Development: http://localhost:5000/api
```

## Authentication

All endpoints (except `/api/leaderboard`) require an authenticated session. Authentication is session-based using HTTP cookies.

### Login

```
POST /api/login
Content-Type: application/json

{
  "username": "string",
  "password": "string"
}

Response 200:
{
  "id": 1,
  "username": "admin",
  "role": "admin",
  "email": "admin@company.com",
  "full_name": "Admin User"
}
```

### Logout

```
POST /api/logout

Response 200: { "message": "Logged out" }
```

### Get Current User

```
GET /api/user

Response 200: { "id": 1, "username": "admin", "role": "admin", ... }
Response 401: { "error": "Not authenticated" }
```

---

## Dashboard

### Summary Statistics

```
GET /api/dashboard/summary

Response 200:
{
  "totalDonations": 15000.00,
  "donationsToday": 2500.00,
  "donationsThisWeek": 8000.00,
  "activeCollectors": 12,
  "totalCollectors": 18,
  "totalDonorAddresses": 500
}
```

### Map Statistics

```
GET /api/map-statistics

Response 200:
{
  "collectorLocations": [...],
  "donationHeatmap": [...],
  "coverageStats": { ... }
}
```

---

## Collectors

### List All Collectors

```
GET /api/collectors
Query: ?status=active&bureau_id=1

Response 200: [
  {
    "id": 1,
    "collector_id": "COL-001",
    "user_id": 5,
    "status": "active",
    "zone": "Downtown",
    "total_collected": 5000.00,
    "bureau_id": 1
  }
]
```

### Get Collector by ID

```
GET /api/collectors/:id

Response 200: { ... collector object ... }
Response 404: { "error": "Collector not found" }
```

### Create Collector

```
POST /api/collectors
Content-Type: application/json

{
  "username": "string",
  "email": "string",
  "password": "string",
  "full_name": "string",
  "phone": "string",
  "bureau_id": 1,
  "zone": "string"
}

Response 201: { ... created collector ... }
```

### Update Collector

```
PATCH /api/collectors/:id
PUT /api/collectors/:id
Content-Type: application/json

{
  "status": "active",
  "zone": "New Zone",
  "bureau_id": 2
}

Response 200: { ... updated collector ... }
```

### Delete Collector

```
DELETE /api/collectors/:id

Response 200: { "message": "Collector deleted" }
```

### Collectors with Donations

```
GET /api/collectors-with-donations
Query: ?bureau_id=1&date_from=2026-01-01&date_to=2026-03-01

Response 200: [ { ...collector, donations: [...] } ]
```

---

## Donations

### List Donations

```
GET /api/donations
Query: ?collector_id=1&status=completed&limit=50&offset=0

Response 200: [ { ...donation objects... } ]
```

### Create Donation

```
POST /api/donations
Content-Type: application/json

{
  "collector_id": 1,
  "donor_name": "string",
  "donor_email": "string",
  "donor_phone": "string",
  "amount": 50.00,
  "payment_method": "cash",
  "frequency": "one-time",
  "address": "string",
  "latitude": 45.5017,
  "longitude": -73.5673,
  "notes": "string"
}

Response 201: { ... created donation ... }
```

### Finance - Filtered Donations

```
GET /api/finance/donations
Query: ?bureau_id=1&collector_id=2&date_from=2026-01-01&date_to=2026-03-01&payment_method=cash

Response 200: { "donations": [...], "total": 15000.00, "count": 120 }
```

### Finance - Filter Options

```
GET /api/finance/filters

Response 200: {
  "bureaux": [...],
  "collectors": [...],
  "paymentMethods": ["cash", "card", "cheque", "online"]
}
```

### Export Donations (Excel)

```
GET /api/finance/export/excel
Query: ?bureau_id=1&date_from=2026-01-01&date_to=2026-03-01

Response: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet
```

### Export Donations (PDF)

```
GET /api/finance/export/pdf
Query: ?bureau_id=1&date_from=2026-01-01&date_to=2026-03-01

Response: application/pdf
```

---

## Donor Addresses

### List Addresses

```
GET /api/donor-addresses
Query: ?limit=100&offset=0&status=unassigned&city=Montreal

Response 200: [ { ...address objects... } ]
```

### Create Address

```
POST /api/donor-addresses
Content-Type: application/json

{
  "street_address": "string",
  "city": "string",
  "province": "string",
  "postal_code": "string",
  "country": "Canada"
}

Response 201: { ... created address ... }
```

### Upload CSV Addresses

```
POST /api/donor-addresses/upload-csv
Content-Type: multipart/form-data

Form field: file (CSV file)

Response 200: { "imported": 150, "errors": 2 }
```

### Assign Addresses to Collector

```
POST /api/assign-addresses
Content-Type: application/json

{
  "collector_id": 1,
  "address_ids": [10, 11, 12, 13]
}

Response 200: { "assigned": 4 }
```

### Bulk Assign Addresses

```
POST /api/bulk-assign-addresses
Content-Type: application/json

{
  "assignments": [
    { "collector_id": 1, "address_ids": [10, 11] },
    { "collector_id": 2, "address_ids": [12, 13] }
  ]
}

Response 200: { "totalAssigned": 4 }
```

### Geocode Address

```
POST /api/geocode
Content-Type: application/json

{
  "address": "123 Main St, Montreal, QC"
}

Response 200: { "latitude": 45.5017, "longitude": -73.5673 }
```

---

## Bureaux (Offices)

### List Bureaux

```
GET /api/bureaux

Response 200: [
  {
    "id": 1,
    "name": "Montreal Downtown",
    "address": "...",
    "city": "Montreal",
    "manager_id": 3,
    "is_active": true
  }
]
```

---

## Charges (Expenses)

### List Charges

```
GET /api/charges
Query: ?type=transport&collector_id=1

Response 200: [ { ...charge objects... } ]
```

### Create Charge

```
POST /api/charges
Content-Type: application/json

{
  "description": "string",
  "amount": 25.00,
  "type": "transport",
  "collector_id": 1
}

Response 201: { ... created charge ... }
```

### Update Charge

```
PUT /api/charges/:id

Response 200: { ... updated charge ... }
```

### Delete Charge

```
DELETE /api/charges/:id

Response 200: { "message": "Charge deleted" }
```

---

## Analytics

### Summary

```
GET /api/analytics/summary

Response 200: {
  "totalRevenue": 50000,
  "totalExpenses": 12000,
  "netIncome": 38000,
  "collectorCount": 15
}
```

### Donations by Time Period

```
GET /api/analytics/donations-by-time
Query: ?period=daily|weekly|monthly

Response 200: [ { "date": "2026-03-01", "total": 1500, "count": 12 } ]
```

### Donations by Bureau

```
GET /api/analytics/donations-by-bureau

Response 200: [ { "bureau": "Downtown", "total": 8000, "count": 65 } ]
```

### Collector Performance

```
GET /api/analytics/collector-performance

Response 200: [ { "collector": "John Doe", "total": 5000, "count": 40, "average": 125 } ]
```

### Export Analytics PDF

```
POST /api/analytics/export-pdf
Content-Type: application/json

{
  "date_from": "2026-01-01",
  "date_to": "2026-03-01"
}

Response: application/pdf
```

---

## Collector Locations (GPS)

### Get All Locations

```
GET /api/collector-locations

Response 200: [
  {
    "collector_id": 1,
    "latitude": 45.5017,
    "longitude": -73.5673,
    "timestamp": "2026-03-26T14:30:00Z"
  }
]
```

### Get Collector Addresses

```
GET /api/collector/:id/addresses

Response 200: [ { ...assigned address objects... } ]
```

---

## Recruitment

### List Interviews

```
GET /api/interviews

Response 200: [ { ...interview objects... } ]
```

### Create Interview

```
POST /api/interviews
Content-Type: application/json

{
  "applicant_name": "string",
  "position": "collector",
  "scheduled_at": "2026-04-01T10:00:00Z",
  "interviewer_id": 1
}

Response 201: { ... created interview ... }
```

### Update Interview Status

```
PUT /api/interviews/:id/status
Content-Type: application/json

{
  "status": "completed"
}

Response 200: { ... updated interview ... }
```

---

## Wallet

### Get Wallet Data

```
GET /api/wallet-data
Query: ?collector_id=1

Response 200: {
  "balance": 150.00,
  "transactions": [...]
}
```

---

## Public Endpoints

### Leaderboard (No Auth Required)

```
GET /api/leaderboard

Response 200: [
  {
    "id": 1,
    "collector_id": "COL-001",
    "total_collected": 5000.00,
    "status": "active",
    "users": {
      "username": "john_doe",
      "full_name": "John Doe"
    }
  }
]
```

### Top Performers (No Auth Required)

```
GET /api/top-performers

Response 200: [ { ...collector performance data... } ]
```

---

## WebSocket

### Connection

```
ws://localhost:5000/ws
wss://yourdomain.com/ws
```

### Message Types

```json
// Client -> Server: Register user
{ "type": "register", "userId": 1, "role": "admin" }

// Server -> Client: Location update
{ "type": "location_update", "collectorId": 1, "latitude": 45.50, "longitude": -73.56 }

// Server -> Client: New donation
{ "type": "new_donation", "donation": { ... } }
```

---

## Error Responses

All errors follow this format:

```json
{
  "error": "Human-readable error message"
}
```

| Status Code | Meaning |
|---|---|
| 400 | Bad Request - Invalid input |
| 401 | Unauthorized - Not authenticated |
| 403 | Forbidden - Insufficient permissions |
| 404 | Not Found |
| 500 | Internal Server Error |
