
import { Report, ReportStatus, ReportUrgency, Announcement, LetterRequest, User, UserRole } from '../types';

export const mockUsers: User[] = [
  { id: '1', name: 'Budi Santoso', email: 'budi@warga.com', role: UserRole.WARGA, rt: '01', rw: '05' },
  { id: '2', name: 'Pak RT Ahmad', email: 'rt01@desa.com', role: UserRole.RT, rt: '01', rw: '05' },
  { id: '3', name: 'Pak RW Slamet', email: 'rw05@desa.com', role: UserRole.RW, rt: '01', rw: '05' },
];

export const mockReports: Report[] = [
  {
    id: 'R1',
    title: 'Lampu Jalan Mati',
    description: 'Lampu jalan di depan blok A5 mati sudah 3 hari, membahayakan saat malam.',
    category: 'Infrastruktur',
    status: ReportStatus.PROSES,
    urgency: ReportUrgency.SEDANG,
    location: 'Blok A5 No. 12',
    imageUrl: 'https://picsum.photos/seed/lamp/800/600',
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    createdBy: '1',
    userName: 'Budi Santoso'
  },
  {
    id: 'R2',
    title: 'Sampah Menumpuk',
    description: 'TPS liar mulai muncul di pojok lapangan warga.',
    category: 'Kebersihan',
    status: ReportStatus.PENDING,
    urgency: ReportUrgency.TINGGI,
    location: 'Lapangan RT 01',
    createdAt: new Date(Date.now() - 43200000).toISOString(),
    createdBy: '1',
    userName: 'Budi Santoso'
  }
];

export const mockAnnouncements: Announcement[] = [
  {
    id: 'A1',
    title: 'Kerja Bakti Minggu Ceria',
    content: 'Diharapkan seluruh warga RT 01 hadir dalam agenda kerja bakti rutin bulan ini.',
    date: '2024-05-20',
    author: 'Pengurus RT 01',
    category: 'Kegiatan'
  },
  {
    id: 'A2',
    title: 'Vaksinasi Booster Gratis',
    content: 'Puskesmas akan menyelenggarakan vaksinasi di aula RW 05 hari Sabtu besok.',
    date: '2024-05-22',
    author: 'Pengurus RW 05',
    category: 'Kesehatan'
  }
];

export const mockLetters: LetterRequest[] = [
  {
    id: 'L1',
    type: 'Domisili',
    status: 'Disetujui',
    purpose: 'Pembukaan Rekening Bank',
    createdAt: '2024-05-18T10:00:00Z',
    userId: '1'
  }
];
