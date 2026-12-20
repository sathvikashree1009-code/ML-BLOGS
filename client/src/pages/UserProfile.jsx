import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import BlogCard from '../components/BlogCard';

const safeUrl = (value) => {
  const v = String(value || '').trim();
  if (!v) return '';
  if (/^https?:\/\//i.test(v)) return v;
  if (/^javascript:/i.test(v)) return '';
  return `https://${v}`;
};

export default function UserProfile() {
  const { username } = useParams();
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [blogs, setBlogs] = useState([]);
  const [following, setFollowing] = useState(false);
  const [counts, setCounts] = useState({ followers: 0, following: 0 });
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');

  const load = async () => {
    setLoading(true);
    setErr('');
    try {
      const { data } = await api.get(`/social/u/${username}`);
      setProfile(data.user);
      setBlogs(data.blogs || []);
      setFollowing(Boolean(data.user.isFollowing));
      setCounts({ followers: data.user.followersCount || 0, following: data.user.followingCount || 0 });
    } catch (e) {
      setProfile(null);
      setErr(e.response?.data?.message || 'User not found.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [username]);

  const toggleFollow = async () => {
    try {
      const { data } = await api.post(`/social/u/${username}/follow`);
      setFollowing(Boolean(data.following));
      setCounts((c) => ({ ...c, followers: data.followersCount ?? c.followers }));
    } catch {
      /* ignore */
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <div className="spinner" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="card mx-auto max-w-md rounded-3xl p-8 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blush-100 text-2xl dark:bg-wine-950">
          <span aria-hidden="true">🔎</span>
        </div>
        <h1 className="mt-4 font-display text-2xl font-bold text-charcoal dark:text-ivory">Profile not found</h1>
        <p className="mt-1.5 text-sm text-gray-500 dark:text-gray-400">{err || 'This user does not exist.'}</p>
        <Link to="/" className="btn-primary mt-6">Back to home</Link>
      </div>
    );
  }

  const displayName = profile.fullName || profile.name || 'Developer';
  const linkedinUrl = safeUrl(profile.linkedin);
  const websiteUrl = safeUrl(profile.website);

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <section className="card overflow-hidden rounded-3xl">
        <div className="relative h-28 bg-gradient-to-r from-wine-900 via-wine-700 to-blush-300 sm:h-36">
          <div aria-hidden className="absolute inset-0 opacity-30" style={{ backgroundImage: 'radial-gradient(circle at 20% 20%, rgba(255,255,255,0.35), transparent 40%), radial-gradient(circle at 80% 70%, rgba(255,255,255,0.25), transparent 35%)' }} />
        </div>
        <div className="px-6 pb-7 sm:px-8">
          <div className="-mt-12 flex flex-col gap-5 sm:-mt-14 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
              <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-4 border-white bg-blush-200 font-display text-4xl font-bold text-wine-900 shadow-wine dark:border-gray-900 dark:bg-wine-900 dark:text-blush-200 sm:h-28 sm:w-28">
                {profile.avatar ? (
                  <img src={profile.avatar} alt="" className="h-full w-full object-cover" />
                ) : displayName.charAt(0).toUpperCase()}
              </div>
              <div className="pb-1">
                <h1 className="font-display text-2xl font-bold tracking-tight text-charcoal dark:text-ivory sm:text-3xl">
                  {displayName}
                </h1>
                <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">@{profile.username}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5">
              {user && user.id !== profile.id && (
                <button
                  type="button"
                  onClick={toggleFollow}
                  className={`${following ? 'btn-outline' : 'btn-primary'} !px-6`}
                >
                  {following ? 'Following' : 'Follow'}
                </button>
              )}
              {user && user.id === profile.id && (
                <Link to="/profile" className="btn-outline">Edit profile</Link>
              )}
            </div>
          </div>

          <div className="mt-5 space-y-4">
            {profile.bio && <p className="max-w-2xl text-sm leading-relaxed text-gray-600 dark:text-gray-300">{profile.bio}</p>}

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="chip-wine capitalize">{profile.skillLevel || 'beginner'}</span>
              {profile.location && <span className="chip-wine">📍 {profile.location}</span>}
              {profile.contact && <span className="chip-wine">📞 {profile.contact}</span>}
              {linkedinUrl && (
                <a href={linkedinUrl} target="_blank" rel="noreferrer" className="chip-kelly transition-opacity hover:opacity-80">LinkedIn ↗</a>
              )}
              {profile.githubUsername && (
                <a
                  href={`https://github.com/${encodeURIComponent(profile.githubUsername)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="chip-kelly transition-opacity hover:opacity-80"
                >
                  GitHub ↗
                </a>
              )}
              {websiteUrl && (
                <a href={websiteUrl} target="_blank" rel="noreferrer" className="chip-kelly transition-opacity hover:opacity-80">Website ↗</a>
              )}
            </div>

            <div className="flex flex-wrap gap-5 border-t border-gray-100 pt-4 text-sm text-gray-500 dark:border-gray-800 dark:text-gray-400">
              <span><b className="font-display text-lg text-charcoal dark:text-ivory">{counts.followers}</b> followers</span>
              <span><b className="font-display text-lg text-charcoal dark:text-ivory">{counts.following}</b> following</span>
              <span><b className="font-display text-lg text-charcoal dark:text-ivory">{blogs.length}</b> posts</span>
            </div>
          </div>
        </div>
      </section>

      <section>
        <h2 className="mb-5 font-display text-2xl font-bold tracking-tight text-charcoal dark:text-ivory">
          Posts by {displayName}
        </h2>
        {blogs.length === 0 ? (
          <div className="card flex flex-col items-center px-6 py-12 text-center">
            <p className="text-sm text-gray-500 dark:text-gray-400">No posts published yet.</p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {blogs.map((b) => <BlogCard key={b._id} blog={b} />)}
          </div>
        )}
      </section>
    </div>
  );
}
