
export enum UserRole {
  WARGA = 'WARGA',
  RT = 'RT',
  RW = 'RW'
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  rt: string;
  rw: string;
  phone?: string;
}

export enum ReportStatus {
  PENDING = 'PENDING',
  PROSES = 'PROSES',
  SELESAI = 'SELESAI'
}

export enum ReportUrgency {
  RENDAH = 'RENDAH',
  SEDANG = 'SEDANG',
  TINGGI = 'TINGGI'
}

export interface Report {
  id: string;
  title: string;
  description: string;
  category: 'Keamanan' | 'Infrastruktur' | 'Kebersihan' | 'Lainnya';
  status: ReportStatus;
  urgency: ReportUrgency;
  location: string;
  imageUrl?: string;
  createdAt: string;
  createdBy: string;
  userName?: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  date: string;
  author: string;
  category: string;
}

export interface LetterRequest {
  id: string;
  type: 'Domisili' | 'Pengantar' | 'Keterangan';
  status: 'Menunggu' | 'Disetujui' | 'Ditolak';
  purpose: string;
  createdAt: string;
  userId: string;
}
