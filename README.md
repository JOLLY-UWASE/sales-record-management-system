# Sales Record Management System (SRMS)

A full-stack web application for managing sales records, customers, products, and generating reports.

## Tech Stack

**Frontend:** React.js, Tailwind CSS, Axios, React Router DOM, Recharts

**Backend:** Node.js, Express.js, MySQL2, JWT, bcrypt

## Features

- User authentication (register/login/logout) with JWT
- Protected routes with auto-redirect
- Customer management (CRUD)
- Product management (CRUD)
- Sales recording (CRUD)
- Daily, weekly, monthly reports with charts
- Dashboard with statistics
- Search functionality
- Responsive design (mobile, tablet, desktop)
- Toast notifications
- Auto database and table creation

## Database

- **Database:** SRMS
- **Tables:** users, customers, products, sales (with foreign keys)

## Project Structure

```
srms/
├── backend-project/          # Node.js Express API
│   ├── config/database.js    # DB connection & auto-setup
│   ├── middleware/auth.js     # JWT authentication
│   ├── controllers/          # Business logic
│   ├── routes/               # API routes
│   ├── server.js             # Entry point
│   ├── package.json
│   └── .env
├── frontend-project/         # React application
│   ├── src/
│   │   ├── components/       # Reusable components
│   │   ├── pages/            # Page components
│   │   ├── context/          # Auth context
│   │   └── services/         # API service with Axios
│   ├── public/
│   ├── package.json
│   └── tailwind.config.js
└── README.md
```

## Installation

### Prerequisites

- Node.js (v16+)
- MySQL Server
- npm

### Steps

1. **Clone the project**

2. **Setup Database**
   - Ensure MySQL is running
   - Update `backend-project/.env` with your MySQL credentials

3. **Install Backend Dependencies**
   ```bash
   cd backend-project
   npm install
   ```

4. **Run Backend**
   ```bash
   npm run dev
   ```
   The server will auto-create the database and tables on startup.

5. **Install Frontend Dependencies**
   ```bash
   cd frontend-project
   npm install
   ```

6. **Run Frontend**
   ```bash
   npm start
   ```

7. Open http://localhost:3000

## API Endpoints

### Auth
- `POST /api/auth/register` - Register
- `POST /api/auth/login` - Login
- `GET /api/auth/profile` - Get profile (protected)

### Customers
- `GET /api/customers` - List (protected)
- `GET /api/customers/:id` - Get one (protected)
- `POST /api/customers` - Create (protected)
- `PUT /api/customers/:id` - Update (protected)
- `DELETE /api/customers/:id` - Delete (protected)

### Products
- `GET /api/products` - List (protected)
- `GET /api/products/:id` - Get one (protected)
- `POST /api/products` - Create (protected)
- `PUT /api/products/:id` - Update (protected)
- `DELETE /api/products/:id` - Delete (protected)

### Sales
- `GET /api/sales` - List (protected)
- `GET /api/sales/:id` - Get one (protected)
- `POST /api/sales` - Create (protected)
- `PUT /api/sales/:id` - Update (protected)
- `DELETE /api/sales/:id` - Delete (protected)

### Reports
- `GET /api/reports/dashboard` - Dashboard stats (protected)
- `GET /api/reports/daily` - Daily report (protected)
- `GET /api/reports/weekly` - Weekly report (protected)
- `GET /api/reports/monthly` - Monthly report (protected)
- `GET /api/reports/all` - All report data (protected)

## ERD

- **Customer** (1) ---< (N) **Sale** (N) >--- (1) **Product**
- **Customer:** customerNumber (PK), firstName, lastName, telephone, address
- **Product:** productCode (PK), productName, quantitySold, unitPrice
- **Sale:** invoiceNumber (PK), customerNumber (FK), productCode (FK), salesDate, paymentMethod, totalAmountPaid
- **User:** id (PK), username, email, password, role, createdAt
