import React from 'react';
import { Link } from 'react-router-dom';
import { Repeat, ShieldCheck, Heart, BookOpen, GraduationCap } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-neutral text-neutral-content pt-16 pb-12 border-t border-neutral-content/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          {/* Brand information */}
          <div className="md:col-span-1 space-y-4">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-btn bg-primary text-primary-content flex items-center justify-center font-bold">
                <Repeat className="w-4 h-4" />
              </div>
              <span className="text-xl font-bold tracking-tight text-neutral-content">
                Skill<span className="text-primary">Swap</span>
              </span>
            </Link>
            <p className="text-sm text-neutral-content/70 leading-relaxed">
              A free peer-to-peer student skill sharing platform built for university collaboration, continuous learning, and software engineering excellence.
            </p>
          </div>

          {/* Platform Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-neutral-content/50">
              Platform
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/explore" className="hover:text-primary transition-colors text-neutral-content/80">
                  Explore Teachable Skills
                </Link>
              </li>
              <li>
                <Link to="/how-it-works" className="hover:text-primary transition-colors text-neutral-content/80">
                  How Skill Swapping Works
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-primary transition-colors text-neutral-content/80">
                  About This Initiative
                </Link>
              </li>
            </ul>
          </div>

          {/* Member Portal */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-neutral-content/50">
              Community
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/login" className="hover:text-primary transition-colors text-neutral-content/80">
                  Member Sign In
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-primary transition-colors text-neutral-content/80">
                  Create Student Account
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-primary transition-colors text-neutral-content/80">
                  Student Dashboard
                </Link>
              </li>
            </ul>
          </div>

          {/* Academic course credits */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-neutral-content/50">
              Academic Project
            </h4>
            <p className="text-xs text-neutral-content/70 leading-relaxed">
              Course: Information System Design and Software Engineering. Built with Node.js, Express, MongoDB, Firebase Authentication, React, and DaisyUI.
            </p>
            <div className="pt-2 flex items-center gap-2 text-xs text-neutral-content/60">
              <GraduationCap className="w-4 h-4 text-primary" />
              <span>University Viva Ready</span>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-neutral-content/10 flex flex-col sm:flex-row items-center justify-between text-xs text-neutral-content/60 gap-4">
          <p>© {new Date().getFullYear()} Skill Swap. All academic rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link to="/about" className="hover:text-primary transition-colors">
              Project Architecture
            </Link>
            <Link to="/how-it-works" className="hover:text-primary transition-colors">
              Peer Model
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
