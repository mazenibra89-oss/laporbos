
import { mockReports, mockAnnouncements, mockLetters, mockUsers } from './mockData';
import { Report, Announcement, LetterRequest, User } from '../types';

const DELAY = 800;

export const api = {
  auth: {
    login: async (email: string): Promise<User | null> => {
      await new Promise(r => setTimeout(r, DELAY));
      return mockUsers.find(u => u.email === email) || null;
    }
  },
  reports: {
    getAll: async (): Promise<Report[]> => {
      await new Promise(r => setTimeout(r, DELAY));
      return [...mockReports];
    },
    create: async (data: Partial<Report>): Promise<Report> => {
      await new Promise(r => setTimeout(r, DELAY));
      const newReport: Report = {
        ...data as Report,
        id: Math.random().toString(36).substr(2, 9),
        createdAt: new Date().toISOString(),
      };
      mockReports.unshift(newReport);
      return newReport;
    },
    updateStatus: async (id: string, status: any): Promise<Report> => {
      await new Promise(r => setTimeout(r, DELAY));
      const report = mockReports.find(r => r.id === id);
      if (report) report.status = status;
      return report!;
    }
  },
  announcements: {
    getAll: async (): Promise<Announcement[]> => {
      await new Promise(r => setTimeout(r, DELAY));
      return [...mockAnnouncements];
    }
  },
  letters: {
    getAll: async (): Promise<LetterRequest[]> => {
      await new Promise(r => setTimeout(r, DELAY));
      return [...mockLetters];
    },
    create: async (data: Partial<LetterRequest>): Promise<LetterRequest> => {
      await new Promise(r => setTimeout(r, DELAY));
      const newLetter: LetterRequest = {
        ...data as LetterRequest,
        id: Math.random().toString(36).substr(2, 9),
        createdAt: new Date().toISOString(),
        status: 'Menunggu'
      };
      mockLetters.unshift(newLetter);
      return newLetter;
    }
  }
};
