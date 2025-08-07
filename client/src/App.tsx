import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CalendarCheck } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import EmployeeDashboard from "@/pages/employee-dashboard";
import ManagerDashboard from "@/pages/manager-dashboard";
import NotFound from "@/pages/not-found";

interface User {
  id: string;
  username: string;
  name: string;
  role: string;
  department: string;
}

function LoginPage({ onLogin }: { onLogin: (user: User) => void }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) return;

    setIsLoading(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ username, password }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Login failed");
      }

      const user = await response.json();
      onLogin(user);
      toast({
        title: "Welcome!",
        description: `Logged in as ${user.name}`,
      });
    } catch (error) {
      toast({
        title: "Login Failed",
        description: error instanceof Error ? error.message : "Invalid credentials",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <Card className="w-full max-w-md">
        <CardContent className="pt-6">
          <div className="flex items-center justify-center mb-6">
            <CalendarCheck className="h-8 w-8 text-primary mr-2" />
            <h1 className="text-2xl font-bold text-gray-900">Leave Management</h1>
          </div>
          
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Username
              </label>
              <Input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter your username"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Password
              </label>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
              />
            </div>
            
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? "Signing in..." : "Sign In"}
            </Button>
          </form>
          
          <div className="mt-4 text-sm text-gray-600">
            <p className="font-medium mb-2">Demo Accounts:</p>
            <p>Employee: <code className="bg-gray-100 px-1 rounded">employee1</code> / <code className="bg-gray-100 px-1 rounded">password123</code></p>
            <p>Manager: <code className="bg-gray-100 px-1 rounded">manager1</code> / <code className="bg-gray-100 px-1 rounded">password123</code></p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function MainApp({ user, onLogout }: { user: User; onLogout: () => void }) {
  const [currentView, setCurrentView] = useState<"employee" | "manager">(
    user.role === "manager" ? "manager" : "employee"
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <div className="flex-shrink-0">
                <CalendarCheck className="text-primary text-2xl h-6 w-6" />
              </div>
              <div>
                <h1 className="text-xl font-semibold text-gray-900">Leave Management</h1>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              {/* Role Switcher - only show if user is manager */}
              {user.role === "manager" && (
                <div className="flex bg-gray-100 rounded-lg p-1">
                  <Button
                    variant={currentView === "employee" ? "default" : "ghost"}
                    size="sm"
                    onClick={() => setCurrentView("employee")}
                    className={currentView === "employee" ? "bg-primary text-white" : ""}
                  >
                    Employee View
                  </Button>
                  <Button
                    variant={currentView === "manager" ? "default" : "ghost"}
                    size="sm"
                    onClick={() => setCurrentView("manager")}
                    className={currentView === "manager" ? "bg-primary text-white" : ""}
                  >
                    Manager View
                  </Button>
                </div>
              )}
              
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                  <span className="text-white text-sm font-medium">
                    {user.name.split(' ').map(n => n[0]).join('')}
                  </span>
                </div>
                <span className="text-sm font-medium text-gray-700">{user.name}</span>
                <Button variant="outline" size="sm" onClick={onLogout}>
                  Logout
                </Button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      {currentView === "employee" ? (
        <EmployeeDashboard currentUser={user} />
      ) : (
        <ManagerDashboard currentUser={user} />
      )}
    </div>
  );
}

function Router() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  const handleLogin = (user: User) => {
    setCurrentUser(user);
  };

  const handleLogout = () => {
    setCurrentUser(null);
  };

  return (
    <Switch>
      <Route path="/">
        {currentUser ? (
          <MainApp user={currentUser} onLogout={handleLogout} />
        ) : (
          <LoginPage onLogin={handleLogin} />
        )}
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
