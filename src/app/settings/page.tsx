"use client";

import { 
  User, 
  Palette, 
  Bot, 
  Bell, 
  Shield, 
  LogOut,
  KeyRound,
  Save,
  CheckCircle2
} from "lucide-react";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useRouter } from "next/navigation";

export default function SettingsPage() {
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await signOut(auth);
      router.push("/login");
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50/50 pb-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        
        {/* Header */}
        <div className="mb-10">
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Settings</h1>
          <p className="mt-2 text-gray-500">Manage your CampusGPT preferences and account settings.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          
          {/* Main Content Area */}
          <div className="md:col-span-8 space-y-6">
            
            {/* Profile Section */}
            <section className="bg-white/80 backdrop-blur-xl rounded-2xl border border-gray-200/60 shadow-sm overflow-hidden transition-all hover:shadow-md">
              <div className="p-6 border-b border-gray-100/80 flex items-center gap-3">
                <div className="bg-blue-50 p-2 rounded-lg text-blue-600">
                  <User size={20} />
                </div>
                <h2 className="text-xl font-semibold text-gray-800">Profile</h2>
              </div>
              <div className="p-6 space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-gray-700">Full Name</label>
                    <input type="text" defaultValue="John Doe" className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-gray-700">Email Address</label>
                    <input type="email" defaultValue="john.doe@sathyabama.edu.in" className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-gray-700">Student ID / Roll Number</label>
                    <input type="text" defaultValue="4123000" className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-gray-700">Department</label>
                    <select className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all appearance-none">
                      <option>Computer Science</option>
                      <option>Information Technology</option>
                      <option>ECE</option>
                    </select>
                  </div>
                  <div className="space-y-1.5 sm:col-span-2">
                    <label className="text-sm font-medium text-gray-700">Academic Year</label>
                    <select className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all appearance-none">
                      <option>1st Year</option>
                      <option>2nd Year</option>
                      <option>3rd Year</option>
                      <option>4th Year</option>
                    </select>
                  </div>
                </div>
                
                <div className="pt-4 border-t border-gray-100 flex justify-end">
                  <button className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-xl font-medium transition-colors shadow-sm shadow-blue-200">
                    <Save size={18} />
                    Save Changes
                  </button>
                </div>
              </div>
            </section>

            {/* Appearance Section */}
            <section className="bg-white/80 backdrop-blur-xl rounded-2xl border border-gray-200/60 shadow-sm overflow-hidden transition-all hover:shadow-md">
              <div className="p-6 border-b border-gray-100/80 flex items-center gap-3">
                <div className="bg-purple-50 p-2 rounded-lg text-purple-600">
                  <Palette size={20} />
                </div>
                <h2 className="text-xl font-semibold text-gray-800">Appearance</h2>
              </div>
              <div className="p-6">
                <div className="grid grid-cols-3 gap-4">
                  <button className="flex flex-col items-center gap-3 p-4 rounded-xl border-2 border-purple-500 bg-purple-50/30 transition-all">
                    <div className="w-16 h-12 bg-white rounded-lg border border-gray-200 shadow-sm flex items-center justify-center">
                       <div className="w-8 h-8 rounded-full bg-yellow-100"></div>
                    </div>
                    <span className="text-sm font-medium text-purple-700 flex items-center gap-1.5">
                      <CheckCircle2 size={16} /> Light
                    </span>
                  </button>
                  <button className="flex flex-col items-center gap-3 p-4 rounded-xl border-2 border-transparent bg-gray-50 hover:bg-gray-100 transition-all text-gray-500">
                    <div className="w-16 h-12 bg-gray-900 rounded-lg border border-gray-700 shadow-sm flex items-center justify-center">
                       <div className="w-8 h-8 rounded-full bg-gray-800"></div>
                    </div>
                    <span className="text-sm font-medium">Dark</span>
                  </button>
                  <button className="flex flex-col items-center gap-3 p-4 rounded-xl border-2 border-transparent bg-gray-50 hover:bg-gray-100 transition-all text-gray-500">
                    <div className="w-16 h-12 bg-gradient-to-r from-white to-gray-900 rounded-lg border border-gray-300 shadow-sm"></div>
                    <span className="text-sm font-medium">System</span>
                  </button>
                </div>
              </div>
            </section>

            {/* AI Settings Section */}
            <section className="bg-white/80 backdrop-blur-xl rounded-2xl border border-gray-200/60 shadow-sm overflow-hidden transition-all hover:shadow-md">
              <div className="p-6 border-b border-gray-100/80 flex items-center gap-3">
                <div className="bg-indigo-50 p-2 rounded-lg text-indigo-600">
                  <Bot size={20} />
                </div>
                <h2 className="text-xl font-semibold text-gray-800">AI Settings</h2>
              </div>
              <div className="p-6 space-y-4">
                <h3 className="font-medium text-gray-900 mb-3">Response Style</h3>
                <div className="flex bg-gray-100/80 p-1 rounded-xl">
                  <button className="flex-1 py-2 text-sm font-medium rounded-lg text-gray-600 hover:text-gray-900 hover:bg-white/50 transition-all">Fast</button>
                  <button className="flex-1 py-2 text-sm font-medium rounded-lg bg-white shadow-sm text-indigo-600 transition-all">Balanced</button>
                  <button className="flex-1 py-2 text-sm font-medium rounded-lg text-gray-600 hover:text-gray-900 hover:bg-white/50 transition-all">Detailed</button>
                </div>
              </div>
            </section>

          </div>

          {/* Sidebar Area */}
          <div className="md:col-span-4 space-y-6">
            
            {/* Notifications */}
            <section className="bg-white/80 backdrop-blur-xl rounded-2xl border border-gray-200/60 shadow-sm overflow-hidden transition-all hover:shadow-md">
              <div className="p-5 border-b border-gray-100/80 flex items-center gap-3">
                <div className="bg-orange-50 p-1.5 rounded-lg text-orange-500">
                  <Bell size={18} />
                </div>
                <h2 className="text-lg font-semibold text-gray-800">Notifications</h2>
              </div>
              <div className="p-5 space-y-5">
                {[
                  { label: "Push Notifications", checked: true },
                  { label: "Placement Alerts", checked: true },
                  { label: "Event Notifications", checked: true },
                ].map((item, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <span className="text-sm text-gray-700">{item.label}</span>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" className="sr-only peer" defaultChecked={item.checked} />
                      <div className="w-9 h-5 bg-gray-200 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-orange-500"></div>
                    </label>
                  </div>
                ))}
              </div>
            </section>

            {/* Privacy & Security */}
            <section className="bg-white/80 backdrop-blur-xl rounded-2xl border border-gray-200/60 shadow-sm overflow-hidden transition-all hover:shadow-md">
              <div className="p-5 border-b border-gray-100/80 flex items-center gap-3">
                <div className="bg-emerald-50 p-1.5 rounded-lg text-emerald-600">
                  <Shield size={18} />
                </div>
                <h2 className="text-lg font-semibold text-gray-800">Security</h2>
              </div>
              <div className="p-2">
                <button className="w-full flex items-center gap-3 px-3 py-3 text-sm text-gray-700 hover:bg-gray-50 rounded-xl transition-colors text-left">
                  <KeyRound size={16} className="text-gray-400" /> Change Password
                </button>
                <button 
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-3 py-3 text-sm text-red-600 hover:bg-red-50 rounded-xl transition-colors text-left font-medium"
                >
                  <LogOut size={16} /> Logout
                </button>
              </div>
            </section>

          </div>
        </div>

      </div>
    </div>
  );
}
