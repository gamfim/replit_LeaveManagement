# Leave Management System

## Overview

A full-stack leave management application built with React and Express.js that allows employees to submit leave requests and managers to review and approve/reject them. The system features role-based access control with separate dashboards for employees and managers, real-time statistics, and a modern UI built with shadcn/ui components.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter for client-side routing
- **State Management**: TanStack Query (React Query) for server state management
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with CSS variables for theming
- **Forms**: React Hook Form with Zod validation
- **Build Tool**: Vite with TypeScript support

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful API endpoints for authentication and leave request management
- **Request Logging**: Custom middleware for API request logging and monitoring
- **Error Handling**: Centralized error handling middleware
- **Development**: Hot reload with Vite integration for seamless development experience

### Data Storage
- **ORM**: Drizzle ORM for type-safe database operations
- **Database**: PostgreSQL with Neon serverless driver
- **Schema Management**: Drizzle Kit for migrations and schema management
- **Development Storage**: In-memory storage implementation for development/testing
- **Session Management**: PostgreSQL-based session storage with connect-pg-simple

### Authentication & Authorization
- **Authentication**: Simple username/password authentication
- **Session Management**: Server-side session handling
- **Role-Based Access**: Two-tier role system (employee/manager)
- **Route Protection**: Role-based dashboard access control

### Data Models
- **Users**: ID, username, password, role, name, department
- **Leave Requests**: ID, employee details, leave type (vacation/sick/unpaid), date range, reason, status (pending/approved/rejected), optional rejection reason

### API Structure
- **Authentication**: POST /api/auth/login
- **Leave Requests**: 
  - POST /api/leave-requests (create)
  - GET /api/leave-requests (list - filtered by role)
  - GET /api/leave-requests/stats (manager statistics)
  - PATCH /api/leave-requests/:id/status (approve/reject)
  - DELETE /api/leave-requests/:id (cancel)

## External Dependencies

### Core Framework Dependencies
- **@neondatabase/serverless**: Neon PostgreSQL serverless driver for database connectivity
- **drizzle-orm**: Type-safe ORM for database operations
- **drizzle-zod**: Integration between Drizzle and Zod for schema validation
- **connect-pg-simple**: PostgreSQL session store for Express sessions

### UI & Styling Dependencies
- **@radix-ui/***: Comprehensive collection of unstyled, accessible UI primitives
- **tailwindcss**: Utility-first CSS framework
- **class-variance-authority**: Utility for creating variant-based component APIs
- **clsx**: Conditional className utility
- **lucide-react**: Icon library

### Form & Validation
- **react-hook-form**: Performant forms library with minimal re-renders
- **@hookform/resolvers**: Validation resolvers for React Hook Form
- **zod**: TypeScript-first schema validation

### Development Tools
- **@replit/vite-plugin-runtime-error-modal**: Development error overlay
- **@replit/vite-plugin-cartographer**: Replit-specific development enhancements
- **tsx**: TypeScript execution engine for Node.js
- **esbuild**: Fast JavaScript bundler for production builds