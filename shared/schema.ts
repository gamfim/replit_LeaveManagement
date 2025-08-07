import { sql } from "drizzle-orm";
import { pgTable, text, varchar, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  role: text("role").notNull().default("employee"), // "employee" or "manager"
  name: text("name").notNull(),
  department: text("department").notNull(),
});

export const leaveRequests = pgTable("leave_requests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  employeeId: varchar("employee_id").notNull(),
  employeeName: text("employee_name").notNull(),
  department: text("department").notNull(),
  leaveType: text("leave_type").notNull(), // "vacation", "sick", "unpaid"
  startDate: date("start_date").notNull(),
  endDate: date("end_date").notNull(),
  reason: text("reason").notNull(),
  status: text("status").notNull().default("pending"), // "pending", "approved", "rejected"
  rejectionReason: text("rejection_reason"),
  submittedDate: date("submitted_date").notNull().default(sql`CURRENT_DATE`),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
  role: true,
  name: true,
  department: true,
});

export const insertLeaveRequestSchema = createInsertSchema(leaveRequests).pick({
  employeeId: true,
  employeeName: true,
  department: true,
  leaveType: true,
  startDate: true,
  endDate: true,
  reason: true,
}).extend({
  startDate: z.string().min(1, "Start date is required"),
  endDate: z.string().min(1, "End date is required"),
  reason: z.string().min(1, "Reason is required"),
  leaveType: z.enum(["vacation", "sick", "unpaid"], {
    required_error: "Please select a leave type",
  }),
});

export const updateLeaveRequestStatusSchema = z.object({
  status: z.enum(["approved", "rejected"], {
    required_error: "Status is required",
  }),
  rejectionReason: z.string().optional(),
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertLeaveRequest = z.infer<typeof insertLeaveRequestSchema>;
export type LeaveRequest = typeof leaveRequests.$inferSelect;
export type UpdateLeaveRequestStatus = z.infer<typeof updateLeaveRequestStatusSchema>;
