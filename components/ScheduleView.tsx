
import React from 'react';
import { StudyPlan } from '../types';
import { Calendar, Clock, CheckCircle2 } from 'lucide-react';

interface ScheduleViewProps {
  plans: StudyPlan[];
}

export const ScheduleView: React.FC<ScheduleViewProps> = ({ plans }) => {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {plans.map((plan) => (
          <div key={plan.day} className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <span className="flex items-center gap-2 text-blue-600 font-bold">
                <Calendar className="w-5 h-5" /> Day {plan.day}
              </span>
              <span className="flex items-center gap-1 text-slate-400 text-xs font-medium">
                <Clock className="w-3 h-3" /> {plan.duration}
              </span>
            </div>
            <h4 className="text-lg font-bold text-slate-800 mb-4">{plan.topic}</h4>
            <ul className="space-y-3">
              {plan.tasks.map((task, idx) => (
                <li key={idx} className="flex items-start gap-3 text-sm text-slate-600">
                  <CheckCircle2 className="w-4 h-4 text-slate-300 mt-0.5 flex-shrink-0" />
                  <span>{task}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
};
