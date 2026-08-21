import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  Award,
  BriefcaseBusiness,
  CalendarDays,
  Code2,
  Edit3,
  ExternalLink,
  Github,
  GraduationCap,
  Linkedin,
  Link as LinkIcon,
  MapPin,
  Sparkles,
  UserPlus,
  Users,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { getUserPosts } from "../services/post.service";
import { followUser, getUserProfile, unfollowUser } from "../services/user.service";
import Avatar from "../components/common/Avatar";
import Badge from "../components/common/Badge";
import Button from "../components/common/Button";
import EmptyState from "../components/common/EmptyState";
import Loading from "../components/common/Loading";
import PostCard from "../components/post/PostCard";
import FollowList from "../components/profile/FollowList";
import ActivityFeed from "../components/profile/ActivityFeed";

const getId = (value) => (typeof value === "object" ? value?._id : value);

const Profile = () => {
  const { username } = useParams();
  const { user: authUser, setUser } = useAuth();

  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [postsLoading, setPostsLoading] = useState(true);
  const [error, setError] = useState("");
  const [postsError, setPostsError] = useState("");
  const [followLoading, setFollowLoading] = useState(false);
  const [followError, setFollowError] = useState("");
  const [openList, setOpenList] = useState(null);

  // Refs for AbortControllers so cleanup can cancel in-flight requests
  const profileAbortRef = useRef(null);
  const postsAbortRef = useRef(null);
  // Monotonic counters to detect stale responses
  const profileFetchId = useRef(0);
  const postsFetchId = useRef(0);

  const isOwnProfile =
    authUser?.username && profile?.username && authUser.username === profile.username;

  const isFollowing = useMemo(() => {
    if (!authUser?._id || !profile?.followers) return false;

    return profile.followers.some(
      (follower) => getId(follower)?.toString() === authUser._id.toString(),
    );
  }, [authUser?._id, profile?.followers]);

  // ── fetchProfile ──────────────────────────────────────────────────────────
  // Defined with useCallback so the Retry button can call it imperatively.
  // Each call creates its own AbortController and checks a fetch-id to discard
  // stale responses if a newer call has already started.
  const fetchProfile = useCallback(
    async () => {
      // Cancel any previous in-flight profile request
      if (profileAbortRef.current) {
        profileAbortRef.current.abort();
      }
      const controller = new AbortController();
      profileAbortRef.current = controller;

      const fetchId = ++profileFetchId.current;

      try {
        setLoading(true);
        setError("");

        const response = await getUserProfile(username);

        // Discard if a newer fetch has started
        if (fetchId !== profileFetchId.current) return;

        if (response.success) {
          setProfile(response.user);
        } else {
          setError(response.message || "Unable to load this profile.");
        }
      } catch (err) {
        if (fetchId !== profileFetchId.current) return;

        // Silently ignore aborted/cancelled requests
        if (
          err.name === "CanceledError" ||
          err.code === "ERR_CANCELED" ||
          err.name === "AbortError"
        ) {
          return;
        }

        if (err.response?.status === 429) {
          setError("Too many requests. Please try again later.");
        } else {
          setError(
            err.response?.data?.message || "Unable to load this profile. Please try again.",
          );
        }
      } finally {
        if (fetchId === profileFetchId.current) {
          setLoading(false);
        }
      }
    },
    [username],
  );

  // ── fetchPosts ────────────────────────────────────────────────────────────
  const fetchPosts = useCallback(
    async () => {
      if (postsAbortRef.current) {
        postsAbortRef.current.abort();
      }
      const controller = new AbortController();
      postsAbortRef.current = controller;

      const fetchId = ++postsFetchId.current;

      try {
        setPostsLoading(true);
        setPostsError("");

        const response = await getUserPosts(username);

        if (fetchId !== postsFetchId.current) return;

        if (response.success) {
          setPosts(response.posts || []);
        } else {
          setPostsError(response.message || "Unable to load profile posts.");
        }
      } catch (err) {
        if (fetchId !== postsFetchId.current) return;

        if (
          err.name === "CanceledError" ||
          err.code === "ERR_CANCELED" ||
          err.name === "AbortError"
        ) {
          return;
        }

        if (err.response?.status === 429) {
          setPostsError("Too many requests. Please try again later.");
        } else {
          setPostsError(
            err.response?.data?.message || "Unable to load profile posts. Please try again.",
          );
        }
      } finally {
        if (fetchId === postsFetchId.current) {
          setPostsLoading(false);
        }
      }
    },
    [username],
  );

  // ── Effect: fetch on username change ─────────────────────────────────────
  // Runs only when `username` changes (or fetchProfile/fetchPosts change,
  // which also only happens when username changes because of useCallback deps).
  useEffect(() => {
    // Reset state when navigating between profiles
    setProfile(null);
    setPosts([]);
    setError("");
    setPostsError("");

    fetchProfile();
    fetchPosts();

    return () => {
      // Abort any in-flight requests when username changes or component unmounts
      if (profileAbortRef.current) profileAbortRef.current.abort();
      if (postsAbortRef.current) postsAbortRef.current.abort();
    };
  }, [fetchProfile, fetchPosts]);


  const handleFollowToggle = async () => {
    if (!profile?._id || followLoading || isOwnProfile) return;

    setFollowLoading(true);
    setFollowError("");

    try {
      const response = isFollowing
        ? await unfollowUser(profile._id)
        : await followUser(profile._id);

      if (!response.success) {
        setFollowError(response.message || "Unable to update follow status.");
        return;
      }

      setProfile((current) => {
        if (!current) return current;

        const existingFollowers = current.followers || [];

        return {
          ...current,
          followers: isFollowing
            ? existingFollowers.filter(
                (follower) => getId(follower)?.toString() !== authUser._id.toString(),
              )
            : [
                ...existingFollowers,
                {
                  _id: authUser._id,
                  name: authUser.name,
                  username: authUser.username,
                  avatar: authUser.avatar,
                },
              ],
        };
      });

      setUser?.((current) => {
        if (!current) return current;

        const existingFollowing = current.following || [];

        return {
          ...current,
          following: isFollowing
            ? existingFollowing.filter(
                (id) => getId(id)?.toString() !== profile._id.toString(),
              )
            : [...existingFollowing, profile._id],
        };
      });
    } catch (err) {
      setFollowError(
        err.response?.data?.message || "Unable to update follow status. Please try again.",
      );
    } finally {
      setFollowLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loading />
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="mx-auto w-full max-w-3xl">
        <div className="rounded-xl border border-error/30 bg-error-container/20 px-4 py-6 text-center text-sm text-error">
          <p>{error || "Profile not found."}</p>
          <button type="button" onClick={fetchProfile} className="mt-3 font-semibold underline">
            Retry
          </button>
        </div>
      </div>
    );
  }

  const followers = profile.followers || [];
  const following = profile.following || [];
  const badges = profile.badges || [];
  const skills = profile.skills || [];

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      <section className="overflow-hidden rounded-2xl border border-outline-variant/40 bg-surface-container">
        <div className="border-b border-outline-variant/30 bg-surface-container-high/35 px-5 py-6 sm:px-6">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-center">
              <Avatar src={profile.avatar} alt={profile.name || profile.username} size="xl" />

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-headline text-3xl font-bold text-on-surface">
                    {profile.name || profile.username}
                  </h1>
                  {profile.isVerified && <Badge variant="verified">Verified</Badge>}
                  {profile.role === "admin" && <Badge variant="admin">Admin</Badge>}
                </div>

                <p className="mt-1 font-mono text-sm text-on-surface-variant">
                  @{profile.username}
                </p>

                {profile.bio && (
                  <p className="mt-3 max-w-2xl text-sm leading-6 text-on-surface-variant">
                    {profile.bio}
                  </p>
                )}
              </div>
            </div>

            <div className="flex shrink-0 flex-wrap gap-2">
              {isOwnProfile ? (
                <Link to={`/profile/${profile.username}/edit`}>
                  <Button icon={Edit3}>Edit Profile</Button>
                </Link>
              ) : (
                <Button
                  variant={isFollowing ? "secondary" : "primary"}
                  icon={UserPlus}
                  loading={followLoading}
                  onClick={handleFollowToggle}
                >
                  {isFollowing ? "Following" : "Follow"}
                </Button>
              )}
            </div>
          </div>

          {followError && <p className="mt-4 text-sm text-error">{followError}</p>}
        </div>

        <div className="grid gap-px bg-outline-variant/25 sm:grid-cols-3">
          <button
            type="button"
            onClick={() => setOpenList("followers")}
            className="bg-surface-container px-5 py-4 text-left transition hover:bg-surface-container-high"
          >
            <p className="text-2xl font-bold text-on-surface">{followers.length}</p>
            <p className="text-xs font-medium uppercase tracking-wider text-on-surface-variant">
              Followers
            </p>
          </button>

          <button
            type="button"
            onClick={() => setOpenList("following")}
            className="bg-surface-container px-5 py-4 text-left transition hover:bg-surface-container-high"
          >
            <p className="text-2xl font-bold text-on-surface">{following.length}</p>
            <p className="text-xs font-medium uppercase tracking-wider text-on-surface-variant">
              Following
            </p>
          </button>

          <div className="bg-surface-container px-5 py-4">
            <p className="text-2xl font-bold text-on-surface">{profile.points || 0}</p>
            <p className="text-xs font-medium uppercase tracking-wider text-on-surface-variant">
              Points
            </p>
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,320px)_1fr]">
        <aside className="space-y-6">
          <section className="rounded-2xl border border-outline-variant/40 bg-surface-container p-5">
            <h2 className="font-headline text-lg font-bold text-on-surface">About</h2>
            <div className="mt-4 space-y-3 text-sm text-on-surface-variant">
              <InfoRow icon={MapPin} label="College" value={profile.college} />
              <InfoRow icon={BriefcaseBusiness} label="Branch" value={profile.branch} />
              <InfoRow icon={GraduationCap} label="Year" value={profile.year} />
              <InfoRow
                icon={CalendarDays}
                label="Graduation"
                value={profile.graduationYear}
              />
            </div>
          </section>

          <section className="rounded-2xl border border-outline-variant/40 bg-surface-container p-5">
            <h2 className="font-headline text-lg font-bold text-on-surface">Skills</h2>
            {skills.length > 0 ? (
              <div className="mt-4 flex flex-wrap gap-2">
                {skills.map((skill, index) => (
                  <Badge key={`${skill}-${index}`} variant="secondary" icon={Code2}>
                    {skill}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-sm text-on-surface-variant">No skills added yet.</p>
            )}
          </section>

          <section className="rounded-2xl border border-outline-variant/40 bg-surface-container p-5">
            <h2 className="font-headline text-lg font-bold text-on-surface">Links</h2>
            <div className="mt-4 space-y-2">
              <ProfileLink icon={Github} label="GitHub" href={profile.github} />
              <ProfileLink icon={Linkedin} label="LinkedIn" href={profile.linkedin} />
              <ProfileLink icon={LinkIcon} label="Portfolio" href={profile.portfolio} />
            </div>
          </section>

          <section className="rounded-2xl border border-outline-variant/40 bg-surface-container p-5">
            <h2 className="font-headline text-lg font-bold text-on-surface">Badges</h2>
            {badges.length > 0 ? (
              <div className="mt-4 flex flex-wrap gap-2">
                {badges.map((badge, index) => (
                  <Badge key={badge._id || index} variant="tertiary" icon={Award}>
                    {badge.name || badge}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-sm text-on-surface-variant">No badges earned yet.</p>
            )}
          </section>
        </aside>

        <section className="min-w-0 space-y-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="font-code text-[10px] uppercase tracking-[0.2em] text-primary">
                Profile Posts
              </p>
              <h2 className="font-headline text-2xl font-bold text-on-surface">
                Shared Work
              </h2>
            </div>
          </div>

          {postsLoading ? (
            <div className="flex min-h-52 items-center justify-center rounded-2xl border border-outline-variant/40 bg-surface-container">
              <Loading />
            </div>
          ) : postsError ? (
            <div className="rounded-xl border border-error/30 bg-error-container/20 px-4 py-6 text-center text-sm text-error">
              <p>{postsError}</p>
              <button
                type="button"
                onClick={fetchPosts}
                className="mt-3 font-semibold underline"
              >
                Retry
              </button>
            </div>
          ) : posts.length === 0 ? (
            <EmptyState
              icon={Sparkles}
              title="No posts yet"
              description="This profile has not shared any posts on CampusCode yet."
            />
          ) : (
            <div className="space-y-5">
              {posts.map((post) => (
                <PostCard key={post._id} post={post} />
              ))}
            </div>
          )}
          {/* Activity & Points — only visible on the authenticated user's own profile */}
          {isOwnProfile && (
            <ActivityFeed totalPoints={profile.points ?? 0} />
          )}
        </section>
      </div>

      <FollowList
        isOpen={openList === "followers"}
        onClose={() => setOpenList(null)}
        title="Followers"
        users={followers}
      />
      <FollowList
        isOpen={openList === "following"}
        onClose={() => setOpenList(null)}
        title="Following"
        users={following}
      />
    </div>
  );
};

const InfoRow = ({ icon: Icon, label, value }) => (
  <div className="flex items-start gap-3">
    <Icon className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
    <div className="min-w-0">
      <p className="text-xs font-medium uppercase tracking-wider text-on-surface-variant/70">
        {label}
      </p>
      <p className="truncate text-on-surface">{value || "Not added"}</p>
    </div>
  </div>
);

const ProfileLink = ({ icon: Icon, label, href }) => {
  if (!href) {
    return (
      <div className="flex items-center gap-2 rounded-lg border border-outline-variant/30 px-3 py-2 text-sm text-on-surface-variant/70">
        <Icon className="h-4 w-4" />
        <span>{label}</span>
      </div>
    );
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="flex items-center justify-between gap-2 rounded-lg border border-outline-variant/40 px-3 py-2 text-sm text-on-surface-variant transition hover:border-primary hover:text-primary"
    >
      <span className="flex min-w-0 items-center gap-2">
        <Icon className="h-4 w-4 shrink-0" />
        <span className="truncate">{label}</span>
      </span>
      <ExternalLink className="h-3.5 w-3.5 shrink-0" />
    </a>
  );
};

export default Profile;
