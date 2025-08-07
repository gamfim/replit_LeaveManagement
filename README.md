# Leave Management System

A full-stack employee leave request management application built with React and Express.js that allows employees to submit leave requests and managers to review and approve/reject them.

## Features

- **Role-based Authentication**: Separate dashboards for employees and managers
- **Leave Request Management**: Submit, track, and manage leave requests
- **Real-time Statistics**: Dashboard with approval metrics and statistics
- **Modern UI**: Built with shadcn/ui components and Tailwind CSS
- **PostgreSQL Database**: Persistent data storage with Drizzle ORM
- **Form Validation**: Client and server-side validation with Zod
- **Responsive Design**: Works on desktop and mobile devices

## Demo Accounts

- **Employee**: `employee1` / `password123`
- **Manager**: `manager1` / `password123`

## Tech Stack

### Frontend
- React 18 with TypeScript
- Wouter for routing
- TanStack Query for state management
- shadcn/ui component library
- Tailwind CSS for styling
- React Hook Form with Zod validation

### Backend
- Node.js with Express.js
- TypeScript
- Drizzle ORM for database operations
- PostgreSQL database
- RESTful API design

## Getting Started

### Prerequisites
- Node.js 20+
- PostgreSQL database
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone https://github.com/gamfim/replit-LeaveManagement.git
cd replit-LeaveManagement
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
# Copy and configure your database URL
DATABASE_URL="postgresql://username:password@host:port/database"
```

4. Push database schema:
```bash
npm run db:push
```

5. Start the development server:
```bash
npm run dev
```

6. Open your browser to `http://localhost:5000`

## Database Setup

The application uses PostgreSQL with Drizzle ORM. The schema includes:

- **Users**: Stores employee and manager accounts
- **Leave Requests**: Stores all leave request data with status tracking

To seed initial data:
```sql
INSERT INTO users (username, password, role, name, department) VALUES 
('employee1', 'password123', 'employee', 'John Doe', 'Development Team'),
('manager1', 'password123', 'manager', 'Jane Smith', 'Management');
```

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login

### Leave Requests
- `POST /api/leave-requests` - Create new leave request
- `GET /api/leave-requests` - Get leave requests (filtered by role)
- `GET /api/leave-requests/stats` - Get statistics for managers
- `PATCH /api/leave-requests/:id/status` - Approve/reject request
- `DELETE /api/leave-requests/:id` - Delete request

## Project Structure

```
├── client/              # React frontend
│   ├── src/
│   │   ├── components/  # Reusable UI components
│   │   ├── pages/       # Page components
│   │   ├── lib/         # Utilities and client setup
│   │   └── hooks/       # Custom React hooks
├── server/              # Express backend
│   ├── index.ts         # Server entry point
│   ├── routes.ts        # API routes
│   ├── storage.ts       # Data layer
│   └── db.ts           # Database connection
├── shared/              # Shared types and schemas
│   └── schema.ts        # Drizzle schema definitions
└── package.json
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run db:push` - Push schema changes to database
- `npm run db:generate` - Generate migration files

## Deployment

### Replit Deployment
This application is optimized for deployment on Replit:

1. Fork this repository in Replit
2. Set up your database environment variables
3. Run `npm run db:push` to set up the schema
4. Click the "Deploy" button in Replit

### Other Platforms
For deployment on other platforms (Vercel, Heroku, etc.):

1. Set up PostgreSQL database
2. Configure DATABASE_URL environment variable
3. Build the application: `npm run build`
4. Deploy both frontend and backend

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is open source and available under the MIT License.