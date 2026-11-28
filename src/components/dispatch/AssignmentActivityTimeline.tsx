import React from 'react';
import { Bike, Clock } from 'lucide-react';
import { DispatchAssignmentActivity } from '../../data/dispatchMockData';

interface AssignmentActivityTimelineProps {
  activities: DispatchAssignmentActivity[];
}

export const AssignmentActivityTimeline: React.FC<AssignmentActivityTimelineProps> = ({
  activities,
}) => {
  return (
    <div className="neu-surface rounded-2xl p-5">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="font-display text-base font-bold text-[#17251D]">Assignment Activity</h2>
          <p className="text-xs text-[#718078]">Recent dispatch & reassignment log</p>
        </div>
        <Clock className="h-4 w-4 text-[#718078]" />
      </div>

      <div className="relative space-y-4 pl-5 before:absolute before:top-2 before:bottom-2 before:left-[9px] before:w-[2px] before:bg-[#E6EBE5]">
        {activities.slice(0, 8).map((act) => (
          <div key={act.id} className="relative flex items-start justify-between gap-3">
            <span className="absolute top-1 -left-5 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-[#174D35] text-[#B7E66B] shadow-sm">
              <Bike className="h-2.5 w-2.5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-[#17251D]">
                <span className="font-mono text-[#174D35]">{act.orderId}</span>{' '}
                {act.action.toLowerCase()} to{' '}
                <span className="text-[#2E8B57]">{act.partnerName}</span>
              </p>
              <p className="mt-0.5 text-[11px] text-[#718078]">By {act.assignedBy}</p>
            </div>
            <span className="shrink-0 font-mono text-[11px] text-[#718078]">{act.assignedAt}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
