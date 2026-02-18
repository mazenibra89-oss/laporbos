
import React, { useState, useEffect, createContext, useContext, useMemo } from 'react';
import { HashRouter as Router, Routes, Route, Navigate, Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  Home, 
  FileText, 
  MessageSquare, 
  Bell, 
  User as UserIcon, 
  LogOut, 
  Menu, 
  X,
  PieChart,
  ClipboardList,
  Megaphone, 
  CheckCircle,
  Clock,
  AlertCircle,
  Plus,
  ArrowRight,
  Filter,
  Search,
  Download,
  Settings,
  Activity,
  ChevronRight,
  LayoutDashboard,
  ShieldCheck,
  UserCheck
} from 'lucide-react';
import { User, UserRole, Report, Announcement, LetterRequest, ReportStatus, ReportUrgency } from './types';
import { api } from './services/api';

// --- Context & Auth ---
interface AuthContextType {
  user: User | null;
  login: (email: string) => Promise<boolean>;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};

// --- Components ---

const Badge: React.FC<{ status: string }> = ({ status }) => {
  const styles: Record<string, string> = {
    'PENDING': 'bg-orange-50 text-orange-700 border-orange-100',
    'PROSES': 'bg-blue-50 text-blue-700 border-blue-100',
    'SELESAI': 'bg-green-50 text-green-700 border-green-100',
    'Menunggu': 'bg-orange-50 text-orange-700 border-orange-100',
    'Disetujui': 'bg-green-50 text-green-700 border-green-100',
    'Ditolak': 'bg-red-50 text-red-700 border-red-100',
    'TINGGI': 'bg-red-600 text-white border-red-600',
    'SEDANG': 'bg-yellow-500 text-white border-yellow-500',
    'RENDAH': 'bg-gray-400 text-white border-gray-400'
  };
  
  return (
    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${styles[status] || 'bg-gray-50 text-gray-600'}`}>
      {status}
    </span>
  );
};

const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();
  const isAdmin = user?.role === UserRole.RT || user?.role === UserRole.RW;

  const navLinks = user ? [
    { name: 'Dashboard', path: '/dashboard', icon: Home },
    { name: 'Laporan', path: '/reports', icon: MessageSquare },
    { name: 'Surat', path: '/letters', icon: FileText },
    { name: 'Pengumuman', path: '/announcements', icon: Bell },
  ] : [
    { name: 'Beranda', path: '/', icon: Home },
    { name: 'Masuk', path: '/login', icon: UserIcon },
  ];

  if (isAdmin && user) return null; // Admin uses sidebar

  return (
    <nav className="bg-white border-b border-gray-100 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex items-center gap-2 group">
              <div className="w-10 h-10 bg-primary flex items-center justify-center rounded-xl shadow-lg transition-transform group-hover:scale-105">
                <span className="text-white font-bold text-xl">L</span>
              </div>
              <div className="flex flex-col">
                <span className="text-gray-900 font-bold text-lg leading-tight">Lapor RT/RW</span>
                <span className="text-primary text-xs font-semibold tracking-widest uppercase">Digital</span>
              </div>
            </Link>
          </div>

          <div className="hidden md:flex items-center space-x-6">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  location.pathname === link.path 
                    ? 'text-primary bg-red-50' 
                    : 'text-gray-600 hover:text-primary hover:bg-gray-50'
                }`}
              >
                <link.icon className="w-4 h-4" />
                {link.name}
              </Link>
            ))}
            {user && (
              <button 
                onClick={logout}
                className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-600 hover:text-primary transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Keluar
              </button>
            )}
          </div>

          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="text-gray-600 hover:text-primary focus:outline-none"
            >
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {isMenuOpen && (
        <div className="md:hidden bg-white border-t border-gray-100">
          <div className="px-2 pt-2 pb-3 space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setIsMenuOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-md text-base font-medium ${
                  location.pathname === link.path 
                    ? 'text-primary bg-red-50' 
                    : 'text-gray-600 hover:text-primary hover:bg-gray-50'
                }`}
              >
                <link.icon className="w-5 h-5" />
                {link.name}
              </Link>
            ))}
            {user && (
              <button 
                onClick={() => { logout(); setIsMenuOpen(false); }}
                className="w-full flex items-center gap-3 px-4 py-3 text-base font-medium text-gray-600 hover:text-primary"
              >
                <LogOut className="w-5 h-5" />
                Keluar
              </button>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

const AdminSidebar: React.FC = () => {
  const { logout, user } = useAuth();
  const location = useLocation();

  const menuItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Semua Laporan', path: '/reports', icon: ClipboardList },
    { name: 'Pengumuman', path: '/announcements', icon: Megaphone },
    { name: 'Kelola Surat', path: '/letters', icon: FileText },
    { name: 'Statistik Wilayah', path: '/dashboard', icon: PieChart },
    { name: 'Pengaturan', path: '/dashboard', icon: Settings },
  ];

  return (
    <aside className="hidden md:flex flex-col w-64 bg-primary text-white h-screen sticky top-0">
      <div className="p-6 border-b border-red-400/30">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white flex items-center justify-center rounded-xl shadow-lg">
            <span className="text-primary font-bold text-xl">L</span>
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight">Admin RT/RW</h1>
            <p className="text-[10px] text-red-100 uppercase tracking-widest">{user?.role} {user?.rt}/{user?.rw}</p>
          </div>
        </div>
      </div>
      
      <nav className="flex-grow p-4 space-y-2 mt-4">
        {menuItems.map((item) => (
          <Link
            key={item.name}
            to={item.path}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium ${
              location.pathname === item.path 
                ? 'bg-white text-primary shadow-lg shadow-red-900/20 scale-[1.02]' 
                : 'text-red-50 hover:bg-red-400/20'
            }`}
          >
            <item.icon className="w-5 h-5" />
            {item.name}
          </Link>
        ))}
      </nav>

      <div className="p-4 border-t border-red-400/30">
        <div className="flex items-center gap-3 p-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-red-400 flex items-center justify-center border-2 border-white/20">
            <UserIcon className="w-5 h-5" />
          </div>
          <div className="overflow-hidden">
            <p className="font-bold text-sm truncate">{user?.name}</p>
            <p className="text-xs text-red-200 truncate">{user?.email}</p>
          </div>
        </div>
        <button 
          onClick={logout}
          className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-red-900/30 hover:bg-red-900/50 rounded-xl transition-all text-sm font-bold"
        >
          <LogOut className="w-4 h-4" /> Keluar Sistem
        </button>
      </div>
    </aside>
  );
};

