import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  PlusCircle, 
  History, 
  Settings as SettingsIcon, 
  LogOut, 
  TrendingUp, 
  TrendingDown, 
  Wallet,
  Menu,
  X,
  Moon,
  Sun,
  FileText,
  Download
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from './lib/utils';
import Dashboard from './components/Dashboard';
import Transactions from './components/Transactions';
import AddTransaction from './components/AddTransaction';
import Settings from './components/Settings';
import Login from './components/Login';
import Register from './components/Register';
import { User } from './types';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [isDarkMode, setIsDarkMode] = useState(localStorage.getItem('theme') === 'dark');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    if (token) {
      const savedUser = localStorage.getItem('user');
      if (savedUser) {
        setUser(JSON.parse(savedUser));
      }
    }
  }, [token]);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  const handleLogin = (newToken: string, newUser: User) => {
    setToken(newToken);
    setUser(newUser);
    localStorage.setItem('token', newToken);
    localStorage.setItem('user', JSON.stringify(newUser));
  };

  const handleLogout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  const toggleDarkMode = () => setIsDarkMode(!isDarkMode);

  if (!token) {
    return (
      <Router>
        <div className={cn("min-h-screen transition-colors duration-300", isDarkMode ? "bg-zinc-950 text-zinc-100" : "bg-zinc-50 text-zinc-900")}>
          <Routes>
            <Route path="/login" element={<Login onLogin={handleLogin} isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />} />
            <Route path="/register" element={<Register isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />} />
            <Route path="*" element={<Navigate to="/login" />} />
          </Routes>
        </div>
      </Router>
    );
  }

  return (
    <Router>
      <div className={cn("min-h-screen flex transition-colors duration-300", isDarkMode ? "bg-zinc-950 text-zinc-100" : "bg-zinc-50 text-zinc-900")}>
        {/* Sidebar */}
        <aside className={cn(
          "fixed inset-y-0 left-0 z-50 w-64 transform transition-transform duration-300 ease-in-out lg:relative lg:translate-x-0 border-r",
          isDarkMode ? "bg-zinc-900 border-zinc-800" : "bg-white border-zinc-200",
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}>
          <div className="h-full flex flex-col p-6">
            <div className="flex items-center gap-3 mb-10">
              <div className="p-2 bg-emerald-500 rounded-xl">
                <Wallet className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-xl font-bold tracking-tight">Finanzas Pro</h1>
            </div>

            <nav className="flex-1 space-y-2">
              <SidebarLink to="/" icon={<LayoutDashboard className="w-5 h-5" />} label="Dashboard" onClick={() => setIsSidebarOpen(false)} />
              <SidebarLink to="/transactions" icon={<History className="w-5 h-5" />} label="Historial" onClick={() => setIsSidebarOpen(false)} />
              <SidebarLink to="/add" icon={<PlusCircle className="w-5 h-5" />} label="Nuevo Registro" onClick={() => setIsSidebarOpen(false)} />
              <SidebarLink to="/settings" icon={<SettingsIcon className="w-5 h-5" />} label="Configuración" onClick={() => setIsSidebarOpen(false)} />
            </nav>

            <div className="mt-auto pt-6 border-t border-zinc-200 dark:border-zinc-800">
              <button 
                onClick={handleLogout}
                className="flex items-center gap-3 w-full p-3 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-xl transition-colors"
              >
                <LogOut className="w-5 h-5" />
                <span className="font-medium">Cerrar Sesión</span>
              </button>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
          <header className={cn(
            "h-16 flex items-center justify-between px-6 border-b sticky top-0 z-40",
            isDarkMode ? "bg-zinc-900/80 border-zinc-800 backdrop-blur-md" : "bg-white/80 border-zinc-200 backdrop-blur-md"
          )}>
            <button 
              className="lg:hidden p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg"
              onClick={() => setIsSidebarOpen(true)}
            >
              <Menu className="w-6 h-6" />
            </button>

            <div className="flex items-center gap-4 ml-auto">
              <button 
                onClick={toggleDarkMode}
                className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors"
              >
                {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>
              <div className="flex items-center gap-3 pl-4 border-l border-zinc-200 dark:border-zinc-800">
                <div className="text-right hidden sm:block">
                  <p className="text-sm font-semibold">{user?.name}</p>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">{user?.country}</p>
                </div>
                <div className="w-10 h-10 rounded-full bg-emerald-500 flex items-center justify-center text-white font-bold overflow-hidden border-2 border-white dark:border-zinc-800 shadow-sm">
                  {user?.profile_picture ? (
                    <img 
                      src={user.profile_picture} 
                      alt="Profile" 
                      className="w-full h-full object-cover" 
                      style={{ transform: `scale(${user.profile_picture_scale || 1})` }}
                    />
                  ) : (
                    user?.name.charAt(0)
                  )}
                </div>
              </div>
            </div>
          </header>

          <div className="flex-1 overflow-y-auto p-6">
            <Routes>
              <Route path="/" element={<Dashboard user={user} token={token} />} />
              <Route path="/transactions" element={<Transactions user={user} token={token} />} />
              <Route path="/add" element={<AddTransaction user={user} token={token} />} />
              <Route path="/settings" element={<Settings user={user} token={token} onUpdate={(u) => {
                setUser(u);
                localStorage.setItem('user', JSON.stringify(u));
              }} />} />
              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </div>
        </main>

        {/* Mobile Overlay */}
        <AnimatePresence>
          {isSidebarOpen && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSidebarOpen(false)}
              className="fixed inset-0 bg-black/50 z-40 lg:hidden"
            />
          )}
        </AnimatePresence>
      </div>
    </Router>
  );
}

function SidebarLink({ to, icon, label, onClick }: { to: string, icon: React.ReactNode, label: string, onClick: () => void }) {
  return (
    <Link 
      to={to} 
      onClick={onClick}
      className="flex items-center gap-3 p-3 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors group"
    >
      <span className="text-zinc-500 dark:text-zinc-400 group-hover:text-emerald-500 transition-colors">{icon}</span>
      <span className="font-medium">{label}</span>
    </Link>
  );
}
