
import React from 'react';
import { JobNotification } from '../types';
import { 
  Building2, 
  ShieldCheck, 
  TrainFront, 
  Gavel, 
  Landmark, 
  Users,
  GraduationCap,
  ExternalLink,
  MapPin,
  CalendarDays
} from 'lucide-react';

interface JobBoardProps {
  jobs: JobNotification[];
  loading: boolean;
}

const getCategoryIcon = (category?: string) => {
  const cat = category?.toLowerCase() || '';
  if (cat.includes('banking')) return <Landmark className="w-5 h-5" />;
  if (cat.includes('defense') || cat.includes('police')) return <ShieldCheck className="w-5 h-5" />;
  if (cat.includes('railway')) return <TrainFront className="w-5 h-5" />;
  if (cat.includes('court') || cat.includes('legal')) return <Gavel className="w-5 h-5" />;
  return <Building2 className="w-5 h-5" />;
};

const getCategoryColor = (category?: string) => {
  const cat = category?.toLowerCase() || '';
  if (cat.includes('banking')) return 'bg-blue-50 text-blue-600 border-blue-100';
  if (cat.includes('defense')) return 'bg-emerald-50 text-emerald-600 border-emerald-100';
  if (cat.includes('railway')) return 'bg-orange-50 text-orange-600 border-orange-100';
  return 'bg-slate-50 text-slate-600 border-slate-100';
};

export const JobBoard: React.FC<JobBoardProps> = ({ jobs, loading }) => {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <div key={n} className="animate-pulse bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
            <div className="flex gap-4">
              <div className="w-12 h-12 bg-slate-100 rounded-2xl"></div>
              <div className="flex-1 space-y-3">
                <div className="h-4 bg-slate-200 rounded w-3/4"></div>
                <div className="h-3 bg-slate-100 rounded w-1/2"></div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {jobs.map((job) => (
        <div key={job.id} className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-slate-100 hover:border-blue-400 hover:shadow-2xl hover:shadow-blue-500/10 transition-all group relative overflow-hidden flex flex-col">
          {job.urgency === 'High' && (
            <div className="absolute top-4 right-4">
              <span className="flex items-center gap-1 text-[10px] font-black bg-red-500 text-white px-3 py-1 rounded-full animate-pulse">
                CLOSING SOON
              </span>
            </div>
          )}
          
          <div className="flex items-start gap-5 mb-6">
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 border ${getCategoryColor(job.category)} shadow-sm group-hover:scale-110 transition-transform`}>
              {getCategoryIcon(job.category)}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className={`text-[10px] font-black px-2.5 py-1 rounded-lg uppercase tracking-wider border ${getCategoryColor(job.category)}`}>
                  {job.category || 'Notification'}
                </span>
                <span className="flex items-center gap-1 text-[10px] font-bold text-slate-400 uppercase">
                  <MapPin className="w-3 h-3" /> Latest Update
                </span>
              </div>
              <h3 className="text-lg font-black text-slate-800 group-hover:text-blue-600 transition-colors leading-tight truncate">
                {job.title}
              </h3>
              <p className="text-xs font-bold text-slate-400 truncate uppercase mt-1 tracking-tight">{job.department}</p>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4 mb-6 flex-1">
            <div className="bg-slate-50 p-4 rounded-3xl space-y-1 group-hover:bg-blue-50 transition-colors">
              <div className="flex items-center gap-2 text-slate-400">
                <Users className="w-3 h-3" />
                <p className="text-[10px] font-black uppercase tracking-widest">Total Post</p>
              </div>
              <p className="text-sm font-black text-slate-800">{job.vacancies || 'Multiple'}</p>
            </div>
            <div className="bg-slate-50 p-4 rounded-3xl space-y-1 group-hover:bg-blue-50 transition-colors">
              <div className="flex items-center gap-2 text-slate-400">
                <GraduationCap className="w-3 h-3" />
                <p className="text-[10px] font-black uppercase tracking-widest">Eligibility</p>
              </div>
              <p className="text-sm font-black text-slate-800 truncate" title={job.qualification}>{job.qualification || job.eligibility}</p>
            </div>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-slate-50 mt-auto">
            <div className="space-y-0.5">
              <p className="text-[10px] font-black text-red-400 uppercase tracking-widest flex items-center gap-1">
                <CalendarDays className="w-3 h-3" /> Last Date
              </p>
              <p className="text-xs font-black text-red-600">{job.lastDate}</p>
            </div>
            <a 
              href={job.link || '#'} 
              target="_blank" 
              rel="noopener noreferrer"
              className="px-6 py-3 bg-slate-900 text-white text-xs font-black rounded-2xl hover:bg-blue-600 transition-all shadow-lg shadow-slate-200 hover:shadow-blue-200 flex items-center gap-2 group/btn"
            >
              APPLY NOW <ExternalLink className="w-3 h-3 group-hover/btn:translate-x-1 group-hover/btn:-translate-y-1 transition-transform" />
            </a>
          </div>
        </div>
      ))}
    </div>
  );
};
