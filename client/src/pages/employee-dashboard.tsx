import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Calendar, Clock, Check, X, Umbrella, Thermometer, HandMetal } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { DatePicker } from "@/components/ui/date-picker";
import { apiRequest } from "@/lib/queryClient";
import { insertLeaveRequestSchema, type LeaveRequest } from "@shared/schema";
import { z } from "zod";

// Form schema with date validation
const formSchema = insertLeaveRequestSchema.extend({
  startDate: z.string().min(1, "Start date is required"),
  endDate: z.string().min(1, "End date is required"),
}).refine((data) => {
  const start = new Date(data.startDate);
  const end = new Date(data.endDate);
  return end >= start;
}, {
  message: "End date must be after or equal to start date",
  path: ["endDate"]
});

type FormData = z.infer<typeof formSchema>;

interface EmployeeDashboardProps {
  currentUser: {
    id: string;
    name: string;
    department: string;
    role: string;
  };
}

export default function EmployeeDashboard({ currentUser }: EmployeeDashboardProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [startDate, setStartDate] = useState<Date>();
  const [endDate, setEndDate] = useState<Date>();

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      employeeId: currentUser.id,
      employeeName: currentUser.name,
      department: currentUser.department,
      leaveType: "",
      startDate: "",
      endDate: "",
      reason: "",
    },
  });

  // Fetch user's leave requests
  const { data: leaveRequests = [], isLoading } = useQuery({
    queryKey: ["/api/leave-requests", { employeeId: currentUser.id }],
    queryFn: async () => {
      const response = await fetch(`/api/leave-requests?employeeId=${currentUser.id}`, {
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to fetch leave requests");
      return response.json() as Promise<LeaveRequest[]>;
    },
  });

  // Create leave request mutation
  const createRequestMutation = useMutation({
    mutationFn: async (data: FormData) => {
      return apiRequest("POST", "/api/leave-requests", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/leave-requests"] });
      toast({
        title: "Success",
        description: "Leave request submitted successfully!",
      });
      form.reset();
      setStartDate(undefined);
      setEndDate(undefined);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to submit leave request. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: FormData) => {
    createRequestMutation.mutate(data);
  };

  const getLeaveTypeIcon = (type: string) => {
    switch (type) {
      case "vacation":
        return <Umbrella className="w-3 h-3" />;
      case "sick":
        return <Thermometer className="w-3 h-3" />;
      case "unpaid":
        return <HandMetal className="w-3 h-3" />;
      default:
        return <Calendar className="w-3 h-3" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return (
          <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
            <Clock className="w-3 h-3 mr-1" />
            Pending
          </Badge>
        );
      case "approved":
        return (
          <Badge variant="secondary" className="bg-green-100 text-green-800">
            <Check className="w-3 h-3 mr-1" />
            Approved
          </Badge>
        );
      case "rejected":
        return (
          <Badge variant="secondary" className="bg-red-100 text-red-800">
            <X className="w-3 h-3 mr-1" />
            Rejected
          </Badge>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getLeaveTypeBadge = (type: string) => {
    switch (type) {
      case "vacation":
        return (
          <Badge variant="secondary" className="bg-blue-100 text-blue-800">
            {getLeaveTypeIcon(type)}
            <span className="ml-1">Vacation</span>
          </Badge>
        );
      case "sick":
        return (
          <Badge variant="secondary" className="bg-red-100 text-red-800">
            {getLeaveTypeIcon(type)}
            <span className="ml-1">Sick Leave</span>
          </Badge>
        );
      case "unpaid":
        return (
          <Badge variant="secondary" className="bg-gray-100 text-gray-800">
            {getLeaveTypeIcon(type)}
            <span className="ml-1">Unpaid Leave</span>
          </Badge>
        );
      default:
        return <Badge variant="outline">{type}</Badge>;
    }
  };

  const calculateDays = (start: string, end: string) => {
    const startDate = new Date(start);
    const endDate = new Date(end);
    const timeDiff = endDate.getTime() - startDate.getTime();
    const dayDiff = Math.ceil(timeDiff / (1000 * 3600 * 24)) + 1;
    return dayDiff;
  };

  const formatDateRange = (start: string, end: string) => {
    const startDate = new Date(start);
    const endDate = new Date(end);
    return `${startDate.toLocaleDateString()} - ${endDate.toLocaleDateString()}`;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">My Leave Requests</h2>
        <p className="text-gray-600">Submit new requests and track your leave status</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Leave Request Form */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>Submit New Request</CardTitle>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <FormField
                    control={form.control}
                    name="leaveType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Leave Type</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select leave type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="vacation">Vacation</SelectItem>
                            <SelectItem value="sick">Sick Leave</SelectItem>
                            <SelectItem value="unpaid">Unpaid Leave</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="startDate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Start Date</FormLabel>
                        <FormControl>
                          <DatePicker
                            date={startDate}
                            onSelect={(date) => {
                              setStartDate(date);
                              field.onChange(date ? date.toISOString().split('T')[0] : "");
                            }}
                            placeholder="Select start date"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="endDate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>End Date</FormLabel>
                        <FormControl>
                          <DatePicker
                            date={endDate}
                            onSelect={(date) => {
                              setEndDate(date);
                              field.onChange(date ? date.toISOString().split('T')[0] : "");
                            }}
                            placeholder="Select end date"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="reason"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Reason</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Please provide a brief reason for your leave request..."
                            className="resize-none"
                            rows={4}
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Button
                    type="submit"
                    className="w-full"
                    disabled={createRequestMutation.isPending}
                  >
                    {createRequestMutation.isPending ? (
                      "Submitting..."
                    ) : (
                      "Submit Request"
                    )}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </div>

        {/* Employee Requests List */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>My Requests</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="text-center py-8">Loading...</div>
              ) : leaveRequests.length === 0 ? (
                <div className="text-center py-12">
                  <Calendar className="mx-auto h-12 w-12 text-gray-300 mb-4" />
                  <h4 className="text-lg font-medium text-gray-900 mb-2">No leave requests yet</h4>
                  <p className="text-gray-600">Submit your first leave request using the form on the left.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {leaveRequests.map((request) => (
                    <div
                      key={request.id}
                      className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            {getLeaveTypeBadge(request.leaveType)}
                            {getStatusBadge(request.status)}
                          </div>
                          
                          <p className="text-sm font-medium text-gray-900 mb-1">
                            {formatDateRange(request.startDate, request.endDate)}
                          </p>
                          <p className="text-sm text-gray-600 mb-2">{request.reason}</p>
                          {request.status === "rejected" && request.rejectionReason && (
                            <p className="text-xs text-red-600 bg-red-50 p-2 rounded">
                              Manager note: {request.rejectionReason}
                            </p>
                          )}
                        </div>
                        <div className="text-right ml-4">
                          <p className="text-xs text-gray-500">
                            Submitted: {new Date(request.submittedDate).toLocaleDateString()}
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            {calculateDays(request.startDate, request.endDate)} days
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
