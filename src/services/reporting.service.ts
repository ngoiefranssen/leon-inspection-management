import type { Notification, Report, AuditLog, Task, PaginatedResponse } from '@/types';
import { mockNotifications, mockReports, mockAuditLogs, mockTasks } from '@/mock/data';

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

let notifications = [...mockNotifications];

export const NotificationService = {
  async getAll(userId: string): Promise<Notification[]> {
    await delay(400);
    return notifications.filter((n) => n.userId === userId);
  },

  async markRead(id: string): Promise<void> {
    await delay(200);
    const idx = notifications.findIndex((n) => n.id === id);
    if (idx !== -1) {
      notifications[idx].isRead = true;
      notifications[idx].readAt = new Date().toISOString();
    }
  },

  async markAllRead(userId: string): Promise<void> {
    await delay(300);
    notifications = notifications.map((n) =>
      n.userId === userId ? { ...n, isRead: true, readAt: new Date().toISOString() } : n
    );
  },

  getUnreadCount(userId: string): number {
    return notifications.filter((n) => n.userId === userId && !n.isRead).length;
  },
};

export const ReportService = {
  async getAll(page = 1, limit = 20): Promise<PaginatedResponse<Report>> {
    await delay(600);
    return { data: mockReports.slice((page - 1) * limit, page * limit), meta: { page, limit, total: mockReports.length, totalPages: Math.ceil(mockReports.length / limit) } };
  },

  async getById(id: string): Promise<Report> {
    await delay(400);
    const report = mockReports.find((r) => r.id === id);
    if (!report) throw new Error('Report not found');
    return report;
  },
};

export const AuditLogService = {
  async getAll(page = 1, limit = 30): Promise<PaginatedResponse<AuditLog>> {
    await delay(600);
    const sorted = [...mockAuditLogs].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return { data: sorted.slice((page - 1) * limit, page * limit), meta: { page, limit, total: sorted.length, totalPages: Math.ceil(sorted.length / limit) } };
  },
};

export const TaskService = {
  async getAll(userId?: string): Promise<Task[]> {
    await delay(500);
    if (userId) return mockTasks.filter((t) => t.assignedToId === userId);
    return mockTasks;
  },

  async getById(id: string): Promise<Task> {
    await delay(400);
    const task = mockTasks.find((t) => t.id === id);
    if (!task) throw new Error('Task not found');
    return task;
  },
};
