import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, User as UserIcon } from 'lucide-react';

const SkillCard = ({ skill, showOwner = true }) => {
  if (!skill) return null;

  const levelBadge = {
    Beginner: 'badge-info',
    Intermediate: 'badge-primary',
    Advanced: 'badge-accent',
  }[skill.level] || 'badge-neutral';

  return (
    <div className="card bg-base-100 border border-base-300 shadow-sm hover:shadow-md transition-shadow p-6 flex flex-col justify-between h-full">
      <div>
        {/* Category, Teaching Mode & Level Badges */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="badge badge-secondary badge-outline text-xs font-medium">
            {skill.category?.name || 'General Skill'}
          </span>
          <div className="flex items-center gap-1.5">
            <span className="badge badge-ghost badge-sm text-xs">
              {skill.teachingMode || 'Online'}
            </span>
            <span className={`badge ${levelBadge} badge-sm font-medium`}>
              {skill.level}
            </span>
          </div>
        </div>

        {/* Skill Title */}
        <h3 className="text-lg font-semibold text-base-content mb-2 line-clamp-2">
          {skill.title}
        </h3>

        {/* Description */}
        <p className="text-sm text-base-content/70 line-clamp-3 mb-4">
          {skill.description}
        </p>

        {/* Wanted Skills */}
        {skill.wantedSkills && skill.wantedSkills.length > 0 && (
          <div className="mb-4">
            <span className="text-xs font-semibold text-base-content/60 block mb-1.5 uppercase tracking-wider">
              Wanted in return
            </span>
            <div className="flex flex-wrap gap-1.5">
              {skill.wantedSkills.slice(0, 3).map((wanted, idx) => (
                <span
                  key={idx}
                  className="badge badge-sm badge-neutral badge-outline text-xs"
                >
                  {wanted}
                </span>
              ))}
              {skill.wantedSkills.length > 3 && (
                <span className="text-xs text-base-content/60 self-center">
                  +{skill.wantedSkills.length - 3} more
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Footer: Owner and View Action */}
      <div className="pt-4 border-t border-base-200 flex items-center justify-between gap-3 mt-auto">
        {showOwner && skill.owner ? (
          <div className="flex items-center gap-2.5 min-w-0">
            {skill.owner.photoURL ? (
              <img
                src={skill.owner.photoURL}
                alt={skill.owner.name}
                className="w-8 h-8 rounded-full object-cover border border-base-300"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-base-200 flex items-center justify-center text-base-content/70 border border-base-300">
                <UserIcon className="w-4 h-4" />
              </div>
            )}
            <div className="truncate">
              <span className="text-xs font-medium text-base-content block truncate">
                {skill.owner.name}
              </span>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-1.5 text-xs text-base-content/60">
            <BookOpen className="w-4 h-4" />
            <span>Teachable Skill</span>
          </div>
        )}

        <Link
          to={`/skills/${skill._id}`}
          className="btn btn-primary btn-sm gap-1.5"
        >
          <span>Details</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
};

export default SkillCard;
