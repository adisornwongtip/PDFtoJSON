'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  LayoutDashboard,
  Sparkles,
  FileText,
  BarChart3,
  Database,
  Users,
  Settings,
  HelpCircle,
  MessageSquare,
  Menu,
  Search,
  Bell,
  Moon,
  Sun,
  ChevronDown,
  ArrowUp,
  ArrowDown,
  ArrowRight,
  CheckCircle2,
  Clock,
  ExternalLink,
  Calendar,
  TrendingUp,
  Layers,
  Table,
  Sliders,
  ChevronRight,
  ShieldCheck,
  Cpu,
  Mail,
  Box,
  CreditCard,
  FileSpreadsheet,
  Activity,
  ArrowLeft,
  X,
  Plus,
} from 'lucide-react';
import { checkHealth } from '@/lib/api';

// ข้อมูลจำลองสำหรับตารางสถิติและประวัติ (Mock Data)
const MOCK_RECENT_DOCS = [
  {
    id: 'doc-001',
    name: 'INV-2026-0092.pdf',
    client: 'SCG Logistics Public Co., Ltd.',
    type: 'Invoice (ใบแจ้งหนี้)',
    size: '14.2 KB',
    status: 'completed',
    accuracy: '99.8%',
    amount: '฿ 13,375.00',
    date: '10 นาทีที่แล้ว',
  },
  {
    id: 'doc-002',
    name: 'PO-CPALL-8821.pdf',
    client: 'CP All Public Co., Ltd.',
    type: 'Purchase Order (ใบสั่งซื้อ)',
    size: '28.5 KB',
    status: 'processing',
    accuracy: 'กำลังสกัดด้วย AI...',
    amount: '฿ 45,000.00',
    date: 'เพิ่งเข้ามา',
  },
  {
    id: 'doc-003',
    name: 'TAX-PTT-5501.pdf',
    client: 'PTT Digital Solutions',
    type: 'Tax Invoice (ใบกำกับภาษี)',
    size: '19.8 KB',
    status: 'completed',
    accuracy: '99.5%',
    amount: '฿ 128,400.00',
    date: '1 ชั่วโมงที่แล้ว',
  },
  {
    id: 'doc-004',
    name: 'QUO-TRUE-1092.pdf',
    client: 'True Corporation Co., Ltd.',
    type: 'Quotation (ใบเสนอราคา)',
    size: '12.1 KB',
    status: 'completed',
    accuracy: '100%',
    amount: '฿ 8,900.00',
    date: '3 ชั่วโมงที่แล้ว',
  },
  {
    id: 'doc-005',
    name: 'BL-MAERSK-9912.pdf',
    client: 'Maersk Thailand Co., Ltd.',
    type: 'Bill of Lading (ใบตราส่ง)',
    size: '45.0 KB',
    status: 'completed',
    accuracy: '99.2%',
    amount: '฿ 310,500.00',
    date: 'เมื่อวานนี้',
  },
];

// ข้อมูลจำลองกราฟแท่งรายเดือน (Monthly Extractions / Sales style)
const MONTHLY_DATA = [
  { month: 'Jan', value: 160 },
  { month: 'Feb', value: 380 },
  { month: 'Mar', value: 190 },
  { month: 'Apr', value: 250 },
  { month: 'May', value: 290 },
  { month: 'Jun', value: 180 },
  { month: 'Jul', value: 280 },
  { month: 'Aug', value: 100 },
  { month: 'Sep', value: 210 },
  { month: 'Oct', value: 390 },
  { month: 'Nov', value: 270 },
  { month: 'Dec', value: 110 },
];

