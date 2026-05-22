'use client'

import { useState } from 'react'
import { X } from 'lucide-react'
import { DOMAINS } from '@/lib/constants/navigation'
import { useDomainStore } from '@/lib/store/domain.store'

interface AppLauncherProps {
  open: boolean
  onClose: () => void
}

export function AppLauncher({ open, onClose }: AppLauncherProps) {
  const { currentDomain, setCurrentDomain } = useDomainStore()

  if (!open) return null

  const handleDomainClick = (domain: typeof DOMAINS[0]['key']) => {
    setCurrentDomain(domain)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white/95 rounded-3xl shadow-[0_32px_80px_-32px_rgba(15,23,42,0.35)] w-full max-w-md backdrop-blur-xl border border-omni-gray-200">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-omni-gray-200">
          <h2 className="text-lg font-semibold text-omni-gray-900">App Launcher</h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-omni-gray-100 rounded-md text-omni-gray-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Domain Grid */}
        <div className="p-6">
          <div className="grid grid-cols-2 gap-4">
            {DOMAINS.map((domain) => (
              <button
                key={domain.key}
                onClick={() => handleDomainClick(domain.key)}
                className={`p-4 rounded-lg border-2 transition-all flex flex-col items-center gap-3 ${
                  currentDomain === domain.key
                    ? 'border-omni-orange bg-omni-orange/5'
                    : 'border-omni-gray-200 hover:border-omni-orange hover:bg-omni-off-white'
                }`}
              >
                <div
                  className={`text-2xl ${
                    currentDomain === domain.key
                      ? 'text-omni-orange'
                      : 'text-omni-navy'
                  }`}
                >
                  ●
                </div>
                <span className="font-medium text-sm text-omni-gray-900">
                  {domain.label}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
