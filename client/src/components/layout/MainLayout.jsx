import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";

export default function MainLayout({ children }) {
  return <div className="min-h-screen bg-[#080d19] text-slate-200 lg:flex">
    <Sidebar />
    <div className="min-w-0 flex-1"><Navbar /><main className="p-4 sm:p-6 xl:p-8">{children ?? <Outlet />}</main></div>
  </div>;
}
