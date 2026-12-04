import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import { usersApi } from '../../api/usersApi.js';
import toast from 'react-hot-toast';
import { User, Mail, FileText, Check, ShieldCheck, Image } from 'lucide-react';

const ProfilePage = () => {
  const { user, refreshUser } = useAuth();

  const [name, setName] = useState(user?.name || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [photoURL, setPhotoURL] = useState(user?.photoURL || '');
  const [submitting, setSubmitting] = useState(false);

  const handleUpdate = async (e) => {
    e.preventDefault();

    if (!name.trim()) {
      toast.error('Name cannot be empty.');
      return;
    }

    try {
      setSubmitting(true);
      await usersApi.updateProfile({
        name: name.trim(),
        bio: bio.trim(),
        photoURL: photoURL.trim(),
      });

      await refreshUser();
      toast.success('Profile details updated successfully.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update profile.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="pb-4 border-b border-base-300">
        <h1 className="text-3xl font-extrabold text-base-content tracking-tight">
          Member Profile
        </h1>
        <p className="text-sm text-base-content/70 mt-1">
          Manage your personal details and academic bio visible to potential swap partners.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Left: Avatar & Role Summary Card */}
        <div className="card bg-base-100 border border-base-300 p-6 shadow-sm text-center space-y-4 h-fit">
          <div className="flex justify-center">
            {photoURL ? (
              <img
                src={photoURL}
                alt={name}
                className="w-24 h-24 rounded-full object-cover border-2 border-primary shadow-sm"
              />
            ) : (
              <div className="w-24 h-24 rounded-full bg-base-200 border-2 border-base-300 flex items-center justify-center text-base-content">
                <User className="w-10 h-10 text-base-content/70" />
              </div>
            )}
          </div>

          <div>
            <h2 className="text-lg font-bold text-base-content">{user?.name}</h2>
            <p className="text-xs text-base-content/60">{user?.email}</p>
          </div>

          <div className="pt-2 border-t border-base-200 flex justify-center gap-2">
            <span className="badge badge-primary badge-outline text-xs capitalize font-semibold">
              {user?.role}
            </span>
            <span className="badge badge-success text-success-content text-xs">
              Verified Student
            </span>
          </div>

          <div className="text-xs text-base-content/60 pt-2">
            Member since {new Date(user?.createdAt || Date.now()).toLocaleDateString()}
          </div>
        </div>

        {/* Right: Profile Edit Form */}
        <div className="md:col-span-2 card bg-base-100 border border-base-300 p-6 sm:p-8 shadow-sm space-y-6">
          <h2 className="text-xl font-bold text-base-content">
            Edit Profile Information
          </h2>

          <form onSubmit={handleUpdate} className="space-y-4">
            <div>
              <label className="label py-1">
                <span className="label-text text-xs font-semibold text-base-content">
                  Full Name
                </span>
              </label>
              <div className="relative">
                <User className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-base-content/50" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="input input-bordered w-full pl-9 bg-base-100 text-sm"
                  required
                />
              </div>
            </div>

            <div>
              <label className="label py-1">
                <span className="label-text text-xs font-semibold text-base-content">
                  Email Address (Verified)
                </span>
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-base-content/50" />
                <input
                  type="email"
                  value={user?.email || ''}
                  disabled
                  className="input input-bordered w-full pl-9 bg-base-200 text-sm opacity-70 cursor-not-allowed"
                />
              </div>
            </div>

            <div>
              <label className="label py-1">
                <span className="label-text text-xs font-semibold text-base-content">
                  Avatar Photo URL
                </span>
              </label>
              <div className="relative">
                <Image className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-base-content/50" />
                <input
                  type="url"
                  value={photoURL}
                  onChange={(e) => setPhotoURL(e.target.value)}
                  placeholder="https://example.com/avatar.jpg"
                  className="input input-bordered w-full pl-9 bg-base-100 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="label py-1">
                <span className="label-text text-xs font-semibold text-base-content">
                  Academic Bio
                </span>
              </label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Share your major, university semester, technical passions, and swap objectives..."
                className="textarea textarea-bordered w-full bg-base-100 text-sm h-28"
              ></textarea>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                disabled={submitting}
                className="btn btn-primary btn-md gap-2"
              >
                {submitting ? (
                  <span className="loading loading-spinner loading-xs"></span>
                ) : (
                  <Check className="w-4 h-4" />
                )}
                <span>Save Profile Changes</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
