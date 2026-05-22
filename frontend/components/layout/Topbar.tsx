'use client'

import { useState } from 'react'
import { Menu, Search, Bell, LogOut, ChevronDown } from 'lucide-react'
import { AppLauncher } from '../navigation/AppLauncher'

interface TopbarProps {
  onMenuClick?: () => void
}

export function Topbar({ onMenuClick }: TopbarProps) {
  const [launcherOpen, setLauncherOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)

  return (
    <>
      <header className="bg-white/85 backdrop-blur-xl border-b border-omni-gray-200 sticky top-0 z-40 shadow-sm">
        <div className="flex items-center justify-between px-6 py-4 h-16">
          {/* Left Section */}
          <div className="flex items-center gap-4">
            <button
              onClick={onMenuClick}
              className="lg:hidden p-2 hover:bg-omni-gray-100 rounded-md text-omni-gray-700"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-lg font-bold text-omni-navy hidden sm:block">
              OMNITEK COCKPIT
            </div>
          </div>

          {/* Middle Section - Search */}
          <div className="hidden md:flex flex-1 max-w-xs mx-8 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-omni-gray-400" />
            <input
              type="text"
              placeholder="Search..."
              className="w-full pl-10 pr-4 py-2 bg-omni-gray-100 rounded-lg text-sm text-omni-gray-900 placeholder-omni-gray-400 focus:outline-none focus:ring-2 focus:ring-omni-orange"
            />
          </div>

          {/* Right Section */}
          <div className="flex items-center gap-4">
            {/* App Launcher */}
            <button
              onClick={() => setLauncherOpen(true)}
              className="p-2 hover:bg-omni-gray-100 rounded-md text-omni-gray-700 transition-colors"
              title="App Launcher"
            >
              <div className="w-5 h-5 grid grid-cols-2 gap-1">
                <div className="w-1.5 h-1.5 bg-current rounded-sm" />
                <div className="w-1.5 h-1.5 bg-current rounded-sm" />
                <div className="w-1.5 h-1.5 bg-current rounded-sm" />
                <div className="w-1.5 h-1.5 bg-current rounded-sm" />
              </div>
            </button>

            {/* Notifications */}
            <button
              className="relative p-2 hover:bg-omni-gray-100 rounded-md text-omni-gray-700 transition-colors"
              title="Notifications"
            >
              <Bell className="w-5 h-5" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
            </button>

            {/* User Menu */}
            <div className="relative ml-4">
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center gap-2 px-3 py-2 hover:bg-omni-gray-100 rounded-md text-omni-gray-700 transition-colors"
              >
                <div className="w-8 h-8 bg-omni-orange rounded-full flex items-center justify-center text-white text-sm font-semibold">
                  JD
                </div>
                <span className="hidden sm:inline text-sm font-medium">John Doe</span>
                <ChevronDown className="w-4 h-4" />
              </button>

              {/* User Dropdown */}
              {userMenuOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-omni-gray-200">
                  <div className="p-4 border-b border-omni-gray-200">
                    <p className="text-sm font-medium text-omni-gray-900">John Doe</p>
                    <p className="text-xs text-omni-gray-400">finance_manager</p>
                    <p className="text-xs text-omni-gray-400">SI - System Integrator</p>
                  </div>
                  <button className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors">
                    <LogOut className="w-4 h-4" />
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <AppLauncher open={launcherOpen} onClose={() => setLauncherOpen(false)} />
    </>
  )
}