export default function TailAdminDashboard() {
  const [darkMode, setDarkMode] = useState<boolean>(false); // โหมดสว่างโดยค่าเริ่มต้นตามภาพตัวอย่าง TailAdmin
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);
  const [backendOnline, setBackendOnline] = useState<boolean>(false);
  const [activeMenu, setActiveMenu] = useState<string>('dashboard');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedPeriod, setSelectedPeriod] = useState<'Monthly' | 'Quarterly' | 'Annually'>('Monthly');
  const [showJsonModal, setShowJsonModal] = useState<string | null>(null);

  // ตรวจสอบสถานะ AI Engine
  useEffect(() => {
    const check = async () => {
      try {
        await checkHealth();
        setBackendOnline(true);
      } catch {
        setBackendOnline(false);
      }
    };
    check();
    const interval = setInterval(check, 15000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className={`min-h-screen ${darkMode ? 'dark bg-[#0a0b0f] text-[#e8e9f0]' : 'bg-[#f8fafc] text-[#1e293b]'} font-sans transition-colors duration-200 flex`}>
      
      {/* ----------------- LEFT SIDEBAR (TailAdmin Style) ----------------- */}
      <aside
        className={`${
          sidebarOpen ? 'w-64' : 'w-20'
        } shrink-0 bg-white dark:bg-[#12131a] border-r border-slate-200 dark:border-white/10 flex flex-col justify-between transition-all duration-300 z-40`}
      >
        <div>
          {/* Logo */}
          <div className="h-16 px-6 flex items-center gap-3 border-b border-slate-100 dark:border-white/5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#3b82f6] to-[#60a5fa] flex items-center justify-center text-white font-bold text-xl shadow-md shadow-blue-500/20 shrink-0">
              ⚡
            </div>
            {sidebarOpen && (
              <div className="overflow-hidden">
                <span className="text-lg font-bold tracking-tight text-slate-800 dark:text-white flex items-center gap-1.5">
                  PDF2JSON <span className="text-[#3b82f6] text-xs px-1.5 py-0.5 rounded bg-blue-50 dark:bg-blue-900/40 font-semibold">AI</span>
                </span>
                <span className="text-[10px] text-slate-400 block -mt-1 font-medium">TailAdmin Portal</span>
              </div>
            )}
          </div>

          {/* Menu Sections */}
          <div className="p-4 space-y-6 overflow-y-auto max-h-[calc(100vh-5rem)]">
            {/* Section 1: MENU */}
            <div>
              {sidebarOpen && (
                <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider px-3 mb-2 block">
                  MENU
                </span>
              )}
              <nav className="space-y-1">
                <button
                  onClick={() => setActiveMenu('dashboard')}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl font-medium text-sm transition-all ${
                    activeMenu === 'dashboard'
                      ? 'bg-blue-50 dark:bg-blue-500/10 text-[#3b82f6] font-semibold shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <LayoutDashboard className="w-5 h-5 text-[#3b82f6]" />
                    {sidebarOpen && <span>Dashboard</span>}
                  </div>
                  {sidebarOpen && <ChevronDown className="w-4 h-4 text-slate-400" />}
                </button>

                {/* AI Extractor Menu (Main App Link) */}
                <Link
                  href="/extract"
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl font-medium text-sm text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white transition-all no-underline group"
                >
                  <div className="flex items-center gap-3">
                    <Sparkles className="w-5 h-5 text-amber-500 group-hover:scale-110 transition-transform" />
                    {sidebarOpen && <span>AI Extractor</span>}
                  </div>
                  {sidebarOpen && (
                    <div className="flex items-center gap-1.5">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400">
                        NEW
                      </span>
                      <ChevronRight className="w-4 h-4 text-slate-400" />
                    </div>
                  )}
                </Link>

                <button
                  onClick={() => setActiveMenu('analytics')}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl font-medium text-sm transition-all ${
                    activeMenu === 'analytics'
                      ? 'bg-blue-50 dark:bg-blue-500/10 text-[#3b82f6] font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <BarChart3 className="w-5 h-5 text-indigo-500" />
                    {sidebarOpen && <span>Analytics</span>}
                  </div>
                  {sidebarOpen && <ChevronRight className="w-4 h-4 text-slate-400" />}
                </button>

                <button
                  onClick={() => setActiveMenu('calendar')}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl font-medium text-sm text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white transition-all"
                >
                  <div className="flex items-center gap-3">
                    <Calendar className="w-5 h-5 text-purple-500" />
                    {sidebarOpen && <span>Calendar</span>}
                  </div>
                </button>

                <button
                  onClick={() => setActiveMenu('profile')}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl font-medium text-sm text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white transition-all"
                >
                  <div className="flex items-center gap-3">
                    <Users className="w-5 h-5 text-sky-500" />
                    {sidebarOpen && <span>User Profile</span>}
                  </div>
                </button>

                <button
                  onClick={() => setActiveMenu('schemas')}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl font-medium text-sm transition-all ${
                    activeMenu === 'schemas'
                      ? 'bg-blue-50 dark:bg-blue-500/10 text-[#3b82f6] font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Database className="w-5 h-5 text-emerald-500" />
                    {sidebarOpen && <span>AI Schemas</span>}
                  </div>
                  {sidebarOpen && (
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400">
                      4
                    </span>
                  )}
                </button>

                <button
                  onClick={() => setActiveMenu('tables')}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl font-medium text-sm text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white transition-all"
                >
                  <div className="flex items-center gap-3">
                    <Table className="w-5 h-5 text-pink-500" />
                    {sidebarOpen && <span>Tables</span>}
                  </div>
                  {sidebarOpen && <ChevronRight className="w-4 h-4 text-slate-400" />}
                </button>

                <button
                  onClick={() => setActiveMenu('layouts')}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl font-medium text-sm text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white transition-all"
                >
                  <div className="flex items-center gap-3">
                    <Layers className="w-5 h-5 text-cyan-500" />
                    {sidebarOpen && <span>Layouts</span>}
                  </div>
                  {sidebarOpen && (
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400">
                      NEW
                    </span>
                  )}
                </button>
              </nav>
            </div>

            {/* Section 2: SUPPORT */}
            <div className="pt-2 border-t border-slate-100 dark:border-white/5">
              {sidebarOpen && (
                <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider px-3 mb-2 block">
                  SUPPORT
                </span>
              )}
              <nav className="space-y-1">
                <button className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl font-medium text-sm text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-white/5 transition-all">
                  <div className="flex items-center gap-3">
                    <MessageSquare className="w-5 h-5 text-blue-500" />
                    {sidebarOpen && <span>Chat & AI Help</span>}
                  </div>
                </button>
                <button className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl font-medium text-sm text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-white/5 transition-all">
                  <div className="flex items-center gap-3">
                    <HelpCircle className="w-5 h-5 text-orange-500" />
                    {sidebarOpen && <span>Support</span>}
                  </div>
                  {sidebarOpen && (
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600">
                      NEW
                    </span>
                  )}
                </button>
                <button className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl font-medium text-sm text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-white/5 transition-all">
                  <div className="flex items-center gap-3">
                    <Mail className="w-5 h-5 text-teal-500" />
                    {sidebarOpen && <span>Email Reports</span>}
                  </div>
                </button>
              </nav>
            </div>
          </div>
        </div>

          {/* Sidebar Pro Banner / Backend Status Footer */}
          {sidebarOpen && (
            <div className="p-4 m-3 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 dark:from-white/10 dark:to-white/5 text-white shadow-lg">
              <div className="flex items-center gap-2 mb-2">
                <div className={`w-2.5 h-2.5 rounded-full ${backendOnline ? 'bg-emerald-400 animate-ping' : 'bg-red-400'}`} />
                <span className="text-xs font-semibold">
                  {backendOnline ? 'Ollama AI: Online' : 'AI Engine: Offline'}
                </span>
              </div>
              <p className="text-[11px] text-slate-300 leading-relaxed mb-3">
                ประมวลผล PDF สู่ JSON แบบ Local 100% รวดเร็ว ปลอดภัย ไม่ส่งข้อมูลออกภายนอก
              </p>
              <Link
                href="/extract"
                className="w-full py-2 px-3 rounded-xl bg-[#3b82f6] hover:bg-blue-600 text-white text-xs font-bold text-center block transition-all shadow-sm no-underline"
              >
                เปิด Extractor ทันที 🚀
              </Link>
            </div>
          )}
        </aside>

      {/* ----------------- MAIN AREA ----------------- */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        
        {/* Top Header Navbar */}
        <header className="h-16 bg-white dark:bg-[#12131a] border-b border-slate-200 dark:border-white/10 px-6 flex items-center justify-between sticky top-0 z-30 shrink-0 shadow-sm">
          {/* Left: Sidebar Toggle & Search Bar */}
          <div className="flex items-center gap-4 flex-1 max-w-xl">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors border border-slate-200 dark:border-white/10"
              title="Toggle Sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Search Input with TailAdmin style ⌘K */}
            <div className="relative w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search or type command..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-12 py-2 rounded-xl bg-slate-100 dark:bg-[#1c1d2a] border-none text-sm text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/50 transition-all"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 px-1.5 py-0.5 rounded bg-white dark:bg-white/10 text-[11px] font-mono font-semibold text-slate-400 shadow-sm">
                ⌘K
              </span>
            </div>
          </div>

          {/* Right Icons: Theme Toggle, Notifications, Profile */}
          <div className="flex items-center gap-3">
            {/* Live Status Badge (Top header) */}
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-white/5 text-xs font-medium border border-slate-200 dark:border-white/10">
              <span className={`w-2 h-2 rounded-full ${backendOnline ? 'bg-emerald-500' : 'bg-red-500'}`} />
              <span className="text-slate-600 dark:text-slate-300">
                {backendOnline ? 'AI Connected' : 'Check API Port 5080'}
              </span>
            </div>

            {/* Dark/Light Mode Toggle */}
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2.5 rounded-xl bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/10 transition-colors border border-slate-200 dark:border-white/10 relative"
              title="Toggle Light/Dark Theme"
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
            </button>

            {/* Notification Bell */}
            <button className="p-2.5 rounded-xl bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/10 transition-colors border border-slate-200 dark:border-white/10 relative">
              <Bell className="w-4 h-4" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-orange-500 rounded-full ring-2 ring-white dark:ring-[#12131a]" />
            </button>

            {/* User Profile */}
            <div className="flex items-center gap-3 pl-3 border-l border-slate-200 dark:border-white/10">
              <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#3b82f6] to-indigo-600 flex items-center justify-center text-white font-bold text-xs shadow-md">
                AD
              </div>
              <div className="hidden md:block">
                <div className="text-sm font-bold text-slate-800 dark:text-white leading-tight">
                  Adisorn W.
                </div>
                <div className="text-[11px] text-slate-400">Executive Admin</div>
              </div>
              <ChevronDown className="w-4 h-4 text-slate-400 hidden md:block" />
            </div>
          </div>
        </header>

        {/* Dashboard Content Grid */}
        <main className="flex-1 overflow-y-auto p-6 space-y-6 bg-[#f8fafc] dark:bg-[#0a0b0f]">
          
          {/* Quick Banner for Main System Access */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white shadow-lg flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center text-xl shrink-0 font-bold">
                🚀
              </div>
              <div>
                <h2 className="text-base font-bold">ต้องการใช้งานเครื่องมือแปลง PDF เป็น JSON หลักใช่ไหม?</h2>
                <p className="text-xs text-blue-100">
                  เข้าสู่หน้าระบบสกัดข้อมูล วาดกล่องพื้นที่ Mapping หน้าจอ และทดสอบ Ollama AI ได้ทันทีที่นี่
                </p>
              </div>
            </div>
            <Link
              href="/extract"
              className="px-5 py-2.5 rounded-xl bg-white text-blue-600 hover:bg-blue-50 font-bold text-xs shadow-md transition-all whitespace-nowrap no-underline transform hover:-translate-y-0.5 flex items-center gap-1.5"
            >
              <span>เปิด AI Extractor</span>
              <ExternalLink className="w-4 h-4" />
            </Link>
          </div>

          {activeMenu === 'dashboard' ? (
            <>
              {/* ----------------- TOP ROW: 2 STATS CARDS + GAUGE TARGET CARD ----------------- */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Left 2 Cols: 2 Cards side by side */}
                <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-6">
                  
                  {/* Card 1: Customers / Clients */}
                  <div className="bg-white dark:bg-[#161720] rounded-2xl p-6 border border-slate-200/80 dark:border-white/10 shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
                    <div>
                      <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-500/10 flex items-center justify-center text-[#3b82f6] mb-4">
                        <Users className="w-6 h-6" />
                      </div>
                      <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
                        Customers / Active Clients
                      </span>
                      <div className="flex items-baseline justify-between mt-2">
                        <span className="text-3xl font-extrabold text-slate-800 dark:text-white">
                          3,782
                        </span>
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-bold">
                          <ArrowUp className="w-3.5 h-3.5" />
                          <span>11.01%</span>
                        </span>
                      </div>
                    </div>
                    <div className="mt-4 pt-4 border-t border-slate-100 dark:border-white/5 text-xs text-slate-400 flex items-center justify-between">
                      <span>ERP & Webhook connected</span>
                      <span className="font-semibold text-slate-600 dark:text-slate-300">24 Endpoints</span>
                    </div>
                  </div>

                  {/* Card 2: Orders / Processed Docs */}
                  <div className="bg-white dark:bg-[#161720] rounded-2xl p-6 border border-slate-200/80 dark:border-white/10 shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
                    <div>
                      <div className="w-12 h-12 rounded-xl bg-purple-50 dark:bg-purple-500/10 flex items-center justify-center text-purple-600 dark:text-purple-400 mb-4">
                        <Box className="w-6 h-6" />
                      </div>
                      <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
                        Orders / Processed PDF Docs
                      </span>
                      <div className="flex items-baseline justify-between mt-2">
                        <span className="text-3xl font-extrabold text-slate-800 dark:text-white">
                          5,359
                        </span>
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-bold">
                          <ArrowUp className="w-3.5 h-3.5" />
                          <span>18.25%</span>
                        </span>
                      </div>
                    </div>
                    <div className="mt-4 pt-4 border-t border-slate-100 dark:border-white/5 text-xs text-slate-400 flex items-center justify-between">
                      <span>AI Accuracy score</span>
                      <span className="font-semibold text-emerald-600">99.4% Average</span>
                    </div>
                  </div>

                  {/* Monthly Sales / Extractions Volume Chart Card (Spanning 2 columns under the top 2 cards) */}
                  <div className="sm:col-span-2 bg-white dark:bg-[#161720] rounded-2xl p-6 border border-slate-200/80 dark:border-white/10 shadow-sm flex flex-col justify-between">
                    <div className="flex items-center justify-between mb-6">
                      <div>
                        <h3 className="text-base font-bold text-slate-800 dark:text-white">
                          Monthly Extractions
                        </h3>
                        <p className="text-xs text-slate-400 mt-0.5">
                          ปริมาณการแปลงเอกสารและดึงข้อมูลของระบบ (AI Processing Volume)
                        </p>
                      </div>
                      <button className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-white/5 text-slate-400">
                        <span className="text-xl leading-none">⋮</span>
                      </button>
                    </div>

                    {/* Simulated Bar Chart (TailAdmin Style) */}
                    <div className="h-48 flex items-end justify-between gap-2 pt-6 border-b border-slate-100 dark:border-white/5 pb-3">
                      {MONTHLY_DATA.map((item, idx) => {
                        const heightPercent = (item.value / 400) * 100;
                        return (
                          <div key={idx} className="flex-1 flex flex-col items-center gap-2 group h-full justify-end">
                            <div className="relative w-full flex justify-center">
                              {/* Hover tooltip */}
                              <span className="absolute -top-7 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-800 text-white text-[10px] py-1 px-1.5 rounded font-mono pointer-events-none z-10 shadow-md">
                                {item.value}
                              </span>
                              {/* Bar */}
                              <div
                                style={{ height: `${heightPercent}%` }}
                                className="w-3 sm:w-5 bg-[#3b82f6] group-hover:bg-blue-500 rounded-t-md transition-all duration-300 shadow-sm"
                              />
                            </div>
                            <span className="text-[10px] font-semibold text-slate-400 group-hover:text-slate-700 dark:group-hover:text-white">
                              {item.month}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    <div className="flex items-center justify-between pt-3 text-xs text-slate-400">
                      <span>Y-Axis: Volume (0 - 400 docs/month)</span>
                      <span className="font-semibold text-[#3b82f6]">Total: 2,880 docs</span>
                    </div>
                  </div>

                </div>

                {/* Right 1 Col: Monthly Target / Gauge Chart Card */}
                <div className="bg-white dark:bg-[#161720] rounded-2xl p-6 border border-slate-200/80 dark:border-white/10 shadow-sm flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-base font-bold text-slate-800 dark:text-white">
                        Monthly Target
                      </h3>
                      <button className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-white/5 text-slate-400">
                        <span className="text-xl leading-none">⋮</span>
                      </button>
                    </div>
                    <p className="text-xs text-slate-400 mb-8">
                      Target you've set for each month (AI Extracted Volume)
                    </p>

                    {/* SVG Gauge Chart Arch */}
                    <div className="relative flex flex-col items-center justify-center my-6">
                      <svg className="w-56 h-28 overflow-visible" viewBox="0 0 200 100">
                        {/* Background Arch */}
                        <path
                          d="M 20 90 A 80 80 0 0 1 180 90"
                          fill="none"
                          stroke={darkMode ? 'rgba(255,255,255,0.08)' : '#f1f5f9'}
                          strokeWidth="16"
                          strokeLinecap="round"
                        />
                        {/* Active Blue Arch (75.55%) */}
                        <path
                          d="M 20 90 A 80 80 0 0 1 150 25"
                          fill="none"
                          stroke="#3b82f6"
                          strokeWidth="16"
                          strokeLinecap="round"
                          className="drop-shadow-md"
                        />
                      </svg>
                      {/* Center Content */}
                      <div className="absolute top-12 flex flex-col items-center">
                        <span className="text-3xl font-extrabold text-slate-800 dark:text-white tracking-tight">
                          75.55%
                        </span>
                        <span className="mt-1 px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 text-[11px] font-bold">
                          +10%
                        </span>
                      </div>
                    </div>

                    <p className="text-xs text-center text-slate-500 dark:text-slate-400 px-4 leading-relaxed mt-4">
                      You extracted <span className="font-bold text-slate-800 dark:text-white">1,482 docs</span> today, it's higher than last month. Keep up your good work!
                    </p>
                  </div>

                  {/* 3 Bottom Metrics */}
                  <div className="grid grid-cols-3 gap-2 pt-6 mt-6 border-t border-slate-100 dark:border-white/5 text-center">
                    <div>
                      <span className="text-[11px] text-slate-400 block mb-1">Target</span>
                      <span className="text-sm font-bold text-slate-800 dark:text-white flex items-center justify-center gap-0.5">
                        2,000 <ArrowDown className="w-3 h-3 text-red-500" />
                      </span>
                    </div>
                    <div>
                      <span className="text-[11px] text-slate-400 block mb-1">Revenue/Value</span>
                      <span className="text-sm font-bold text-slate-800 dark:text-white flex items-center justify-center gap-0.5">
                        $20K <ArrowUp className="w-3 h-3 text-emerald-500" />
                      </span>
                    </div>
                    <div>
                      <span className="text-[11px] text-slate-400 block mb-1">Today</span>
                      <span className="text-sm font-bold text-slate-800 dark:text-white flex items-center justify-center gap-0.5">
                        124 <ArrowUp className="w-3 h-3 text-emerald-500" />
                      </span>
                    </div>
                  </div>
                </div>

              </div>

              {/* ----------------- BOTTOM SECTION: STATISTICS CARD & CLIENT TABLE ----------------- */}
              <div className="bg-white dark:bg-[#161720] rounded-2xl p-6 border border-slate-200/80 dark:border-white/10 shadow-sm">
                
                {/* Header with Period Filters & Date Picker */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-100 dark:border-white/5">
                  <div>
                    <h3 className="text-base font-bold text-slate-800 dark:text-white">
                      Statistics & Recent Client Documents
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Target you've set for each month & Real-time AI Extraction Logs
                    </p>
                  </div>

                  <div className="flex items-center flex-wrap gap-2">
                    {/* Period Switcher */}
                    <div className="flex items-center bg-slate-100 dark:bg-[#1c1d2a] p-1 rounded-xl text-xs font-semibold">
                      {(['Monthly', 'Quarterly', 'Annually'] as const).map((period) => (
                        <button
                          key={period}
                          onClick={() => setSelectedPeriod(period)}
                          className={`px-3 py-1.5 rounded-lg transition-all ${
                            selectedPeriod === period
                              ? 'bg-white dark:bg-[#3b82f6] text-slate-800 dark:text-white shadow-sm'
                              : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'
                          }`}
                        >
                          {period}
                        </button>
                      ))}
                    </div>

                    {/* Date Picker Button */}
                    <button className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-[#1c1d2a] hover:bg-slate-200 dark:hover:bg-white/10 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors">
                      <Calendar className="w-4 h-4 text-[#3b82f6]" />
                      <span>Jun 25 to Jul 01</span>
                    </button>
                  </div>
                </div>

                {/* Simulated Area Chart / Trend Line */}
                <div className="py-6 border-b border-slate-100 dark:border-white/5">
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-2 font-mono">
                    <span>250</span>
                    <span>200</span>
                    <span>150</span>
                    <span>100</span>
                    <span>50</span>
                  </div>
                  {/* Visual Wave Simulation */}
                  <div className="h-32 w-full relative overflow-hidden rounded-xl bg-gradient-to-t from-blue-50/50 to-transparent dark:from-blue-500/5 flex items-end justify-between px-2 pt-4">
                    <svg className="w-full h-full overflow-visible" preserveAspectRatio="none" viewBox="0 0 100 50">
                      <path
                        d="M 0 40 Q 15 10, 30 25 T 60 15 T 85 30 T 100 5 L 100 50 L 0 50 Z"
                        fill="rgba(59, 130, 246, 0.15)"
                      />
                      <path
                        d="M 0 40 Q 15 10, 30 25 T 60 15 T 85 30 T 100 5"
                        fill="none"
                        stroke="#3b82f6"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>
                  <div className="flex items-center justify-between text-[11px] font-semibold text-slate-400 mt-2 px-2">
                    <span>Mon (Jun 25)</span>
                    <span>Tue (Jun 26)</span>
                    <span>Wed (Jun 27)</span>
                    <span>Thu (Jun 28)</span>
                    <span>Fri (Jun 29)</span>
                    <span>Sat (Jun 30)</span>
                    <span>Sun (Jul 01)</span>
                  </div>
                </div>

                {/* Table of Recent Documents (For Clients & Admin) */}
                <div className="pt-6">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-2">
                      <FileText className="w-4 h-4 text-[#3b82f6]" />
                      <span>Recent Extraction Transactions (รายการเอกสารล่าสุด)</span>
                    </h4>
                    <Link
                      href="/extract"
                      className="text-xs font-semibold text-[#3b82f6] hover:underline flex items-center gap-1 no-underline"
                    >
                      <span>เปิดในตัวสกัดข้อมูลหลัก</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-100 dark:border-white/5 text-slate-400 text-xs font-semibold uppercase tracking-wider">
                          <th className="pb-3 pl-2">Document File</th>
                          <th className="pb-3">Client Organization</th>
                          <th className="pb-3">Type</th>
                          <th className="pb-3">Accuracy</th>
                          <th className="pb-3">Value</th>
                          <th className="pb-3">Status</th>
                          <th className="pb-3 text-right pr-2">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-white/5 text-xs">
                        {MOCK_RECENT_DOCS.map((doc) => (
                          <tr key={doc.id} className="hover:bg-slate-50/80 dark:hover:bg-white/[0.02] transition-colors group">
                            <td className="py-3.5 pl-2 font-medium text-slate-800 dark:text-white flex items-center gap-2.5">
                              <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-500/10 flex items-center justify-center text-[#3b82f6] shrink-0 font-bold">
                                PDF
                              </div>
                              <div>
                                <div className="text-sm font-bold text-slate-800 dark:text-white group-hover:text-[#3b82f6] transition-colors">
                                  {doc.name}
                                </div>
                                <div className="text-[10px] text-slate-400">{doc.size} • {doc.date}</div>
                              </div>
                            </td>
                            <td className="py-3.5 text-slate-600 dark:text-slate-300 font-medium">{doc.client}</td>
                            <td className="py-3.5 text-slate-500 dark:text-slate-400">{doc.type}</td>
                            <td className="py-3.5 font-bold text-emerald-600 dark:text-emerald-400">{doc.accuracy}</td>
                            <td className="py-3.5 font-semibold text-slate-700 dark:text-slate-200">{doc.amount}</td>
                            <td className="py-3.5">
                              {doc.status === 'completed' ? (
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold text-[11px]">
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  <span>Completed</span>
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 font-bold text-[11px] animate-pulse">
                                  <Clock className="w-3.5 h-3.5 animate-spin" />
                                  <span>Processing...</span>
                                </span>
                              )}
                            </td>
                            <td className="py-3.5 text-right pr-2">
                              <button
                                onClick={() => setShowJsonModal(doc.name)}
                                className="px-3 py-1 rounded-lg bg-slate-100 dark:bg-white/5 hover:bg-[#3b82f6] hover:text-white text-slate-600 dark:text-slate-300 transition-colors text-xs font-semibold shadow-sm"
                              >
                                View JSON
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>
            </>
          ) : (
            /* Submenu placeholders when clicking other left sidebar menus */
            <div className="bg-white dark:bg-[#161720] rounded-2xl p-8 border border-slate-200/80 dark:border-white/10 shadow-sm text-center py-16">
              <div className="w-16 h-16 rounded-2xl bg-blue-50 dark:bg-blue-500/10 flex items-center justify-center text-[#3b82f6] mx-auto mb-4">
                <Layers className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-2">
                {activeMenu.toUpperCase()} Section
              </h3>
              <p className="text-xs text-slate-400 max-w-md mx-auto mb-6">
                ส่วนจัดการข้อมูลสำหรับหมวดหมู่ {activeMenu} ของ TailAdmin Portal สำหรับนำเสนอให้ลูกค้าและผู้ดูแลระบบ
              </p>
              <Link
                href="/extract"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#3b82f6] text-white text-xs font-bold shadow-md hover:bg-blue-600 transition-all no-underline"
              >
                <span>🚀 เข้าสู่ระบบ AI Extractor หลัก</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          )}

        </main>
      </div>

      {/* JSON Modal */}
      {showJsonModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-fadeIn">
          <div className="bg-white dark:bg-[#161720] border border-slate-200 dark:border-white/10 rounded-2xl max-w-2xl w-full p-6 shadow-2xl relative">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-white/10 mb-4">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-[#3b82f6]" />
                <h3 className="text-base font-bold text-slate-800 dark:text-white">
                  JSON Extracted Result: <span className="text-[#3b82f6] font-mono">{showJsonModal}</span>
                </h3>
              </div>
              <button
                onClick={() => setShowJsonModal(null)}
                className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-white/5 hover:bg-slate-200 flex items-center justify-center text-slate-500"
              >
                ✕
              </button>
            </div>

            <div className="bg-slate-900 text-emerald-400 rounded-xl p-4 font-mono text-xs overflow-auto max-h-[400px] border border-slate-800 shadow-inner">
              <pre>{JSON.stringify(
                {
                  docId: showJsonModal,
                  processedAt: new Date().toISOString(),
                  aiEngine: 'Ollama Llama-3 (Local GPU)',
                  confidence: 0.998,
                  client: 'SCG Logistics Public Co., Ltd.',
                  extractedData: {
                    InvoiceNo: 'INV-2026-0092',
                    Date: '2026-07-01',
                    TotalAmount: 13375.00,
                    VatAmount: 875.00,
                    Status: 'VERIFIED_BY_LOCAL_AI',
                  },
                },
                null,
                2
              )}</pre>
            </div>

            <div className="flex items-center justify-between mt-6 pt-4 border-t border-slate-100 dark:border-white/10">
              <span className="text-xs text-slate-400">⚡ 100% Local On-Premises Privacy AI</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowJsonModal(null)}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-white/10 hover:bg-slate-200 text-slate-700 dark:text-white text-xs font-semibold"
                >
                  Close
                </button>
                <Link
                  href="/extract"
                  className="px-4 py-2 rounded-xl bg-[#3b82f6] hover:bg-blue-600 text-white text-xs font-bold no-underline flex items-center gap-1.5"
                >
                  <span>Open Mapping Editor</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
