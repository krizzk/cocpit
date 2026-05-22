import React from 'react'
import { RequestLog } from '@/lib/types/disbursement'

interface RequestTimelineProps {
  logs: RequestLog[]
}

export const RequestTimeline: React.FC<RequestTimelineProps> = ({ logs }) => {
  if (!logs.length) {
    return <p className="text-sm text-omni-gray-500">No activity recorded yet.</p>
  }

  return (
    <div className="space-y-4">
      {[...logs]
        .reverse()
        .map((log, index) => (
          <div
            key={`${log.timestamp}-${index}`}
            className="flex flex-col gap-1 rounded-3xl border border-omni-gray-100 p-3 shadow-sm bg-white/95"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-omni-gray-900">{log.action}</p>
                <p className="text-[10px] uppercase tracking-wider text-omni-gray-500">
                  {log.actor_role}
                </p>
              </div>
              <span className="text-[11px] uppercase tracking-wider text-omni-gray-500">
                {new Date(log.timestamp).toLocaleString('id-ID', {
                  dateStyle: 'medium',
                  timeStyle: 'short',
                })}
              </span>
            </div>
            {log.note && <p className="text-xs italic text-omni-gray-500">{log.note}</p>}
          </div>
        ))}
    </div>
  )
}
