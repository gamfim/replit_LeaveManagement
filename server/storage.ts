import { users, leaveRequests, type User, type InsertUser, type LeaveRequest, type InsertLeaveRequest, type UpdateLeaveRequestStatus } from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  createLeaveRequest(request: InsertLeaveRequest): Promise<LeaveRequest>;
  getLeaveRequestsByEmployeeId(employeeId: string): Promise<LeaveRequest[]>;
  getAllLeaveRequests(): Promise<LeaveRequest[]>;
  getLeaveRequestById(id: string): Promise<LeaveRequest | undefined>;
  updateLeaveRequestStatus(id: string, update: UpdateLeaveRequestStatus): Promise<LeaveRequest | undefined>;
  deleteLeaveRequest(id: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private leaveRequests: Map<string, LeaveRequest>;

  constructor() {
    this.users = new Map();
    this.leaveRequests = new Map();
    
    // Create some initial users for testing
    this.seedInitialData();
  }

  private async seedInitialData() {
    // Create an employee
    const employee = await this.createUser({
      username: "employee1",
      password: "password123",
      role: "employee",
      name: "John Doe",
      department: "Development Team"
    });

    // Create a manager
    const manager = await this.createUser({
      username: "manager1",
      password: "password123",
      role: "manager",
      name: "Jane Smith",
      department: "Management"
    });
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async createLeaveRequest(insertRequest: InsertLeaveRequest): Promise<LeaveRequest> {
    const id = randomUUID();
    const request: LeaveRequest = {
      ...insertRequest,
      id,
      status: "pending",
      rejectionReason: null,
      submittedDate: new Date().toISOString().split('T')[0],
    };
    this.leaveRequests.set(id, request);
    return request;
  }

  async getLeaveRequestsByEmployeeId(employeeId: string): Promise<LeaveRequest[]> {
    return Array.from(this.leaveRequests.values()).filter(
      (request) => request.employeeId === employeeId
    );
  }

  async getAllLeaveRequests(): Promise<LeaveRequest[]> {
    return Array.from(this.leaveRequests.values()).sort(
      (a, b) => new Date(b.submittedDate).getTime() - new Date(a.submittedDate).getTime()
    );
  }

  async getLeaveRequestById(id: string): Promise<LeaveRequest | undefined> {
    return this.leaveRequests.get(id);
  }

  async updateLeaveRequestStatus(id: string, update: UpdateLeaveRequestStatus): Promise<LeaveRequest | undefined> {
    const request = this.leaveRequests.get(id);
    if (!request) return undefined;

    const updatedRequest: LeaveRequest = {
      ...request,
      status: update.status,
      rejectionReason: update.rejectionReason || null,
    };

    this.leaveRequests.set(id, updatedRequest);
    return updatedRequest;
  }

  async deleteLeaveRequest(id: string): Promise<boolean> {
    return this.leaveRequests.delete(id);
  }
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async createLeaveRequest(insertRequest: InsertLeaveRequest): Promise<LeaveRequest> {
    const [request] = await db
      .insert(leaveRequests)
      .values(insertRequest)
      .returning();
    return request;
  }

  async getLeaveRequestsByEmployeeId(employeeId: string): Promise<LeaveRequest[]> {
    return await db.select().from(leaveRequests).where(eq(leaveRequests.employeeId, employeeId));
  }

  async getAllLeaveRequests(): Promise<LeaveRequest[]> {
    return await db.select().from(leaveRequests).orderBy(desc(leaveRequests.submittedDate));
  }

  async getLeaveRequestById(id: string): Promise<LeaveRequest | undefined> {
    const [request] = await db.select().from(leaveRequests).where(eq(leaveRequests.id, id));
    return request || undefined;
  }

  async updateLeaveRequestStatus(id: string, update: UpdateLeaveRequestStatus): Promise<LeaveRequest | undefined> {
    const [request] = await db
      .update(leaveRequests)
      .set({
        status: update.status,
        rejectionReason: update.rejectionReason || null,
      })
      .where(eq(leaveRequests.id, id))
      .returning();
    return request || undefined;
  }

  async deleteLeaveRequest(id: string): Promise<boolean> {
    const result = await db.delete(leaveRequests).where(eq(leaveRequests.id, id));
    return result.rowCount > 0;
  }
}

export const storage = new DatabaseStorage();
