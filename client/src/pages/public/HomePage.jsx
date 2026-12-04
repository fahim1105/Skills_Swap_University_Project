import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { skillsApi } from '../../api/skillsApi.js';
import { categoriesApi } from '../../api/categoriesApi.js';
import SkillCard from '../../components/SkillCard.jsx';
import Loader from '../../components/Loader.jsx';
import StatCard from '../../components/StatCard.jsx';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  MessageSquare,
  Repeat,
  ShieldCheck,
  Sparkles,
  Users,
  CheckCircle2,
} from 'lucide-react';
import { motion } from 'framer-motion';

const HomePage = () => {
  const [featuredSkills, setFeaturedSkills] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        const [skillsRes, catsRes] = await Promise.all([
          skillsApi.getSkills({ limit: 6 }),
          categoriesApi.getCategories(),
        ]);
        setFeaturedSkills(skillsRes.data.skills || []);
        setCategories(catsRes.data || []);
      } catch (err) {
        console.error('Failed to load home data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchHomeData();
  }, []);

  return (
    <div className="space-y-16 sm:space-y-24 py-8">
      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center max-w-3xl mx-auto space-y-6"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-base-200 border border-base-300 text-xs font-semibold text-primary">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Zero-Cost Peer Academic Skill Exchange</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-base-content tracking-tight leading-tight">
            Exchange Knowledge. <br />
            <span className="text-primary">Learn Free</span> Together.
          </h1>

          <p className="text-base sm:text-lg text-base-content/70 leading-relaxed max-w-2xl mx-auto">
            Skill Swap enables university students to trade technical skills directly with peers.
            If you are skilled in HTML and CSS, swap with a classmate who knows JavaScript or Machine Learning. No payments, just collaborative learning.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link to="/explore" className="btn btn-primary btn-md gap-2 w-full sm:w-auto">
              <span>Explore All Skills</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link to="/how-it-works" className="btn btn-outline btn-md w-full sm:w-auto">
              How Swapping Works
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Platform Statistics */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          <StatCard
            title="Active Student Members"
            value={120}
            icon={Users}
            description="Verified university peers"
          />
          <StatCard
            title="Teachable Skills"
            value={85}
            icon={BookOpen}
            description="Across technical disciplines"
          />
          <StatCard
            title="Completed Swaps"
            value={240}
            icon={Repeat}
            description="Successful learning sessions"
          />
          <StatCard
            title="Community Trust"
            value={100}
            icon={ShieldCheck}
            description="Moderated student environment"
          />
        </div>
      </section>

      {/* Categories Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-base-content">
              Browse by Academic Domain
            </h2>
            <p className="text-sm text-base-content/70 mt-1">
              Find classmates offering hands-on tutoring across diverse technical fields.
            </p>
          </div>
          <Link
            to="/explore"
            className="text-sm font-semibold text-primary hover:underline flex items-center gap-1 self-start sm:self-auto"
          >
            <span>View all domains</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {categories.slice(0, 8).map((cat) => (
            <Link
              key={cat._id}
              to={`/explore?category=${cat._id}`}
              className="card bg-base-100 border border-base-300 p-5 hover:border-primary transition-all shadow-sm hover:shadow-md group"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold badge badge-secondary badge-outline">
                  {cat.skillCount || 0} skills
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-base-content/40 group-hover:text-primary transition-colors" />
              </div>
              <h3 className="font-semibold text-base-content group-hover:text-primary transition-colors">
                {cat.name}
              </h3>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Skills Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-base-content">
              Featured Skill Offers
            </h2>
            <p className="text-sm text-base-content/70 mt-1">
              Popular topics offered by fellow students looking for reciprocal swaps.
            </p>
          </div>
          <Link
            to="/explore"
            className="btn btn-outline btn-sm gap-1 self-start sm:self-auto"
          >
            <span>Explore All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="py-12">
            <Loader text="Loading featured skills..." />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredSkills.map((skill) => (
              <SkillCard key={skill._id} skill={skill} />
            ))}
          </div>
        )}
      </section>

      {/* 4-Step Process Section */}
      <section className="bg-base-200 py-16 sm:py-20 border-y border-base-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <h2 className="text-2xl sm:text-3xl font-bold text-base-content">
              How Skill Swap Works
            </h2>
            <p className="text-sm text-base-content/70">
              A transparent four-step cycle designed specifically for university students.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="card bg-base-100 border border-base-300 p-6 space-y-3 shadow-sm">
              <div className="w-10 h-10 rounded-btn bg-primary text-primary-content flex items-center justify-center font-bold">
                1
              </div>
              <h3 className="font-bold text-base-content text-lg">List Your Skill</h3>
              <p className="text-sm text-base-content/70">
                Share what you are confident teaching (HTML, Python, UI Design) and what you want to learn.
              </p>
            </div>

            <div className="card bg-base-100 border border-base-300 p-6 space-y-3 shadow-sm">
              <div className="w-10 h-10 rounded-btn bg-secondary text-secondary-content flex items-center justify-center font-bold">
                2
              </div>
              <h3 className="font-bold text-base-content text-lg">Set Free Times</h3>
              <p className="text-sm text-base-content/70">
                Publish your free weekly or one-time time slots so peers know when you are available.
              </p>
            </div>

            <div className="card bg-base-100 border border-base-300 p-6 space-y-3 shadow-sm">
              <div className="w-10 h-10 rounded-btn bg-accent text-accent-content flex items-center justify-center font-bold">
                3
              </div>
              <h3 className="font-bold text-base-content text-lg">Request a Swap</h3>
              <p className="text-sm text-base-content/70">
                Pick an offer, select one of their open slots, and propose a mutual exchange session.
              </p>
            </div>

            <div className="card bg-base-100 border border-base-300 p-6 space-y-3 shadow-sm">
              <div className="w-10 h-10 rounded-btn bg-neutral text-neutral-content flex items-center justify-center font-bold">
                4
              </div>
              <h3 className="font-bold text-base-content text-lg">Connect & Learn</h3>
              <p className="text-sm text-base-content/70">
                Once accepted, chat directly with your partner to coordinate session details and start learning.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="card bg-base-200 border border-base-300 p-8 sm:p-12 text-center space-y-6">
          <h2 className="text-2xl sm:text-4xl font-extrabold text-base-content">
            Ready to learn something new this semester?
          </h2>
          <p className="text-sm sm:text-base text-base-content/70 max-w-xl mx-auto">
            Join your university peers on Skill Swap. Build practical software and design skills without spending money.
          </p>
          <div>
            <Link to="/register" className="btn btn-primary btn-md gap-2">
              <span>Create Your Student Account</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
