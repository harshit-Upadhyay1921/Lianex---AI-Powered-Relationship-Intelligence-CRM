import { Outlet } from "react-router-dom";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";

function ProtectedLayout() {
  return (
    <div className="flex min-h-screen bg-matte-black bg-grid-blocks relative overflow-x-hidden">
      {/* Ambient premium purple glow effects */}
      <div 
        aria-hidden="true"
        className="pointer-events-none absolute top-[-100px] left-[-100px] h-[500px] w-[500px] rounded-full bg-brand-purple/5 blur-[120px]" 
      />
      <div 
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[-100px] right-[-100px] h-[500px] w-[500px] rounded-full bg-brand-purple/5 blur-[120px]" 
      />

      <Sidebar />

      <div className="flex-1 flex flex-col relative z-10">
        <Navbar />

        <main className="flex-1 px-8 pb-12 pt-24">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default ProtectedLayout;