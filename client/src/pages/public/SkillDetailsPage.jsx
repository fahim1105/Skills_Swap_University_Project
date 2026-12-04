import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { skillsApi } from '../../api/skillsApi.js';
import { useAuth } from '../../context/AuthContext.jsx';
import SlotPicker from '../../components/SlotPicker.jsx';
import RequestSwapModal from '../../components/RequestSwapModal.jsx';
import ReportModal from '../../components/ReportModal.jsx';
import Loader from '../../components/Loader.jsx';
import SkillCard from '../../components/SkillCard.jsx';
import {
  Calendar,
  Clock,
  User as UserIcon,
  Flag,
  Share2,
  ArrowLeft,
  Send,
  BookOpen,
  Info,
  ExternalLink,
  Briefcase,
  Monitor,
} from 'lucide-react';
import toast from 'react-hot-toast';

const SkillDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const [skill, setSkill] = useState(null);
  const [slots, setSlots] = useState([]);
  const [otherSkills, setOtherSkills] = useState([]);
  const [loading, setLoading] = useState(true);

  // Selected slot state for swap booking
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [selectedDay, setSelectedDay] = useState(null);

  // Modals
  const [swapModalOpen, setSwapModalOpen] = useState(false);
  const [reportModalOpen, setReportModalOpen] = useState(false);

  useEffect(() => {
    const fetchSkillData = async () => {
      try {
        setLoading(true);
        const res = await skillsApi.getSkillById(id);
        setSkill(res.data.skill);
        setSlots(res.data.slots || []);
        setOtherSkills(res.data.otherSkills || []);

        // Pre-select first free day of the first available slot
        const fetchedSlots = res.data.slots || [];
        for (const s of fetchedSlots) {
          if (s.status === 'booked') continue;
          const days = s.repeat === 'weekly' ? s.days || [] : [s.date];
          const freeDay = days.find((d) => !(s.bookedDays || []).includes(d));
          if (freeDay) {
            setSelectedSlot(s);
            setSelectedDay(freeDay);
            break;
          }
        }
      } catch (err) {
        toast.error('Could not load skill details.');
      } finally {
        setLoading(false);
      }
    };
    fetchSkillData();
  }, [id]);

  const handleSlotSelect = (slot, day) => {
    setSelectedSlot(slot);
    setSelectedDay(day);
  };

  const handleOpenSwapModal = () => {
    if (!isAuthenticated) {
      toast('Please sign in or register to propose a skill swap.', { icon: '🔑' });
      navigate('/login', { state: { from: { pathname: `/skills/${id}` } } });
      return;
    }

    if (user?._id === skill.owner?._id) {
      toast.error('You cannot propose a swap on your own skill offer.');
      return;
    }

    if (!selectedSlot || !selectedDay) {
      toast.error('Please select an available session time slot from the schedule.');
      return;
    }

    setSwapModalOpen(true);
  };

  if (loading) {
    return (
      <div className="py-24">
        <Loader size="lg" text="Loading skill details and schedule..." />
      </div>
    );
  }

  if (!skill) {
    return (
      <div className="max-w-3xl mx-auto py-16 px-4 text-center space-y-4">
        <h2 className="text-2xl font-bold text-base-content">Skill Not Found</h2>
        <p className="text-sm text-base-content/70">
          The skill you are looking for may have been archived or removed.
        </p>
        <Link to="/explore" className="btn btn-primary btn-sm">
          Return to Explore
        </Link>
      </div>
    );
  }

  const isOwner = user?._id === skill.owner?._id;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Back button */}
      <div>
        <Link
          to="/explore"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-base-content/70 hover:text-primary transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to explore skills</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Skill Information */}
        <div className="lg:col-span-2 space-y-8">
          <div className="card bg-base-100 border border-base-300 p-6 sm:p-8 space-y-6">
            {/* Header info */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="badge badge-secondary badge-outline text-xs font-semibold">
                  {skill.category?.name || 'General Skill'}
                </span>
                <span className="badge badge-primary text-xs font-semibold">
                  {skill.level} Level
                </span>
                <span className="badge badge-ghost text-xs font-semibold gap-1">
                  <Monitor className="w-3.5 h-3.5" />
                  <span>{skill.teachingMode || 'Online'}</span>
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold text-base-content tracking-tight">
                {skill.title}
              </h1>

              <div className="flex items-center gap-3 pt-2">
                {skill.owner?.photoURL ? (
                  <img
                    src={skill.owner.photoURL}
                    alt={skill.owner.name}
                    className="w-10 h-10 rounded-full object-cover border border-base-300"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-base-200 flex items-center justify-center text-base-content border border-base-300">
                    <UserIcon className="w-5 h-5 text-base-content/70" />
                  </div>
                )}
                <div>
                  <span className="text-sm font-semibold text-base-content block">
                    Offered by {skill.owner?.name}
                  </span>
                  <span className="text-xs text-base-content/60">
                    Member since {new Date(skill.owner?.createdAt || skill.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>

            <div className="divider my-2"></div>

            {/* Description */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold uppercase tracking-wider text-base-content/60">
                What you will learn in this swap
              </h3>
              <p className="text-sm sm:text-base text-base-content/80 whitespace-pre-line leading-relaxed">
                {skill.description}
              </p>
            </div>

            {/* Experience & Portfolio Link */}
            {(skill.experience || skill.portfolioLink) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-base-200">
                {skill.experience && (
                  <div className="p-3 rounded-btn bg-base-200 border border-base-300 text-xs space-y-1">
                    <span className="font-semibold text-base-content/60 uppercase tracking-wider flex items-center gap-1.5">
                      <Briefcase className="w-3.5 h-3.5 text-primary" />
                      <span>Experience</span>
                    </span>
                    <p className="text-sm font-medium text-base-content">
                      {skill.experience}
                    </p>
                  </div>
                )}
                {skill.portfolioLink && (
                  <div className="p-3 rounded-btn bg-base-200 border border-base-300 text-xs space-y-1">
                    <span className="font-semibold text-base-content/60 uppercase tracking-wider flex items-center gap-1.5">
                      <ExternalLink className="w-3.5 h-3.5 text-secondary" />
                      <span>Portfolio / Work Sample</span>
                    </span>
                    <a
                      href={skill.portfolioLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-medium text-primary hover:underline inline-flex items-center gap-1 break-all"
                    >
                      <span>{skill.portfolioLink}</span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                    </a>
                  </div>
                )}
              </div>
            )}

            {/* Wanted skills in exchange */}
            {skill.wantedSkills && skill.wantedSkills.length > 0 && (
              <div className="space-y-3 pt-4 border-t border-base-200">
                <h3 className="text-sm font-bold uppercase tracking-wider text-base-content/60">
                  Skills {skill.owner?.name} wants in return
                </h3>
                <div className="flex flex-wrap gap-2">
                  {skill.wantedSkills.map((w, idx) => (
                    <span
                      key={idx}
                      className="badge badge-neutral badge-outline py-3 px-3 text-xs font-medium"
                    >
                      {w}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Owner Bio */}
            {skill.owner?.bio && (
              <div className="p-4 rounded-box bg-base-200 border border-base-300 text-sm space-y-1">
                <span className="font-semibold text-base-content block">
                  About {skill.owner.name}:
                </span>
                <p className="text-base-content/70 text-xs sm:text-sm">
                  {skill.owner.bio}
                </p>
              </div>
            )}

            {/* Report Button */}
            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setReportModalOpen(true)}
                className="btn btn-ghost btn-xs text-base-content/60 hover:text-error gap-1.5"
              >
                <Flag className="w-3.5 h-3.5" />
                <span>Report this skill</span>
              </button>
            </div>
          </div>

          {/* More skills from this peer */}
          {otherSkills.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-base-content">
                More Skills Taught by {skill.owner?.name}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {otherSkills.map((other) => (
                  <SkillCard key={other._id} skill={other} showOwner={false} />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Schedule and Booking Card */}
        <div className="space-y-6">
          <div className="card bg-base-100 border border-base-300 p-6 shadow-sm sticky top-24 space-y-6">
            <div>
              <h2 className="text-lg font-bold text-base-content flex items-center gap-2">
                <Calendar className="w-5 h-5 text-primary" />
                <span>Free Availability Slots</span>
              </h2>
              <p className="text-xs text-base-content/70 mt-1">
                Select one of {skill.owner?.name}'s open time slots to book a session.
              </p>
            </div>

            {/* Slot Picker Component */}
            <SlotPicker
              slots={slots}
              selectedSlot={selectedSlot}
              selectedDay={selectedDay}
              onSelect={handleSlotSelect}
              selectable={!isOwner}
            />

            {/* Selection info */}
            {selectedSlot && selectedDay && (
              <div className="p-3 rounded-btn bg-base-200 text-xs space-y-1">
                <span className="font-semibold text-base-content block">
                  Selected Session Time:
                </span>
                <span className="text-base-content/80">
                  {selectedDay} at {selectedSlot.startTime} - {selectedSlot.endTime}
                </span>
              </div>
            )}

            {/* Action CTA */}
            <div>
              {isOwner ? (
                <div className="alert alert-info text-xs">
                  <Info className="w-4 h-4" />
                  <span>This is your own skill listing.</span>
                </div>
              ) : !slots.some(
                  (s) =>
                    s.status !== 'booked' &&
                    (s.repeat !== 'weekly' ||
                      (s.days || []).some((d) => !(s.bookedDays || []).includes(d)))
                ) ? (
                <div className="text-xs text-base-content/60 text-center p-3 rounded-btn bg-base-200">
                  {slots.length === 0
                    ? 'This member has no availability slots listed currently.'
                    : 'All listed availability slots are currently booked.'}
                </div>
              ) : (
                <button
                  onClick={handleOpenSwapModal}
                  className="btn btn-primary w-full gap-2"
                >
                  <Send className="w-4 h-4" />
                  <span>{isAuthenticated ? 'Request Skill Swap' : 'Sign In to Request Swap'}</span>
                </button>
              )}
            </div>

            <div className="pt-2 border-t border-base-200 text-xs text-base-content/60 space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-success"></span>
                <span>Free academic exchange (no payment required)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-info"></span>
                <span>Requires accepting partner confirmation</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Request Swap Modal */}
      {swapModalOpen && (
        <RequestSwapModal
          isOpen={swapModalOpen}
          onClose={() => setSwapModalOpen(false)}
          targetSkill={skill}
          selectedSlot={selectedSlot}
          selectedDay={selectedDay}
          onSuccess={() => {
            // Optional refresh
          }}
        />
      )}

      {/* Report Modal */}
      {reportModalOpen && (
        <ReportModal
          isOpen={reportModalOpen}
          onClose={() => setReportModalOpen(false)}
          targetType="skill"
          targetId={skill._id}
          targetName={skill.title}
        />
      )}
    </div>
  );
};

export default SkillDetailsPage;
