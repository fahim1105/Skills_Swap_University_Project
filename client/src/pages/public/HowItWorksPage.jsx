import React from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Calendar,
  Send,
  MessageSquare,
  Repeat,
  ShieldAlert,
  CheckCircle,
  HelpCircle,
  ArrowRight,
} from 'lucide-react';

const HowItWorksPage = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      {/* Title */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-base-content tracking-tight">
          How Skill Swap Works
        </h1>
        <p className="text-base text-base-content/70 leading-relaxed">
          Skill Swap operates on a pure reciprocal peer learning model for university students.
          Every participant is both a student and a teacher.
        </p>
      </div>

      {/* The 4 Core Stages */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="card bg-base-100 border border-base-300 p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-btn bg-primary text-primary-content flex items-center justify-center font-bold">
              1
            </div>
            <h2 className="text-xl font-bold text-base-content">
              Listing Teachable & Wanted Skills
            </h2>
          </div>
          <p className="text-sm text-base-content/70 leading-relaxed">
            When you register as a member, you add skills you are proficient in (such as React, Python, or Figma wireframing). You classify the level (Beginner, Intermediate, Advanced) and declare what you wish to learn in return.
          </p>
          <div className="p-3 bg-base-200 rounded-btn text-xs text-base-content/80 space-y-1">
            <span className="font-semibold block">Reciprocal Principle:</span>
            <span>Listing at least one teachable skill enables you to send swap proposals to other students.</span>
          </div>
        </div>

        <div className="card bg-base-100 border border-base-300 p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-btn bg-secondary text-secondary-content flex items-center justify-center font-bold">
              2
            </div>
            <h2 className="text-xl font-bold text-base-content">
              Publishing Availability Windows
            </h2>
          </div>
          <p className="text-sm text-base-content/70 leading-relaxed">
            Students set their availability: recurring weekly time blocks (e.g. Monday and Wednesday 6:00 PM to 8:00 PM) or one-time specific dates. Our system ensures you never create overlapping time slots.
          </p>
          <div className="p-3 bg-base-200 rounded-btn text-xs text-base-content/80 space-y-1">
            <span className="font-semibold block">Overlap Validation:</span>
            <span>The scheduler strictly validates your schedule to prevent double-booking.</span>
          </div>
        </div>

        <div className="card bg-base-100 border border-base-300 p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-btn bg-accent text-accent-content flex items-center justify-center font-bold">
              3
            </div>
            <h2 className="text-xl font-bold text-base-content">
              Sending Swap Proposals
            </h2>
          </div>
          <p className="text-sm text-base-content/70 leading-relaxed">
            Find a skill you want to learn on the Explore page. Check the peer's free availability, select an open slot, and choose which of your skills to offer in return.
          </p>
          <div className="p-3 bg-base-200 rounded-btn text-xs text-base-content/80 space-y-1">
            <span className="font-semibold block">Smart Matching:</span>
            <span>The platform highlights mutual matches where another student wants exactly what you teach.</span>
          </div>
        </div>

        <div className="card bg-base-100 border border-base-300 p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-btn bg-neutral text-neutral-content flex items-center justify-center font-bold">
              4
            </div>
            <h2 className="text-xl font-bold text-base-content">
              Acceptance & In-App Chat
            </h2>
          </div>
          <p className="text-sm text-base-content/70 leading-relaxed">
            When the recipient accepts your swap request, the availability slot is automatically marked as booked. A dedicated messaging thread opens between both members to plan meeting links and session materials.
          </p>
          <div className="p-3 bg-base-200 rounded-btn text-xs text-base-content/80 space-y-1">
            <span className="font-semibold block">Session Lifecycle:</span>
            <span>Once the session completes, mark it as completed to increment community swap statistics.</span>
          </div>
        </div>
      </div>

      {/* Rules and Ethics */}
      <div className="card bg-base-200 border border-base-300 p-8 space-y-6">
        <h2 className="text-2xl font-bold text-base-content flex items-center gap-2">
          <ShieldAlert className="w-6 h-6 text-warning" />
          <span>Community Standards & Moderation</span>
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm text-base-content/80">
          <div className="space-y-2">
            <h3 className="font-semibold text-base-content">Free Academic Learning</h3>
            <p className="text-xs text-base-content/70">
              No financial transactions or paid services are allowed. All skill swaps are 100% free exchanges of academic and professional knowledge.
            </p>
          </div>
          <div className="space-y-2">
            <h3 className="font-semibold text-base-content">Reliability & Attendance</h3>
            <p className="text-xs text-base-content/70">
              If you cannot attend a scheduled session, cancel the swap request in advance so the slot becomes free for other classmates.
            </p>
          </div>
          <div className="space-y-2">
            <h3 className="font-semibold text-base-content">Reporting & Safety</h3>
            <p className="text-xs text-base-content/70">
              Members can report inappropriate behavior or misleading content. System administrators moderate all reported content and can suspend offenders.
            </p>
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="text-center pt-4">
        <Link to="/explore" className="btn btn-primary btn-md gap-2">
          <span>Start Exploring Skills</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
};

export default HowItWorksPage;