const WargaBottomNav: React.FC = () => {
  const location = useLocation();
  const { user } = useAuth();
  if (!user || user.role !== UserRole.WARGA) return null;

  const links = [
    { name: 'Home', path: '/dashboard', icon: Home },
    { name: 'Lapor', path: '/reports', icon: Plus },
    { name: 'Surat', path: '/letters', icon: FileText },
    { name: 'Profil', path: '/dashboard', icon: UserIcon },
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-6 py-2 flex justify-between items-center z-50">
      {links.map(link => (
        <Link 
          key={link.path}
          to={link.path} 
          className={`flex flex-col items-center gap-1 ${location.pathname === link.path ? 'text-primary' : 'text-gray-400'}`}
        >
          <div className={`p-1 ${link.name === 'Lapor' ? 'bg-primary text-white rounded-full p-2 -mt-8 shadow-lg' : ''}`}>
            <link.icon className="w-6 h-6" />
          </div>
          <span className="text-[10px] font-medium">{link.name}</span>
        </Link>
      ))}
    </div>
  );
};

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const isAdmin = user?.role === UserRole.RT || user?.role === UserRole.RW;

  return (
    <div className={`min-h-screen flex ${isAdmin ? 'bg-gray-50' : 'flex-col bg-white'}`}>
      {isAdmin && <AdminSidebar />}
      {!isAdmin && <Navbar />}
      
      <main className={`flex-grow ${isAdmin ? 'p-6 md:p-10' : ''}`}>
        {children}
        {!isAdmin && user && <WargaBottomNav />}
      </main>

      {!isAdmin && (
        <footer className="bg-white border-t border-gray-100 py-10 mt-auto pb-24 md:pb-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex flex-col items-center md:items-start">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 bg-primary flex items-center justify-center rounded-lg shadow">
                  <span className="text-white font-bold">L</span>
                </div>
                <span className="text-gray-900 font-bold">Lapor RT/RW</span>
              </div>
              <p className="text-gray-500 text-sm max-w-xs text-center md:text-left">
                Platform sinergi warga untuk lingkungan yang lebih aman, nyaman, dan transparan.
              </p>
            </div>
            <div className="flex gap-8 text-sm text-gray-500 font-medium">
              <Link to="/" className="hover:text-primary">Syarat & Ketentuan</Link>
              <Link to="/" className="hover:text-primary">Kebijakan Privasi</Link>
            </div>
            <div className="text-gray-400 text-xs text-center">
              <div>© 2024 Lapor RT/RW Digital. Dibuat untuk Indonesia.</div>
              <div className="mt-1 font-semibold text-gray-500">Mazen Ibrahim</div>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
};

// --- Pages ---

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [reports, setReports] = useState<Report[]>([]);
  const [letters, setLetters] = useState<LetterRequest[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  
  const isAdmin = user?.role === UserRole.RT || user?.role === UserRole.RW;

  useEffect(() => {
    Promise.all([
      api.reports.getAll(),
      api.letters.getAll(),
      api.announcements.getAll()
    ]).then(([rData, lData, aData]) => {
      setReports(rData);
      setLetters(lData);
      setAnnouncements(aData);
    });
  }, []);

  const stats = useMemo(() => {
    const data = isAdmin ? reports : reports.filter(r => r.createdBy === user?.id);
    return {
      total: data.length,
      pending: data.filter(r => r.status === ReportStatus.PENDING).length,
      process: data.filter(r => r.status === ReportStatus.PROSES).length,
      done: data.filter(r => r.status === ReportStatus.SELESAI).length,
      letters: isAdmin ? letters.filter(l => l.status === 'Menunggu').length : letters.filter(l => l.userId === user?.id).length
    };
  }, [reports, letters, user, isAdmin]);

  if (isAdmin) {
    return (
      <div className="max-w-7xl mx-auto space-y-8">
        <header className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Dashboard Pengurus</h1>
            <p className="text-gray-500">Monitoring wilayah RT {user?.rt}/RW {user?.rw}</p>
          </div>
          <div className="flex items-center gap-3">
             <button className="p-2 bg-white border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 shadow-sm">
                <Bell className="w-5 h-5" />
             </button>
             <button className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg text-gray-700 font-bold shadow-sm hover:bg-gray-50">
                <Download className="w-4 h-4" /> Export CSV
             </button>
          </div>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[
            { label: 'Total Laporan', val: stats.total, icon: ClipboardList, color: 'blue' },
            { label: 'Laporan Pending', val: stats.pending, icon: Clock, color: 'orange' },
            { label: 'Sedang Diproses', val: stats.process, icon: Activity, color: 'primary' },
            { label: 'Laporan Selesai', val: stats.done, icon: CheckCircle, color: 'green' },
          ].map((item, i) => (
            <div key={i} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 relative overflow-hidden">
               <div className={`absolute left-0 top-0 bottom-0 w-1 ${item.color === 'primary' ? 'bg-primary' : `bg-${item.color}-500`}`}></div>
               <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1">{item.label}</p>
                    <p className="text-3xl font-bold text-gray-900">{item.val}</p>
                  </div>
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${item.color === 'primary' ? 'bg-red-50 text-primary' : `bg-${item.color}-50 text-${item.color}-600`}`}>
                     <item.icon className="w-6 h-6" />
                  </div>
               </div>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Dashboard List */}
          <div className="lg:col-span-2 space-y-6">
             <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-6 border-b border-gray-50 flex justify-between items-center">
                   <h2 className="font-bold text-gray-900 flex items-center gap-2">
                     <Activity className="w-5 h-5 text-primary" /> Pantauan Laporan Terbaru
                   </h2>
                   <Link to="/reports" className="text-xs font-bold text-primary hover:underline">Lihat Semua</Link>
                </div>
                <div className="overflow-x-auto">
                   <table className="w-full text-left">
                      <thead className="bg-gray-50/50 text-xs font-bold text-gray-400 uppercase tracking-widest">
                         <tr>
                            <th className="px-6 py-4">Pelapor</th>
                            <th className="px-6 py-4">Kategori</th>
                            <th className="px-6 py-4">Status</th>
                            <th className="px-6 py-4">Action</th>
                         </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50 text-sm">
                        {reports.slice(0, 5).map(r => (
                          <tr key={r.id} className="hover:bg-gray-50/50 transition-colors">
                            <td className="px-6 py-4">
                               <div className="flex items-center gap-3">
                                  <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center font-bold text-gray-400 text-xs">
                                     {r.userName?.charAt(0)}
                                  </div>
                                  <div>
                                    <p className="font-bold text-gray-900">{r.userName}</p>
                                    <p className="text-[10px] text-gray-400">{new Date(r.createdAt).toLocaleDateString()}</p>
                                  </div>
                               </div>
                            </td>
                            <td className="px-6 py-4 font-medium text-gray-500">{r.category}</td>
                            <td className="px-6 py-4"><Badge status={r.status} /></td>
                            <td className="px-6 py-4">
                               <Link to="/reports" className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-primary transition-all">
                                  <ChevronRight className="w-4 h-4" />
                               </Link>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                   </table>
                </div>
             </div>

             <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <h2 className="font-bold text-gray-900 mb-6 flex items-center gap-2">
                   <PieChart className="w-5 h-5 text-primary" /> Statistik Laporan Per Kategori
                </h2>
                <div className="h-48 flex items-end gap-4 px-4">
                   {[
                     { label: 'Keamanan', val: reports.filter(r => r.category === 'Keamanan').length, color: 'bg-red-500' },
                     { label: 'Infrastruktur', val: reports.filter(r => r.category === 'Infrastruktur').length, color: 'bg-blue-500' },
                     { label: 'Kebersihan', val: reports.filter(r => r.category === 'Kebersihan').length, color: 'bg-green-500' },
                     { label: 'Lainnya', val: reports.filter(r => r.category === 'Lainnya').length, color: 'bg-gray-500' },
                   ].map((cat, i) => (
                     <div key={i} className="flex-1 flex flex-col items-center gap-2 group">
                        <div 
                          className={`w-full ${cat.color} rounded-t-lg transition-all group-hover:opacity-80`} 
                          style={{ height: `${(cat.val / (reports.length || 1)) * 100}%`, minHeight: '8px' }}
                        ></div>
                        <span className="text-[10px] font-bold text-gray-400 truncate w-full text-center">{cat.label}</span>
                     </div>
                   ))}
                </div>
             </div>
          </div>

          {/* Sidebar Info */}
          <div className="space-y-6">
             <div className="bg-primary text-white p-8 rounded-3xl shadow-xl shadow-red-200">
                <h3 className="font-bold text-lg mb-2">Manajemen Surat</h3>
                <p className="text-red-100 text-sm mb-6">Terdapat <b>{stats.letters}</b> pengajuan surat baru yang butuh verifikasi Anda.</p>
                <Link to="/letters" className="block text-center py-3 bg-white text-primary font-bold rounded-xl shadow-lg hover:scale-105 transition-all text-sm">
                   Buka Panel Surat
                </Link>
             </div>

             <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                   <Activity className="w-4 h-4 text-primary" /> Log Aktivitas Terakhir
                </h3>
                <div className="space-y-4">
                   {[
                     { text: 'RT Ahmad menyetujui laporan #R2', time: '10 menit lalu' },
                     { text: 'Surat Domisili #L1 telah diambil', time: '2 jam lalu' },
                     { text: 'Pengumuman baru ditambahkan', time: '5 jam lalu' },
                   ].map((log, i) => (
                     <div key={i} className="flex gap-3 items-start">
                        <div className="w-2 h-2 rounded-full bg-primary mt-1.5 flex-shrink-0"></div>
                        <div>
                           <p className="text-xs font-medium text-gray-700">{log.text}</p>
                           <p className="text-[10px] text-gray-400">{log.time}</p>
                        </div>
                     </div>
                   ))}
                </div>
             </div>
          </div>
        </div>
      </div>
    );
  }

  // Warga Dashboard
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
      <header className="mb-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
           <p className="text-primary font-bold text-sm uppercase tracking-widest mb-1">Halo, {user?.name}!</p>
           <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 tracking-tight">Apa yang terjadi hari ini?</h1>
        </div>
        <div className="flex items-center gap-3">
           <div className="p-4 bg-white border border-gray-100 shadow-sm rounded-2xl flex items-center gap-3">
              <div className="w-10 h-10 bg-red-50 text-primary flex items-center justify-center rounded-xl">
                 <UserIcon className="w-5 h-5" />
              </div>
              <div>
                 <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Wilayah Anda</p>
                 <p className="text-sm font-bold text-gray-900">RT {user?.rt} / RW {user?.rw}</p>
              </div>
           </div>
        </div>
      </header>

      {/* Stats Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
        {[
          { label: 'Laporan Saya', val: stats.total, icon: ClipboardList, color: 'bg-white text-gray-900' },
          { label: 'Diproses', val: stats.process, icon: Activity, color: 'bg-white text-gray-900' },
          { label: 'Selesai', val: stats.done, icon: CheckCircle, color: 'bg-white text-gray-900' },
          { label: 'Surat Diajukan', val: stats.letters, icon: FileText, color: 'bg-white text-gray-900' },
        ].map((item, i) => (
          <div key={i} className={`${item.color} p-5 rounded-2xl border border-gray-100 shadow-sm transition-all hover:border-primary group`}>
             <div className="flex items-center justify-between mb-3">
                <item.icon className="w-5 h-5 text-gray-400 group-hover:text-primary transition-colors" />
                <span className="text-2xl font-black">{item.val}</span>
             </div>
             <p className="text-xs font-bold text-gray-500 uppercase tracking-tighter">{item.label}</p>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <section className="mb-12">
        <h2 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
           <LayoutDashboard className="w-5 h-5 text-primary" /> Layanan Cepat
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
           <Link to="/reports" className="group p-6 bg-primary text-white rounded-3xl shadow-xl shadow-red-100 flex flex-col items-center justify-center text-center gap-4 hover:scale-105 transition-all">
              <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center">
                 <Plus className="w-8 h-8" />
              </div>
              <div className="font-bold text-lg">Buat Laporan Baru</div>
           </Link>
           <Link to="/letters" className="group p-6 bg-white border-2 border-dashed border-gray-200 text-gray-700 rounded-3xl flex flex-col items-center justify-center text-center gap-4 hover:border-primary transition-all">
              <div className="w-14 h-14 bg-gray-50 text-gray-400 group-hover:text-primary group-hover:bg-red-50 rounded-2xl flex items-center justify-center transition-all">
                 <FileText className="w-8 h-8" />
              </div>
              <div className="font-bold text-lg">Ajukan Surat RT</div>
           </Link>
           <Link to="/announcements" className="group p-6 bg-white border-2 border-dashed border-gray-200 text-gray-700 rounded-3xl flex flex-col items-center justify-center text-center gap-4 hover:border-primary transition-all">
              <div className="w-14 h-14 bg-gray-50 text-gray-400 group-hover:text-primary group-hover:bg-red-50 rounded-2xl flex items-center justify-center transition-all">
                 <Megaphone className="w-8 h-8" />
              </div>
              <div className="font-bold text-lg">Info Warga</div>
           </Link>
           <div className="p-6 bg-gray-50 text-gray-400 rounded-3xl flex flex-col items-center justify-center text-center gap-2 opacity-60">
              <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                 <Activity className="w-5 h-5" />
              </div>
              <div className="font-bold text-sm">Fitur Lain Segera</div>
           </div>
        </div>
      </section>

      <div className="grid lg:grid-cols-3 gap-10">
        {/* Recent Reports List */}
        <div className="lg:col-span-2 space-y-6">
           <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold text-gray-900">Aktivitas Laporan Anda</h2>
              <Link to="/reports" className="text-sm font-bold text-primary hover:underline">Lihat Semua</Link>
           </div>
           
           <div className="space-y-4">
              {reports.filter(r => r.createdBy === user?.id).slice(0, 3).map(report => (
                 <div key={report.id} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col md:flex-row justify-between gap-4 group hover:shadow-md transition-all">
                    <div className="flex gap-4">
                       <div className="w-14 h-14 rounded-xl bg-gray-50 overflow-hidden flex-shrink-0 flex items-center justify-center text-gray-300">
                          {report.imageUrl ? (
                             <img src={report.imageUrl} alt={report.title} className="w-full h-full object-cover" />
                          ) : (
                             <ClipboardList className="w-6 h-6" />
                          )}
                       </div>
                       <div>
                          <div className="flex items-center gap-2 mb-1">
                             <Badge status={report.status} />
                             <span className="text-[10px] text-gray-400 font-medium">{new Date(report.createdAt).toLocaleDateString()}</span>
                          </div>
                          <h3 className="font-bold text-gray-900 group-hover:text-primary transition-colors">{report.title}</h3>
                          <p className="text-xs text-gray-500 line-clamp-1">{report.description}</p>
                       </div>
                    </div>
                    <div className="flex items-center md:justify-end">
                       <Link to="/reports" className="px-4 py-2 bg-gray-50 text-gray-600 text-xs font-bold rounded-lg hover:bg-gray-100 transition-all">Detail</Link>
                    </div>
                 </div>
              ))}
              {reports.filter(r => r.createdBy === user?.id).length === 0 && (
                <div className="p-16 text-center bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200">
                   <p className="text-gray-400 font-medium">Anda belum membuat laporan.</p>
                </div>
              )}
           </div>
        </div>

        {/* Info & Alerts */}
        <div className="space-y-8">
           <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
              <h2 className="font-bold text-gray-900 mb-6 flex items-center gap-2">
                 <Bell className="w-5 h-5 text-primary" /> Notifikasi Penting
              </h2>
              <div className="space-y-6">
                 {letters.filter(l => l.userId === user?.id).slice(0, 1).map(l => (
                   <div key={l.id} className="flex gap-4">
                      <div className="w-10 h-10 rounded-xl bg-green-50 text-green-600 flex items-center justify-center flex-shrink-0">
                         <CheckCircle className="w-5 h-5" />
                      </div>
                      <div>
                         <p className="text-xs font-bold text-gray-900">Surat {l.type} Disetujui!</p>
                         <p className="text-[10px] text-gray-500">Silakan ambil di kediaman RT 01 hari ini.</p>
                      </div>
                   </div>
                 ))}
                 <div className="flex gap-4">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0">
                       <Megaphone className="w-5 h-5" />
                    </div>
                    <div>
                       <p className="text-xs font-bold text-gray-900">Kerja Bakti Hari Minggu</p>
                       <p className="text-[10px] text-gray-500">Persiapkan alat kebersihan masing-masing.</p>
                    </div>
                 </div>
              </div>
           </div>

           <div className="bg-red-50 p-8 rounded-3xl border border-red-100">
              <h3 className="text-primary font-bold mb-4">Kontak Keamanan RT</h3>
              <div className="space-y-3">
                 <div className="flex justify-between items-center text-sm">
                    <span className="text-red-700 font-medium">Pos Security 24 Jam</span>
                    <span className="font-bold text-primary">0821-xxxx-xxxx</span>
                 </div>
                 <div className="flex justify-between items-center text-sm">
                    <span className="text-red-700 font-medium">Emergency Line</span>
                    <span className="font-bold text-primary">112</span>
                 </div>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

const ReportsPage: React.FC = () => {
  const { user } = useAuth();
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);

  useEffect(() => {
    api.reports.getAll().then(data => {
      setReports(data);
      setLoading(false);
    });
  }, []);

  const handleUpdateStatus = async (id: string, status: any) => {
    await api.reports.updateStatus(id, status);
    const updated = await api.reports.getAll();
    setReports(updated);
  };

  const filteredReports = useMemo(() => {
    let result = reports;
    if (user?.role === UserRole.WARGA) {
      result = result.filter(r => r.createdBy === user.id);
    }
    if (filter !== 'ALL') {
      result = result.filter(r => r.status === filter);
    }
    if (search) {
      result = result.filter(r => r.title.toLowerCase().includes(search.toLowerCase()) || r.userName?.toLowerCase().includes(search.toLowerCase()));
    }
    return result;
  }, [reports, filter, search, user]);

  const isAdmin = user?.role === UserRole.RT || user?.role === UserRole.RW;

  const handleCreateReport = async (e: any) => {
    e.preventDefault();
    const title = e.target.title.value;
    const category = e.target.category.value;
    const urgency = e.target.urgency.value;
    const description = e.target.description.value;
    const location = e.target.location.value;

    await api.reports.create({
      title,
      category,
      urgency,
      description,
      location,
      status: ReportStatus.PENDING,
      createdBy: user?.id,
      userName: user?.name
    });

    const updated = await api.reports.getAll();
    setReports(updated);
    setIsFormOpen(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Kelola Laporan</h1>
          <p className="text-gray-500">{isAdmin ? 'Pantau aspirasi dan masalah warga di wilayah Anda.' : 'Pantau status laporan yang Anda kirimkan.'}</p>
        </div>
        {!isAdmin && (
          <button 
            onClick={() => setIsFormOpen(true)}
            className="px-6 py-4 bg-primary text-white font-bold rounded-2xl shadow-xl shadow-red-100 hover:scale-105 transition-all flex items-center gap-2"
          >
            <Plus className="w-6 h-6" /> Buat Laporan Baru
          </button>
        )}
      </div>

      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mb-8 flex flex-col md:flex-row gap-4 items-center">
         <div className="relative flex-grow w-full">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input 
               type="text" 
               placeholder="Cari laporan atau nama pelapor..." 
               className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-primary focus:border-primary outline-none text-sm transition-all"
               value={search}
               onChange={(e) => setSearch(e.target.value)}
            />
         </div>
         <div className="flex gap-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
            {['ALL', 'PENDING', 'PROSES', 'SELESAI'].map(f => (
               <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap border transition-all ${
                     filter === f ? 'bg-primary text-white border-primary shadow-lg shadow-red-100' : 'bg-white text-gray-500 border-gray-200 hover:bg-gray-50'
                  }`}
               >
                  {f === 'ALL' ? 'Semua Status' : f}
               </button>
            ))}
         </div>
      </div>

      {loading ? (
        <div className="grid gap-6">
          {[1,2,3].map(i => <div key={i} className="h-40 bg-gray-100 animate-pulse rounded-2xl"></div>)}
        </div>
      ) : (
        <div className="grid gap-6">
          {filteredReports.map((report) => (
            <div key={report.id} className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm transition-all hover:shadow-xl group">
              <div className="flex flex-col lg:flex-row gap-8">
                <div className="w-full lg:w-56 h-40 bg-gray-100 rounded-2xl overflow-hidden flex-shrink-0 relative">
                  {report.imageUrl ? (
                     <img src={report.imageUrl} alt={report.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                  ) : (
                     <div className="w-full h-full flex items-center justify-center text-gray-300">
                        <ClipboardList className="w-12 h-12" />
                     </div>
                  )}
                  <div className="absolute top-2 left-2">
                     <Badge status={report.urgency} />
                  </div>
                </div>
                <div className="flex-grow">
                  <div className="flex flex-col md:flex-row justify-between items-start gap-2 mb-3">
                    <div>
                       <div className="flex items-center gap-3 mb-2">
                          <span className="text-[10px] font-black text-primary uppercase tracking-[0.2em]">{report.category}</span>
                          <span className="w-1 h-1 rounded-full bg-gray-300"></span>
                          <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">#{report.id}</span>
                       </div>
                       <h3 className="text-2xl font-bold text-gray-900 mb-1 group-hover:text-primary transition-colors">{report.title}</h3>
                    </div>
                    <Badge status={report.status} />
                  </div>
                  <p className="text-gray-500 text-sm leading-relaxed mb-6 line-clamp-2 md:line-clamp-none">{report.description}</p>
                  
                  <div className="flex flex-wrap items-center gap-y-4 gap-x-8 pt-6 border-t border-gray-50">
                    <div className="flex items-center gap-2">
                       <div className="w-8 h-8 rounded-full bg-red-50 text-primary flex items-center justify-center font-bold text-xs">
                          {report.userName?.charAt(0)}
                       </div>
                       <div>
                          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tighter leading-none mb-1">Pelapor</p>
                          <p className="text-xs font-bold text-gray-700">{report.userName}</p>
                       </div>
                    </div>
                    <div>
                       <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tighter leading-none mb-1">Lokasi</p>
                       <p className="text-xs font-bold text-gray-700">{report.location}</p>
                    </div>
                    <div>
                       <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tighter leading-none mb-1">Tanggal</p>
                       <p className="text-xs font-bold text-gray-700">{new Date(report.createdAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                </div>
                {isAdmin && report.status !== ReportStatus.SELESAI && (
                  <div className="flex lg:flex-col gap-3 justify-center min-w-[150px]">
                    {report.status === ReportStatus.PENDING && (
                      <button 
                        onClick={() => handleUpdateStatus(report.id, ReportStatus.PROSES)}
                        className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-xl text-xs font-bold hover:bg-blue-700 shadow-lg shadow-blue-100 transition-all"
                      >
                        Proses Laporan
                      </button>
                    )}
                    <button 
                      onClick={() => handleUpdateStatus(report.id, ReportStatus.SELESAI)}
                      className="flex-1 px-4 py-3 bg-green-600 text-white rounded-xl text-xs font-bold hover:bg-green-700 shadow-lg shadow-green-100 transition-all"
                    >
                      Tandai Selesai
                    </button>
                    <button className="flex-1 px-4 py-3 bg-gray-100 text-gray-600 rounded-xl text-xs font-bold hover:bg-gray-200 transition-all">
                       Beri Komentar
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
          {filteredReports.length === 0 && (
             <div className="text-center py-20 bg-white rounded-3xl border-2 border-dashed border-gray-100">
                <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
                   <Filter className="w-10 h-10 text-gray-200" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Tidak Ada Laporan</h3>
                <p className="text-gray-400 max-w-xs mx-auto text-sm">Coba sesuaikan filter atau pencarian Anda untuk menemukan laporan yang diinginkan.</p>
             </div>
          )}
        </div>
      )}

      {/* Modal Laporan Baru */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
           <div className="bg-white w-full max-w-xl rounded-[32px] shadow-2xl p-8 md:p-10 animate-in fade-in zoom-in duration-200 overflow-y-auto max-h-[90vh]">
              <div className="flex justify-between items-center mb-8">
                 <h2 className="text-3xl font-black text-gray-900 tracking-tight">Buat Laporan</h2>
                 <button onClick={() => setIsFormOpen(false)} className="p-2 bg-gray-50 rounded-xl hover:bg-gray-100 transition-all">
                    <X className="w-6 h-6 text-gray-400" />
                 </button>
              </div>
              <form onSubmit={handleCreateReport} className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                   <div>
                     <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">Judul Laporan</label>
                     <input name="title" required className="w-full px-4 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-primary focus:border-primary outline-none text-sm transition-all" placeholder="Contoh: Lampu Jalan Mati" />
                   </div>
                   <div>
                     <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">Kategori</label>
                     <select name="category" required className="w-full px-4 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-primary focus:border-primary outline-none text-sm transition-all">
                       <option value="Keamanan">Keamanan</option>
                       <option value="Infrastruktur">Infrastruktur</option>
                       <option value="Kebersihan">Kebersihan</option>
                       <option value="Lainnya">Lainnya</option>
                     </select>
                   </div>
                </div>
                <div className="grid md:grid-cols-2 gap-6">
                   <div>
                     <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">Tingkat Urgensi</label>
                     <select name="urgency" required className="w-full px-4 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-primary focus:border-primary outline-none text-sm transition-all">
                       <option value={ReportUrgency.RENDAH}>Rendah</option>
                       <option value={ReportUrgency.SEDANG}>Sedang</option>
                       <option value={ReportUrgency.TINGGI}>Tinggi / Mendesak</option>
                     </select>
                   </div>
                   <div>
                     <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">Lokasi Spesifik</label>
                     <input name="location" required className="w-full px-4 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-primary focus:border-primary outline-none text-sm transition-all" placeholder="Contoh: Depan Blok A5" />
                   </div>
                </div>
                <div>
                  <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">Deskripsi Detail</label>
                  <textarea 
                    name="description" 
                    required 
                    rows={4} 
                    className="w-full px-4 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-primary focus:border-primary outline-none text-sm transition-all resize-none"
                    placeholder="Jelaskan secara detail masalah yang Anda alami..."
                  />
                </div>
                <div className="flex gap-4 pt-4">
                  <button type="button" onClick={() => setIsFormOpen(false)} className="flex-1 py-4 border border-gray-200 text-gray-600 font-bold rounded-2xl hover:bg-gray-50 transition-all">Batal</button>
                  <button type="submit" className="flex-1 py-4 bg-primary text-white font-bold rounded-2xl hover-primary transition-all shadow-xl shadow-red-200">Kirim Laporan</button>
                </div>
              </form>
           </div>
        </div>
      )}
    </div>
  );
};

const AnnouncementsPage: React.FC = () => {
  const [list, setList] = useState<Announcement[]>([]);
  const { user } = useAuth();
  const isAdmin = user?.role === UserRole.RT || user?.role === UserRole.RW;

  useEffect(() => {
    api.announcements.getAll().then(setList);
  }, []);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
       <div className="mb-12 flex justify-between items-end">
          <div>
            <h1 className="text-4xl font-black text-gray-900 tracking-tight">Info & Pengumuman</h1>
            <p className="text-gray-500 font-medium">Informasi resmi dari pengurus RT/RW wilayah Anda.</p>
          </div>
          {isAdmin && (
            <button className="px-5 py-3 bg-primary text-white font-bold rounded-xl shadow-lg hover:scale-105 transition-all flex items-center gap-2">
               <Plus className="w-4 h-4" /> Tambah Info
            </button>
          )}
       </div>
       <div className="space-y-8">
         {list.map(item => (
           <div key={item.id} className="bg-white p-8 md:p-10 rounded-[40px] border border-gray-100 shadow-sm relative overflow-hidden group hover:shadow-xl transition-all">
             <div className="absolute top-0 left-0 w-2 h-full bg-primary group-hover:w-4 transition-all"></div>
             <div className="flex items-center gap-2 text-primary font-bold text-[10px] uppercase tracking-[0.2em] mb-4">
                <Bell className="w-4 h-4" /> {item.category}
             </div>
             <h2 className="text-3xl font-bold text-gray-900 mb-6 group-hover:text-primary transition-colors">{item.title}</h2>
             <p className="text-gray-600 leading-relaxed mb-8 text-lg">{item.content}</p>
             <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-sm border-t border-gray-50 pt-8">
               <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gray-50 border border-gray-100 flex items-center justify-center font-bold text-gray-400">
                     {item.author.charAt(0)}
                  </div>
                  <div>
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest leading-none mb-1">Diterbitkan Oleh</p>
                    <p className="font-bold text-gray-800">{item.author}</p>
                  </div>
               </div>
               <div className="text-gray-400 font-medium">
                  {new Date(item.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
               </div>
             </div>
           </div>
         ))}
       </div>
    </div>
  );
};

const LettersPage: React.FC = () => {
  const [list, setList] = useState<LetterRequest[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const { user } = useAuth();
  const isAdmin = user?.role === UserRole.RT || user?.role === UserRole.RW;

  useEffect(() => {
    api.letters.getAll().then(data => {
      if (isAdmin) {
        setList(data);
      } else {
        setList(data.filter(l => l.userId === user?.id));
      }
    });
  }, [isAdmin, user]);

  const handleCreate = async (e: any) => {
    e.preventDefault();
    const type = e.target.type.value;
    const purpose = e.target.purpose.value;
    await api.letters.create({ type, purpose, userId: user?.id || '1' });
    const updated = await api.letters.getAll();
    setList(isAdmin ? updated : updated.filter(l => l.userId === user?.id));
    setIsFormOpen(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
        <div>
          <h1 className="text-4xl font-black text-gray-900 tracking-tight">Administrasi Surat</h1>
          <p className="text-gray-500 font-medium">{isAdmin ? 'Verifikasi dan kelola pengajuan surat administrasi warga.' : 'Ajukan surat pengantar resmi tanpa ribet.'}</p>
        </div>
        {!isAdmin && (
          <button 
            onClick={() => setIsFormOpen(true)}
            className="px-8 py-4 bg-primary text-white font-bold rounded-2xl shadow-xl shadow-red-100 hover:scale-105 transition-all flex items-center gap-3"
          >
            <Plus className="w-6 h-6" /> Ajukan Sekarang
          </button>
        )}
      </div>

      <div className="grid lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-6">
           <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <ClipboardList className="w-6 h-6 text-primary" /> {isAdmin ? 'Antrean Pengajuan' : 'Riwayat Pengajuan Anda'}
           </h2>
           {list.length === 0 ? (
             <div className="p-20 text-center bg-white rounded-[40px] border-2 border-dashed border-gray-100">
                <p className="text-gray-400">Tidak ada data pengajuan surat.</p>
             </div>
           ) : (
             <div className="space-y-4">
                {list.map(l => (
                  <div key={l.id} className="bg-white p-6 md:p-8 rounded-3xl border border-gray-100 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6 hover:shadow-md transition-all">
                      <div className="flex items-center gap-5">
                        <div className="w-16 h-16 bg-red-50 text-primary rounded-2xl flex items-center justify-center flex-shrink-0">
                          <FileText className="w-8 h-8" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                             <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">ID: {l.id}</span>
                             <Badge status={l.status} />
                          </div>
                          <h3 className="text-xl font-bold text-gray-900">Surat Keterangan {l.type}</h3>
                          <p className="text-sm text-gray-500 font-medium">{l.purpose}</p>
                        </div>
                      </div>
                      <div className="w-full md:w-auto flex flex-row md:flex-col items-center md:items-end justify-between md:justify-center gap-2">
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-tighter">{new Date(l.createdAt).toLocaleDateString()}</p>
                        {isAdmin && l.status === 'Menunggu' && (
                          <div className="flex gap-2">
                             <button className="px-3 py-1.5 bg-green-600 text-white rounded-lg text-[10px] font-bold hover:bg-green-700 transition-all">Setujui</button>
                             <button className="px-3 py-1.5 bg-red-600 text-white rounded-lg text-[10px] font-bold hover:bg-red-700 transition-all">Tolak</button>
                          </div>
                        )}
                        {!isAdmin && l.status === 'Disetujui' && (
                           <button className="px-4 py-2 bg-primary text-white text-[10px] font-bold rounded-lg hover-primary transition-all">Download</button>
                        )}
                      </div>
                  </div>
                ))}
             </div>
           )}
        </div>

        <div className="space-y-8">
           <div className="bg-white p-10 rounded-[40px] border border-gray-100 shadow-sm">
              <h2 className="text-xl font-bold text-gray-900 mb-8">Panduan Berkas</h2>
              <ul className="space-y-6">
                {[
                  { title: 'Jenis Surat', desc: 'Pilih tipe surat yang sesuai dengan keperluan instansi tujuan.' },
                  { title: 'Data Valid', desc: 'Pastikan tujuan pengajuan diisi dengan bahasa Indonesia yang baik.' },
                  { title: 'Waktu Proses', desc: 'Verifikasi pengurus memerlukan waktu maksimal 24 jam di hari kerja.' },
                  { title: 'Pengambilan', desc: 'Surat fisik dapat diambil setelah status berubah menjadi Disetujui.' }
                ].map((item, i) => (
                  <li key={i} className="flex gap-4">
                    <span className="flex-shrink-0 w-8 h-8 bg-red-50 text-primary flex items-center justify-center rounded-xl text-xs font-black">{i+1}</span>
                    <div>
                       <p className="text-sm font-bold text-gray-900 mb-1">{item.title}</p>
                       <p className="text-xs text-gray-500 leading-relaxed">{item.desc}</p>
                    </div>
                  </li>
                ))}
              </ul>
           </div>

           <div className="bg-gray-900 text-white p-10 rounded-[40px] shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 rounded-full -mr-16 -mt-16 blur-3xl"></div>
              <h3 className="text-xl font-bold mb-4 relative z-10">Bantuan Admin</h3>
              <p className="text-gray-400 text-sm mb-6 relative z-10">Mengalami kendala dalam pengajuan surat? Hubungi sekretariat RT.</p>
              <button className="w-full py-4 bg-primary hover-primary text-white font-bold rounded-2xl transition-all relative z-10">
                 Kirim Pesan
              </button>
           </div>
        </div>
      </div>

      {/* Modal Form */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
           <div className="bg-white w-full max-w-md rounded-[40px] shadow-2xl p-10 animate-in fade-in zoom-in duration-200">
              <div className="flex justify-between items-center mb-8">
                 <h2 className="text-3xl font-black text-gray-900 tracking-tight">Ajukan Surat</h2>
                 <button onClick={() => setIsFormOpen(false)} className="p-2 bg-gray-50 rounded-xl hover:bg-gray-100">
                    <X className="w-5 h-5 text-gray-400" />
                 </button>
              </div>
              <form onSubmit={handleCreate} className="space-y-6">
                <div>
                  <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-3">Pilih Jenis Surat</label>
                  <select name="type" required className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-primary focus:border-primary outline-none text-sm transition-all font-medium">
                    <option value="Domisili">Surat Keterangan Domisili</option>
                    <option value="Pengantar">Surat Pengantar RT/RW</option>
                    <option value="Kematian">Surat Keterangan Kematian</option>
                    <option value="Tidak Mampu">Surat Keterangan Tidak Mampu</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-3">Tujuan Penggunaan</label>
                  <textarea 
                    name="purpose" 
                    required 
                    rows={3} 
                    className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-primary focus:border-primary outline-none text-sm transition-all resize-none font-medium"
                    placeholder="Misal: Syarat membuat paspor atau melamar kerja..."
                  />
                </div>
                <div className="flex gap-4 pt-6">
                  <button type="button" onClick={() => setIsFormOpen(false)} className="flex-1 py-4 border border-gray-200 text-gray-500 font-bold rounded-2xl hover:bg-gray-50 transition-all">Batal</button>
                  <button type="submit" className="flex-1 py-4 bg-primary text-white font-bold rounded-2xl hover-primary shadow-xl shadow-red-100 transition-all">Kirim Sekarang</button>
                </div>
              </form>
           </div>
        </div>
      )}
    </div>
  );
};

// --- Landing Page ---
const LandingPage: React.FC = () => {
  return (
    <div className="bg-white">
      {/* Hero Section */}
      <section className="relative py-20 overflow-hidden">
        <div className="absolute top-0 right-0 w-1/3 h-full bg-red-50 -skew-x-12 transform origin-top-right -z-10"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row items-center gap-12">
          <div className="flex-1 text-center lg:text-left">
            <h1 className="text-5xl lg:text-7xl font-black text-gray-900 leading-[1.1] mb-6">
              Sinergi Warga, <br />
              <span className="text-primary">Lingkungan Terjaga.</span>
            </h1>
            <p className="text-xl text-gray-500 mb-10 max-w-2xl mx-auto lg:mx-0 font-medium">
              Platform digital terpadu untuk memudahkan komunikasi antara warga, RT, dan RW. 
              Lapor masalah, ajukan surat, dan pantau pengumuman dalam satu genggaman.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <Link to="/login" className="px-8 py-5 bg-primary text-white font-black rounded-2xl shadow-2xl shadow-red-200 hover:scale-105 transition-all flex items-center justify-center gap-2">
                Mulai Sekarang <ArrowRight className="w-5 h-5" />
              </Link>
              <button className="px-8 py-5 bg-white border-2 border-gray-100 text-gray-600 font-bold rounded-2xl hover:bg-gray-50 transition-all">
                Pelajari Fitur
              </button>
            </div>
          </div>
          <div className="flex-1 relative">
            <div className="w-full aspect-square bg-red-100 rounded-[60px] relative overflow-hidden flex items-center justify-center shadow-inner">
               <div className="p-8 bg-white rounded-3xl shadow-2xl border border-gray-100 animate-bounce-slow">
                  <Activity className="w-20 h-20 text-primary" />
               </div>
               <div className="absolute top-10 right-10 p-4 bg-white rounded-2xl shadow-xl border border-gray-100">
                  <CheckCircle className="w-10 h-10 text-green-500" />
               </div>
               <div className="absolute bottom-10 left-10 p-4 bg-white rounded-2xl shadow-xl border border-gray-100">
                  <Bell className="w-10 h-10 text-orange-500" />
               </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-xs font-black text-primary uppercase tracking-[0.3em] mb-4">Layanan Unggulan</h2>
            <p className="text-4xl font-bold text-gray-900">Segalanya Menjadi Lebih Mudah</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { title: 'Laporan Warga', desc: 'Laporkan masalah lingkungan seperti jalan rusak atau keamanan secara langsung.', icon: MessageSquare, color: 'text-blue-500' },
              { title: 'Administrasi Surat', desc: 'Ajukan surat domisili dan pengantar RT/RW secara digital tanpa perlu mengantre.', icon: FileText, color: 'text-primary' },
              { title: 'Pusat Informasi', desc: 'Dapatkan pengumuman terkini mengenai kegiatan dan informasi penting di wilayah Anda.', icon: Bell, color: 'text-orange-500' },
            ].map((f, i) => (
              <div key={i} className="bg-white p-10 rounded-[40px] shadow-sm border border-gray-100 hover:shadow-xl transition-all group">
                <div className={`w-16 h-16 rounded-2xl bg-gray-50 flex items-center justify-center mb-8 group-hover:scale-110 transition-transform ${f.color}`}>
                   <f.icon className="w-8 h-8" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">{f.title}</h3>
                <p className="text-gray-500 leading-relaxed font-medium">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

// --- Login Page ---
const LoginPage: React.FC = () => {
  const { login, user, isLoading } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) navigate('/dashboard');
  }, [user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const success = await login(email);
    if (success) {
      navigate('/dashboard');
    } else {
      setError('Email tidak terdaftar atau kredensial salah.');
    }
  };

  const handleSimulatedLogin = async (simulatedEmail: string) => {
    setError('');
    const success = await login(simulatedEmail);
    if (success) {
      navigate('/dashboard');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="max-w-md w-full bg-white rounded-[40px] shadow-2xl overflow-hidden border border-gray-100">
        <div className="p-10 md:p-12">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-primary flex items-center justify-center rounded-2xl shadow-xl shadow-red-200 mx-auto mb-6">
              <span className="text-white font-black text-3xl">L</span>
            </div>
            <h1 className="text-3xl font-black text-gray-900 mb-2 tracking-tight">Selamat Datang</h1>
            <p className="text-gray-500 font-medium text-sm">Masuk ke platform digital wilayah Anda</p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-100 text-red-600 rounded-2xl flex items-center gap-3 text-sm font-bold animate-pulse">
               <AlertCircle className="w-5 h-5 flex-shrink-0" />
               {error}
            </div>
          )}

          {/* SIMULATION BUTTONS - NEW FEATURE */}
          <div className="grid grid-cols-1 gap-3 mb-8">
            <button 
              onClick={() => handleSimulatedLogin('rt01@desa.com')}
              className="group flex items-center gap-4 p-4 bg-red-50 border-2 border-red-100 rounded-2xl text-primary hover:bg-primary hover:text-white transition-all duration-300"
            >
              <div className="w-12 h-12 bg-white text-primary group-hover:bg-red-400 group-hover:text-white flex items-center justify-center rounded-xl transition-colors">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div className="text-left">
                <p className="font-black text-xs uppercase tracking-widest leading-none mb-1">Simulasi Login</p>
                <p className="font-bold text-lg leading-tight">Pengurus (Admin)</p>
              </div>
            </button>

            <button 
              onClick={() => handleSimulatedLogin('budi@warga.com')}
              className="group flex items-center gap-4 p-4 bg-gray-50 border-2 border-gray-200 rounded-2xl text-gray-700 hover:bg-gray-800 hover:text-white transition-all duration-300"
            >
              <div className="w-12 h-12 bg-white text-gray-400 group-hover:bg-gray-600 group-hover:text-white flex items-center justify-center rounded-xl transition-colors">
                <UserCheck className="w-6 h-6" />
              </div>
              <div className="text-left">
                <p className="font-black text-xs uppercase tracking-widest leading-none mb-1">Simulasi Login</p>
                <p className="font-bold text-lg leading-tight">Warga Biasa</p>
              </div>
            </button>
          </div>

          <div className="relative mb-8">
             <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-100"></div>
             </div>
             <div className="relative flex justify-center text-[10px] uppercase font-black tracking-[0.3em] text-gray-300 bg-white px-4">
                Atau Masuk Manual
             </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Alamat Email</label>
              <div className="relative">
                <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 w-5 h-5" />
                <input
                  type="email"
                  required
                  placeholder="nama@email.com"
                  className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-transparent rounded-2xl focus:bg-white focus:border-primary outline-none text-sm transition-all"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-5 bg-gray-900 text-white font-black rounded-2xl shadow-xl shadow-gray-100 hover:bg-black transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isLoading ? (
                <div className="w-6 h-6 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                'Masuk Sekarang'
              )}
            </button>
          </form>

          <div className="mt-8 pt-8 border-t border-gray-50 text-center">
             <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest leading-relaxed">
                Platform Digital RT/RW<br />© 2024 Indonesia
             </p>
             <p className="text-gray-500 text-[10px] font-black mt-2">MAZEN IBRAHIM</p>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- Auth Provider ---

const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const login = async (email: string) => {
    setIsLoading(true);
    const result = await api.auth.login(email);
    setIsLoading(false);
    if (result) {
      setUser(result);
      return true;
    }
    return false;
  };

  const logout = () => {
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};

// --- Protected Route ---
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return <Layout>{children}</Layout>;
};

// --- Main App Component ---

const App: React.FC = () => {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Layout><LandingPage /></Layout>} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/reports" element={<ProtectedRoute><ReportsPage /></ProtectedRoute>} />
          <Route path="/announcements" element={<ProtectedRoute><AnnouncementsPage /></ProtectedRoute>} />
          <Route path="/letters" element={<ProtectedRoute><LettersPage /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
};

export default App;
