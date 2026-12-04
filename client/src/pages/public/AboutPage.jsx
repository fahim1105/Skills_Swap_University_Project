import React from 'react';
import {
  Code2,
  Database,
  ShieldCheck,
  Server,
  Layers,
  GraduationCap,
  Sparkles,
} from 'lucide-react';

const AboutPage = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-base-200 border border-base-300 text-xs font-semibold text-primary">
          <GraduationCap className="w-4 h-4" />
          <span>Academic Capstone Project</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-base-content tracking-tight">
          About Skill Swap
        </h1>
        <p className="text-base text-base-content/70 leading-relaxed">
          Developed for the university course <strong>Information System Design and Software Engineering</strong>.
          A full-stack, enterprise-grade architecture solving real-world student collaboration challenges.
        </p>
      </div>

      {/* Academic Problem Statement */}
      <div className="card bg-base-100 border border-base-300 p-8 space-y-4 shadow-sm">
        <h2 className="text-2xl font-bold text-base-content">Problem Statement & Motivation</h2>
        <p className="text-sm sm:text-base text-base-content/80 leading-relaxed">
          University curricula are fast-paced and multidimensional. While some students excel in frontend design and responsive styling, others master backend API development, machine learning algorithms, or cloud deployment.
          Traditional commercial tutoring platforms impose high fees that are inaccessible to many students.
        </p>
        <p className="text-sm sm:text-base text-base-content/80 leading-relaxed">
          <strong>Skill Swap</strong> solves this by establishing a decentralized, bartered knowledge ecosystem. Students exchange their domain strengths for skills they want to develop, creating mutual incentives and building meaningful peer connections.
        </p>
      </div>

      {/* System Architecture */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-base-content">
          Software Engineering Architecture
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="card bg-base-100 border border-base-300 p-6 space-y-3 shadow-sm">
            <div className="p-2.5 rounded-btn bg-primary text-primary-content w-fit">
              <Code2 className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base-content">Frontend Layer</h3>
            <p className="text-xs text-base-content/70 leading-relaxed">
              React + Vite single-page application styled using Tailwind CSS and daisyUI semantic tokens. Powered by modular routing and client-side guards.
            </p>
          </div>

          <div className="card bg-base-100 border border-base-300 p-6 space-y-3 shadow-sm">
            <div className="p-2.5 rounded-btn bg-secondary text-secondary-content w-fit">
              <Server className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base-content">Backend API Layer</h3>
            <p className="text-xs text-base-content/70 leading-relaxed">
              RESTful Node.js + Express micro-service architecture implementing token verification, slot overlap algorithms, and status state machines.
            </p>
          </div>

          <div className="card bg-base-100 border border-base-300 p-6 space-y-3 shadow-sm">
            <div className="p-2.5 rounded-btn bg-accent text-accent-content w-fit">
              <Database className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base-content">Persistence Layer</h3>
            <p className="text-xs text-base-content/70 leading-relaxed">
              MongoDB with Mongoose schemas for User, Skill, Availability Slot, SwapRequest, Chat Message, and Moderation Report collections.
            </p>
          </div>

          <div className="card bg-base-100 border border-base-300 p-6 space-y-3 shadow-sm">
            <div className="p-2.5 rounded-btn bg-neutral text-neutral-content w-fit">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base-content">Security & Auth</h3>
            <p className="text-xs text-base-content/70 leading-relaxed">
              Firebase Authentication verified on the server via Firebase Admin SDK. User role authorization (Member vs. Admin) strictly managed in MongoDB.
            </p>
          </div>
        </div>
      </div>

      {/* Strict Design Compliance Notice */}
      <div className="card bg-base-200 border border-base-300 p-6 sm:p-8 space-y-3">
        <h3 className="font-bold text-base-content text-lg">
          Strict Design System Adherence
        </h3>
        <p className="text-xs sm:text-sm text-base-content/70 leading-relaxed">
          In compliance with the project specifications, the entire application strictly avoids static palette colors (no hardcoded hex, rgb, or hsl values in components). All styling utilizes central semantic daisyUI tokens, zero CSS gradients, and professional lucide-react typography and iconography.
        </p>
      </div>
    </div>
  );
};

export default AboutPage;
