import { useEffect, useState } from "react";
import {
  UserRound,
  Mail,
  BriefcaseBusiness,
  CalendarDays,
  Pencil,
  Save,
  X,
  LoaderCircle,
  ShieldCheck,
} from "lucide-react";

import {
  getProfile,
  updateProfile,
  requestEmailChange,
} from "../features/auth/authService";

import useAuthStore from "../features/auth/authStore";

function Profile() {
  const authUser = useAuthStore((state) => state.user);

  const [profile, setProfile] = useState({
    name: "",
    email: "",
    professionalRole: "",
    otherProfessionalRole: "",
    dateOfBirth: "",
    avatar: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [message, setMessage] = useState({
    type: "",
    text: "",
  });
  const [newEmail, setNewEmail] = useState("");
  const [emailChangeLoading, setEmailChangeLoading] = useState(false);
  const [emailChangeMessage, setEmailChangeMessage] = useState({
    type: "",
    text: "",
  });
  const [showEmailPopup, setShowEmailPopup] = useState(false);
  const [emailVerified, setEmailVerified] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await getProfile();
        const user = response.user;

        setProfile({
          name: user.name || "",
          email: user.email || "",
          professionalRole: user.professionalRole || "",
          otherProfessionalRole: user.otherProfessionalRole || "",
          dateOfBirth: user.dateOfBirth
            ? new Date(user.dateOfBirth).toISOString().split("T")[0]
            : "",
          avatar: user.avatar || "",
        });
      } catch (error) {
        setMessage({
          type: "error",
          text: error.response?.data?.message || "Unable to load your profile.",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setProfile((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage({ type: "", text: "" });

    try {
      const response = await updateProfile({
        name: profile.name,
        professionalRole: profile.professionalRole,
        otherProfessionalRole: profile.otherProfessionalRole,
        dateOfBirth: profile.dateOfBirth || null,
      });

      const updatedUser = response.user;

      setProfile((prev) => ({
        ...prev,
        name: updatedUser.name || "",
        email: updatedUser.email || "",
        professionalRole: updatedUser.professionalRole || "",
        otherProfessionalRole: updatedUser.otherProfessionalRole || "",
        dateOfBirth: updatedUser.dateOfBirth
          ? new Date(updatedUser.dateOfBirth).toISOString().split("T")[0]
          : "",
        avatar: updatedUser.avatar || "",
      }));

      // Update only the user in Zustand.
      // Existing tokens and authentication state remain unchanged.
      useAuthStore.setState((state) => ({
        user: {
          ...state.user,
          ...updatedUser,
        },
      }));

      setIsEditing(false);
      setMessage({
        type: "success",
        text: response.message || "Profile updated successfully!",
      });
    } catch (error) {
      setMessage({
        type: "error",
        text: error.response?.data?.message || "Failed to update profile.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleEmailChange = async () => {
    if (!newEmail.trim()) return;

    if (newEmail.trim().toLowerCase() === profile.email.toLowerCase()) {
      setEmailChangeMessage({
        type: "error",
        text: "This is already your current email address.",
      });
      return;
    }

    setEmailChangeLoading(true);
    setEmailChangeMessage({ type: "", text: "" });

    try {
      const response = await requestEmailChange(newEmail.trim());

      setShowEmailPopup(true);
      setEmailChangeMessage({
        type: "success",
        text: response.message || "Verification link sent.",
      });
    } catch (error) {
      setEmailChangeMessage({
        type: "error",
        text:
          error.response?.data?.message || "Unable to request email change.",
      });
    } finally {
      setEmailChangeLoading(false);
    }
  };

  const handleCancel = async () => {
    setIsEditing(false);
    setMessage({ type: "", text: "" });

    try {
      const response = await getProfile();
      const user = response.user;

      setProfile({
        name: user.name || "",
        email: user.email || "",
        professionalRole: user.professionalRole || "",
        otherProfessionalRole: user.otherProfessionalRole || "",
        dateOfBirth: user.dateOfBirth
          ? new Date(user.dateOfBirth).toISOString().split("T")[0]
          : "",
        avatar: user.avatar || "",
      });
    } catch {
      setMessage({
        type: "error",
        text: "Unable to reload your profile.",
      });
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center text-slate-400">
        <LoaderCircle className="mr-3 animate-spin" size={24} />
        Loading profile...
      </div>
    );
  }

  const initials = profile.name
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen bg-[#080d18] p-5 text-slate-200 md:p-8">
      <div className="mx-auto max-w-5xl">
        {/* Page Header */}
        <div className="mb-8">
          <p className="mb-2 text-sm text-cyan-400">ACCOUNT MANAGEMENT</p>

          <h1 className="text-3xl font-bold text-white">My Profile</h1>

          <p className="mt-2 text-sm text-slate-400">
            Manage your personal information and account details.
          </p>
        </div>

        {/* Profile Header */}
        <div className="mb-6 rounded-2xl border border-slate-800 bg-[#111a2b] p-6">
          <div className="flex flex-col items-center gap-5 sm:flex-row">
            <div className="relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-cyan-500/50 bg-slate-800 text-3xl font-bold text-cyan-300">
              {initials || "U"}
            </div>

            <div className="text-center sm:text-left">
              <h2 className="text-xl font-semibold text-white">
                {profile.name || "Your Name"}
              </h2>

              <p className="mt-1 text-sm text-slate-400">{profile.email}</p>

              <p className="mt-3 text-xs text-emerald-400">
                <ShieldCheck size={14} className="mr-1 inline" />
                Account information
              </p>
            </div>

            <div className="sm:ml-auto">
              {!isEditing && (
                <button
                  onClick={() => setIsEditing(true)}
                  className="flex items-center gap-2 rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-4 py-2.5 text-sm font-medium text-cyan-300 transition hover:bg-cyan-500/20"
                >
                  <Pencil size={16} />
                  Edit Profile
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Notifications */}
        {message.text && (
          <div
            className={`mb-6 rounded-lg border p-4 text-sm ${
              message.type === "success"
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                : "border-red-500/30 bg-red-500/10 text-red-300"
            }`}
          >
            {message.text}
          </div>
        )}

        {/* Profile Form */}
        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-slate-800 bg-[#111a2b] p-6 md:p-8"
        >
          <div className="mb-7 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-white">
                Personal Information
              </h3>
              <p className="mt-1 text-sm text-slate-400">
                Your personal account details.
              </p>
            </div>

            <UserRound className="text-cyan-400" size={22} />
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* Full Name */}
            <div>
              <label className="mb-2 block text-sm text-slate-300">
                Full Name
              </label>

              <div className="relative">
                <UserRound
                  size={18}
                  className="absolute left-3 top-3.5 text-slate-500"
                />

                <input
                  type="text"
                  name="name"
                  value={profile.name}
                  onChange={handleChange}
                  disabled={!isEditing}
                  required
                  minLength={2}
                  maxLength={80}
                  className="w-full rounded-lg border border-slate-700 bg-[#0b1220] py-3 pl-10 pr-3 text-sm text-white outline-none transition focus:border-cyan-500 disabled:cursor-not-allowed disabled:opacity-70"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="mb-2 block text-sm text-slate-300">
                Email Address
              </label>

              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Mail
                    size={18}
                    className="absolute left-3 top-3.5 text-slate-500"
                  />

                  <input
                    type="email"
                    value={isEditing ? newEmail : profile.email}
                    onChange={(e) => setNewEmail(e.target.value)}
                    disabled={!isEditing}
                    placeholder="Enter your email"
                    className="w-full rounded-lg border border-slate-700 bg-[#0b1220] py-3 pl-10 pr-3 text-sm text-white outline-none focus:border-cyan-500 disabled:cursor-not-allowed disabled:opacity-70"
                  />
                </div>

                {isEditing && newEmail.trim() && (
                  <button
                    type="button"
                    onClick={handleEmailChange}
                    disabled={emailChangeLoading}
                    className="rounded-lg bg-cyan-600 px-4 py-3 text-sm font-semibold text-white hover:bg-cyan-500 disabled:opacity-50"
                  >
                    {emailChangeLoading ? "..." : "Verify"}
                  </button>
                )}

                {!isEditing && (
                  <span className="flex items-center gap-1 text-xs font-medium text-emerald-400">
                    <ShieldCheck size={16} />
                    Verified
                  </span>
                )}
              </div>

              {emailChangeMessage.text && (
                <p
                  className={`mt-2 text-xs ${
                    emailChangeMessage.type === "success"
                      ? "text-emerald-400"
                      : "text-red-400"
                  }`}
                >
                  {emailChangeMessage.text}
                </p>
              )}
            </div>

            {/* Professional Role */}
            <div>
              <label className="mb-2 block text-sm text-slate-300">
                Professional Role
              </label>

              <div className="relative">
                <BriefcaseBusiness
                  size={18}
                  className="absolute left-3 top-3.5 text-slate-500"
                />

                <select
                  name="professionalRole"
                  value={profile.professionalRole}
                  onChange={handleChange}
                  disabled={!isEditing}
                  required
                  className="w-full rounded-lg border border-slate-700 bg-[#0b1220] py-3 pl-10 pr-3 text-sm text-white outline-none transition focus:border-cyan-500 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  <option value="">Select Professional Role</option>
                  <option value="Student">Student</option>
                  <option value="Developer">Developer</option>
                  <option value="Security Analyst">Security Analyst</option>
                  <option value="Penetration Tester">Penetration Tester</option>
                  <option value="Security Researcher">
                    Security Researcher
                  </option>
                  <option value="IT Professional">IT Professional</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            {/* Other Professional Role */}
            {profile.professionalRole === "Other" && (
              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Please Specify Your Profession
                </label>

                <input
                  type="text"
                  name="otherProfessionalRole"
                  value={profile.otherProfessionalRole}
                  onChange={handleChange}
                  disabled={!isEditing}
                  required
                  maxLength={80}
                  placeholder="Enter your profession"
                  className="w-full rounded-lg border border-slate-700 bg-[#0b1220] px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-500 disabled:cursor-not-allowed disabled:opacity-70"
                />
              </div>
            )}

            {/* Date of Birth */}
            <div>
              <label className="mb-2 block text-sm text-slate-300">
                Date of Birth
              </label>

              <div className="relative">
                <CalendarDays
                  size={18}
                  className="absolute left-3 top-3.5 text-slate-500"
                />

                <input
                  type="date"
                  name="dateOfBirth"
                  value={profile.dateOfBirth}
                  onChange={handleChange}
                  disabled={!isEditing}
                  max={new Date().toISOString().split("T")[0]}
                  className="w-full rounded-lg border border-slate-700 bg-[#0b1220] py-3 pl-10 pr-3 text-sm text-white outline-none transition focus:border-cyan-500 disabled:cursor-not-allowed disabled:opacity-70"
                />
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          {isEditing && (
            <div className="mt-8 flex flex-wrap justify-end gap-3 border-t border-slate-800 pt-6">
              <button
                type="button"
                onClick={handleCancel}
                disabled={saving}
                className="flex items-center gap-2 rounded-lg border border-slate-700 px-5 py-2.5 text-sm text-slate-300 transition hover:bg-slate-800 disabled:opacity-50"
              >
                <X size={16} />
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-2 rounded-lg bg-cyan-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-cyan-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? (
                  <>
                    <LoaderCircle size={16} className="animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save size={16} />
                    Save Changes
                  </>
                )}
              </button>

              {showEmailPopup && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
                  <div className="w-full max-w-md rounded-2xl border border-slate-700 bg-[#111a2b] p-6 shadow-2xl">
                    <div className="mb-4 flex items-center gap-3">
                      <div className="rounded-full bg-cyan-500/10 p-3">
                        <Mail className="text-cyan-400" size={26} />
                      </div>

                      <h3 className="text-xl font-semibold text-white">
                        Verify Your Email
                      </h3>
                    </div>

                    <p className="text-sm leading-6 text-slate-300">
                      A verification link has been sent to:
                    </p>

                    <p className="my-3 break-all font-medium text-cyan-400">
                      {newEmail}
                    </p>

                    <p className="text-sm leading-6 text-slate-400">
                      Please check your inbox and click the verification link to
                      update your email address.
                    </p>

                    <button
                      type="button"
                      onClick={() => setShowEmailPopup(false)}
                      className="mt-6 w-full rounded-lg bg-cyan-600 py-3 text-sm font-semibold text-white hover:bg-cyan-500"
                    >
                      Okay
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </form>
      </div>
    </div>
  );
}

export default Profile;
