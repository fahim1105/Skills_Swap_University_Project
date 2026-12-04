import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { skillsApi } from '../../api/skillsApi.js';
import { categoriesApi } from '../../api/categoriesApi.js';
import SkillCard from '../../components/SkillCard.jsx';
import Loader from '../../components/Loader.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import { Search, Filter, RotateCcw, ChevronLeft, ChevronRight } from 'lucide-react';

const ExplorePage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [skills, setSkills] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters state initialized from query params
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || '');
  const [selectedLevel, setSelectedLevel] = useState(searchParams.get('level') || '');
  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalSkills, setTotalSkills] = useState(0);

  // Fetch categories once
  useEffect(() => {
    const loadCategories = async () => {
      try {
        const res = await categoriesApi.getCategories();
        setCategories(res.data || []);
      } catch (err) {
        console.error('Failed to load categories:', err);
      }
    };
    loadCategories();
  }, []);

  // Fetch skills whenever filters change
  useEffect(() => {
    const fetchSkills = async () => {
      try {
        setLoading(true);
        const params = {
          page,
          limit: 9,
        };
        if (searchTerm.trim()) params.search = searchTerm.trim();
        if (selectedCategory) params.category = selectedCategory;
        if (selectedLevel) params.level = selectedLevel;

        const res = await skillsApi.getSkills(params);
        setSkills(res.data.skills || []);
        setTotalPages(res.data.totalPages || 1);
        setTotalSkills(res.data.totalSkills || 0);
      } catch (err) {
        console.error('Error fetching skills:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchSkills();
  }, [searchTerm, selectedCategory, selectedLevel, page]);

  // Sync state to URL search params
  const updateUrlParams = (newParams) => {
    const current = Object.fromEntries(searchParams.entries());
    const merged = { ...current, ...newParams };
    Object.keys(merged).forEach((key) => {
      if (!merged[key]) delete merged[key];
    });
    setSearchParams(merged);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    updateUrlParams({ search: searchTerm, page: 1 });
  };

  const handleCategoryChange = (catId) => {
    setSelectedCategory(catId);
    setPage(1);
    updateUrlParams({ category: catId, page: 1 });
  };

  const handleLevelChange = (lvl) => {
    setSelectedLevel(lvl);
    setPage(1);
    updateUrlParams({ level: lvl, page: 1 });
  };

  const handleResetFilters = () => {
    setSearchTerm('');
    setSelectedCategory('');
    setSelectedLevel('');
    setPage(1);
    setSearchParams({});
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-base-content tracking-tight">
          Explore Teachable Skills
        </h1>
        <p className="text-sm text-base-content/70 mt-1">
          Browse offerings from university peers, check their open slots, and propose a swap.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="card bg-base-100 border border-base-300 p-5 shadow-sm space-y-4">
        <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-base-content/50" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by skill name, topic, or wanted keywords..."
              className="input input-bordered w-full pl-10 bg-base-100 text-sm"
            />
          </div>
          <button type="submit" className="btn btn-primary btn-md">
            Search
          </button>
        </form>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-base-200">
          <div className="flex flex-wrap items-center gap-3">
            {/* Category Dropdown */}
            <select
              value={selectedCategory}
              onChange={(e) => handleCategoryChange(e.target.value)}
              className="select select-bordered select-sm bg-base-100 text-xs"
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>

            {/* Level Dropdown */}
            <select
              value={selectedLevel}
              onChange={(e) => handleLevelChange(e.target.value)}
              className="select select-bordered select-sm bg-base-100 text-xs"
            >
              <option value="">All Levels</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>

            {/* Active count */}
            <span className="text-xs text-base-content/60">
              Showing {skills.length} of {totalSkills} skills
            </span>
          </div>

          {(searchTerm || selectedCategory || selectedLevel) && (
            <button
              onClick={handleResetFilters}
              className="btn btn-ghost btn-sm text-xs gap-1.5 text-base-content/70 hover:text-error"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Filters</span>
            </button>
          )}
        </div>
      </div>

      {/* Skills Grid */}
      {loading ? (
        <div className="py-20">
          <Loader text="Searching skills directory..." />
        </div>
      ) : skills.length === 0 ? (
        <EmptyState
          title="No skills match your filters"
          description="Try broadening your search term or selecting a different category."
          action={
            <button onClick={handleResetFilters} className="btn btn-outline btn-sm">
              Clear All Filters
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {skills.map((skill) => (
            <SkillCard key={skill._id} skill={skill} />
          ))}
        </div>
      )}

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-2 pt-6">
          <button
            onClick={() => {
              const p = Math.max(page - 1, 1);
              setPage(p);
              updateUrlParams({ page: p });
            }}
            disabled={page === 1}
            className="btn btn-outline btn-sm gap-1"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Previous</span>
          </button>

          <span className="text-xs font-semibold px-4 text-base-content/70">
            Page {page} of {totalPages}
          </span>

          <button
            onClick={() => {
              const p = Math.min(page + 1, totalPages);
              setPage(p);
              updateUrlParams({ page: p });
            }}
            disabled={page === totalPages}
            className="btn btn-outline btn-sm gap-1"
          >
            <span>Next</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};

export default ExplorePage;
