import React, { useState, useEffect } from 'react';
import { skillsApi } from '../../api/skillsApi.js';
import { categoriesApi } from '../../api/categoriesApi.js';
import Loader from '../../components/Loader.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import toast from 'react-hot-toast';
import Swal from 'sweetalert2';
import { Plus, Edit3, Trash2, BookOpen, X, Check, ExternalLink } from 'lucide-react';

const MySkillsPage = () => {
  const [skills, setSkills] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSkill, setEditingSkill] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Form fields
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [customCategory, setCustomCategory] = useState('');
  const [level, setLevel] = useState('Beginner');
  const [teachingMode, setTeachingMode] = useState('Online');
  const [experience, setExperience] = useState('');
  const [portfolioLink, setPortfolioLink] = useState('');
  const [description, setDescription] = useState('');
  const [wantedSkillsInput, setWantedSkillsInput] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [skillsResult, catsResult] = await Promise.allSettled([
        skillsApi.getMySkills(),
        categoriesApi.getCategories(),
      ]);

      if (skillsResult.status === 'fulfilled') {
        setSkills(skillsResult.value.data || []);
      } else {
        toast.error('Failed to load your skills.');
      }

      if (catsResult.status === 'fulfilled') {
        const fetchedCats = catsResult.value.data || [];
        setCategories(fetchedCats);
        if (fetchedCats.length > 0 && !category) {
          setCategory(fetchedCats[0]._id);
        }
      } else {
        toast.error('Failed to load academic domains.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = async (skillToEdit = null) => {
    let availableCategories = categories;
    if (availableCategories.length === 0) {
      try {
        const catsRes = await categoriesApi.getCategories();
        availableCategories = catsRes.data || [];
        setCategories(availableCategories);
      } catch {
        toast.error('Could not load academic domains.');
      }
    }

    if (skillToEdit) {
      setEditingSkill(skillToEdit);
      setTitle(skillToEdit.title);
      setCategory(skillToEdit.category?._id || skillToEdit.category || availableCategories[0]?._id || '');
      setCustomCategory('');
      setLevel(skillToEdit.level);
      setTeachingMode(skillToEdit.teachingMode || 'Online');
      setExperience(skillToEdit.experience || '');
      setPortfolioLink(skillToEdit.portfolioLink || '');
      setDescription(skillToEdit.description);
      setWantedSkillsInput((skillToEdit.wantedSkills || []).join(', '));
    } else {
      setEditingSkill(null);
      setTitle('');
      setCategory(availableCategories[0]?._id || '');
      setCustomCategory('');
      setLevel('Beginner');
      setTeachingMode('Online');
      setExperience('');
      setPortfolioLink('');
      setDescription('');
      setWantedSkillsInput('');
    }
    setModalOpen(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();

    const isCustom = category === '__custom__';
    if (!title.trim() || !description.trim() || !teachingMode || (!isCustom && !category) || (isCustom && !customCategory.trim())) {
      toast.error('Please fill in title, academic domain, teaching mode, and description.');
      return;
    }

    const wantedArray = wantedSkillsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      title: title.trim(),
      ...(isCustom ? { customCategory: customCategory.trim() } : { category }),
      level,
      teachingMode,
      experience: experience.trim(),
      portfolioLink: portfolioLink.trim(),
      description: description.trim(),
      wantedSkills: wantedArray,
    };

    try {
      setSubmitting(true);
      if (editingSkill) {
        await skillsApi.updateSkill(editingSkill._id, payload);
        toast.success('Skill updated successfully.');
      } else {
        await skillsApi.createSkill(payload);
        toast.success('Teachable skill added to directory.');
      }

      setModalOpen(false);
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save skill.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteSkill = async (skillId, skillTitle) => {
    const result = await Swal.fire({
      title: 'Delete this skill?',
      text: `Are you sure you want to remove "${skillTitle}"? This cannot be undone.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete',
      cancelButtonText: 'Cancel',
      customClass: {
        confirmButton: 'btn btn-error btn-sm text-error-content mr-2',
        cancelButton: 'btn btn-ghost btn-sm',
      },
      buttonsStyling: false,
    });

    if (result.isConfirmed) {
      try {
        await skillsApi.deleteSkill(skillId);
        toast.success('Skill deleted successfully.');
        loadData();
      } catch (err) {
        toast.error('Failed to delete skill.');
      }
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Page Title & Add Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-base-300">
        <div>
          <h1 className="text-3xl font-extrabold text-base-content tracking-tight">
            My Teachable Skills
          </h1>
          <p className="text-sm text-base-content/70 mt-1">
            List the skills you can tutor or share with university peers in exchange for reciprocal learning.
          </p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="btn btn-primary btn-sm gap-2 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Skill</span>
        </button>
      </div>

      {loading ? (
        <div className="py-20">
          <Loader text="Loading your listed skills..." />
        </div>
      ) : skills.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="You have not listed any teachable skills yet"
          description="Listing what you can teach is the first step to finding peer swap partners."
          action={
            <button onClick={() => handleOpenModal()} className="btn btn-primary btn-sm gap-2">
              <Plus className="w-4 h-4" />
              <span>List Your First Skill</span>
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {skills.map((skill) => (
            <div
              key={skill._id}
              className="card bg-base-100 border border-base-300 p-6 flex flex-col justify-between shadow-sm hover:shadow-md transition-shadow"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="badge badge-secondary badge-outline text-xs font-medium">
                    {skill.category?.name || 'Category'}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className="badge badge-ghost badge-sm text-xs">
                      {skill.teachingMode || 'Online'}
                    </span>
                    <span className="badge badge-primary badge-sm">
                      {skill.level}
                    </span>
                  </div>
                </div>

                <h3 className="text-lg font-bold text-base-content mb-2">
                  {skill.title}
                </h3>

                <p className="text-sm text-base-content/70 line-clamp-3 mb-4">
                  {skill.description}
                </p>

                {(skill.experience || skill.portfolioLink) && (
                  <div className="mb-4 space-y-1 text-xs text-base-content/70">
                    {skill.experience && (
                      <div>
                        <span className="font-semibold text-base-content">Experience:</span> {skill.experience}
                      </div>
                    )}
                    {skill.portfolioLink && (
                      <div>
                        <a
                          href={skill.portfolioLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-primary hover:underline font-medium"
                        >
                          <span>Portfolio Link</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    )}
                  </div>
                )}

                {skill.wantedSkills && skill.wantedSkills.length > 0 && (
                  <div className="mb-4">
                    <span className="text-xs font-semibold text-base-content/60 block mb-1.5 uppercase tracking-wider">
                      Wanted in return
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {skill.wantedSkills.map((w, idx) => (
                        <span
                          key={idx}
                          className="badge badge-neutral badge-outline badge-sm text-xs"
                        >
                          {w}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-base-200 flex items-center justify-end gap-2 mt-4">
                <button
                  onClick={() => handleOpenModal(skill)}
                  className="btn btn-ghost btn-sm gap-1.5 text-xs text-base-content/80"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  onClick={() => handleDeleteSkill(skill._id, skill.title)}
                  className="btn btn-ghost btn-sm gap-1.5 text-xs text-error hover:bg-error/10"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Skill Modal */}
      {modalOpen && (
        <div className="modal modal-open">
          <div className="modal-box bg-base-100 border border-base-300 max-w-lg p-6">
            <div className="flex items-center justify-between pb-3 border-b border-base-200">
              <h3 className="text-lg font-bold text-base-content">
                {editingSkill ? 'Edit Skill Listing' : 'Add Teachable Skill'}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="btn btn-ghost btn-circle btn-sm"
              >
                <X className="w-5 h-5 text-base-content/70" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4 pt-4">
              <div>
                <label className="label py-1">
                  <span className="label-text text-xs font-semibold text-base-content">
                    Skill Title *
                  </span>
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Modern React 18 & Hooks"
                  className="input input-bordered w-full bg-base-100 text-sm"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="label py-1">
                    <span className="label-text text-xs font-semibold text-base-content">
                      Academic Domain *
                    </span>
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="select select-bordered w-full bg-base-100 text-sm"
                    required
                  >
                    <option value="" disabled>
                      {categories.length === 0 ? 'No academic domains available' : 'Select an academic domain'}
                    </option>
                    {categories.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name}
                      </option>
                    ))}
                    <option value="__custom__">+ Add Custom Domain...</option>
                  </select>
                </div>

                <div>
                  <label className="label py-1">
                    <span className="label-text text-xs font-semibold text-base-content">
                      Proficiency Level *
                    </span>
                  </label>
                  <select
                    value={level}
                    onChange={(e) => setLevel(e.target.value)}
                    className="select select-bordered w-full bg-base-100 text-sm"
                    required
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>
              </div>

              {category === '__custom__' && (
                <div>
                  <label className="label py-1">
                    <span className="label-text text-xs font-semibold text-base-content">
                      Custom Academic Domain *
                    </span>
                  </label>
                  <input
                    type="text"
                    value={customCategory}
                    onChange={(e) => setCustomCategory(e.target.value)}
                    placeholder="e.g. HTML & CSS, Graphic Design, Video Editing"
                    className="input input-bordered w-full bg-base-100 text-sm"
                    required
                  />
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="label py-1">
                    <span className="label-text text-xs font-semibold text-base-content">
                      Teaching Mode *
                    </span>
                  </label>
                  <select
                    value={teachingMode}
                    onChange={(e) => setTeachingMode(e.target.value)}
                    className="select select-bordered w-full bg-base-100 text-sm"
                    required
                  >
                    <option value="Online">Online</option>
                    <option value="In-Person">In-Person</option>
                  </select>
                </div>

                <div>
                  <label className="label py-1">
                    <span className="label-text text-xs font-semibold text-base-content">
                      Experience (Optional)
                    </span>
                  </label>
                  <input
                    type="text"
                    value={experience}
                    onChange={(e) => setExperience(e.target.value)}
                    placeholder="e.g. 2 years, 5+ projects"
                    className="input input-bordered w-full bg-base-100 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="label py-1">
                  <span className="label-text text-xs font-semibold text-base-content">
                    Portfolio Link (Optional)
                  </span>
                </label>
                <input
                  type="url"
                  value={portfolioLink}
                  onChange={(e) => setPortfolioLink(e.target.value)}
                  placeholder="https://github.com/username or portfolio URL"
                  className="input input-bordered w-full bg-base-100 text-sm"
                />
              </div>

              <div>
                <label className="label py-1">
                  <span className="label-text text-xs font-semibold text-base-content">
                    What will you teach in this swap? *
                  </span>
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe key concepts, hands-on projects, or exercises you can explain..."
                  className="textarea textarea-bordered w-full bg-base-100 text-sm h-24"
                  required
                ></textarea>
              </div>

              <div>
                <label className="label py-1">
                  <span className="label-text text-xs font-semibold text-base-content">
                    Skills you want in return (comma-separated)
                  </span>
                </label>
                <input
                  type="text"
                  value={wantedSkillsInput}
                  onChange={(e) => setWantedSkillsInput(e.target.value)}
                  placeholder="e.g. Python, Machine Learning, Docker"
                  className="input input-bordered w-full bg-base-100 text-sm"
                />
                <span className="text-xs text-base-content/60 mt-1 block">
                  Used by our matching engine to suggest compatible peers.
                </span>
              </div>

              <div className="modal-action pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="btn btn-ghost btn-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn btn-primary btn-sm gap-2"
                >
                  {submitting ? (
                    <span className="loading loading-spinner loading-xs"></span>
                  ) : (
                    <Check className="w-4 h-4" />
                  )}
                  <span>{editingSkill ? 'Save Changes' : 'Create Skill'}</span>
                </button>
              </div>
            </form>
          </div>
          <div className="modal-backdrop bg-neutral/40" onClick={() => setModalOpen(false)}></div>
        </div>
      )}
    </div>
  );
};

export default MySkillsPage;
