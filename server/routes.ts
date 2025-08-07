import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertLeaveRequestSchema, updateLeaveRequestStatusSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Auth endpoints
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password } = req.body;
      
      if (!username || !password) {
        return res.status(400).json({ message: "Username and password are required" });
      }

      const user = await storage.getUserByUsername(username);
      if (!user || user.password !== password) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      // In a real app, you'd use proper session management or JWT
      res.json({
        id: user.id,
        username: user.username,
        role: user.role,
        name: user.name,
        department: user.department
      });
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Leave request endpoints
  app.post("/api/leave-requests", async (req, res) => {
    try {
      const requestData = insertLeaveRequestSchema.parse(req.body);
      const leaveRequest = await storage.createLeaveRequest(requestData);
      res.json(leaveRequest);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: "Validation error", 
          errors: error.errors 
        });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/leave-requests", async (req, res) => {
    try {
      const { employeeId } = req.query;
      
      let requests;
      if (employeeId) {
        requests = await storage.getLeaveRequestsByEmployeeId(employeeId as string);
      } else {
        requests = await storage.getAllLeaveRequests();
      }
      
      res.json(requests);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.patch("/api/leave-requests/:id/status", async (req, res) => {
    try {
      const { id } = req.params;
      const statusUpdate = updateLeaveRequestStatusSchema.parse(req.body);
      
      const updatedRequest = await storage.updateLeaveRequestStatus(id, statusUpdate);
      if (!updatedRequest) {
        return res.status(404).json({ message: "Leave request not found" });
      }
      
      res.json(updatedRequest);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: "Validation error", 
          errors: error.errors 
        });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.delete("/api/leave-requests/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteLeaveRequest(id);
      
      if (!deleted) {
        return res.status(404).json({ message: "Leave request not found" });
      }
      
      res.json({ message: "Leave request deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Stats endpoint for manager dashboard
  app.get("/api/leave-requests/stats", async (req, res) => {
    try {
      const allRequests = await storage.getAllLeaveRequests();
      const currentMonth = new Date().getMonth();
      const currentYear = new Date().getFullYear();
      
      const stats = {
        pending: allRequests.filter(r => r.status === "pending").length,
        approved: allRequests.filter(r => r.status === "approved").length,
        rejected: allRequests.filter(r => r.status === "rejected").length,
        thisMonth: allRequests.filter(r => {
          const submittedDate = new Date(r.submittedDate);
          return submittedDate.getMonth() === currentMonth && 
                 submittedDate.getFullYear() === currentYear;
        }).length,
      };
      
      res.json(stats);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
