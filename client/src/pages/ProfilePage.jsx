import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { ArrowLeft, Camera, User, Save, Loader, X } from "lucide-react";
import toast from "react-hot-toast";

// Convert Image to Base64
const convertToBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Unable to read image"));

    reader.readAsDataURL(file);
  });
};

// Reusable Profile Avatar
const ProfileAvatar = ({ src, name, className }) => {
  const [imageFailed, setImageFailed] = useState(false);

  return src && !imageFailed ? (
    <img
      src={src}
      alt={name || "Profile"}
      onError={() => setImageFailed(true)}
      className={`${className} rounded-full object-cover border-2 border-violet-500/50`}
    />
  ) : (
    <div
      className={`${className} rounded-full bg-violet-600/20 border-2 border-violet-500/40 flex items-center justify-center text-white font-bold`}
    >
      {name?.trim().charAt(0).toUpperCase() || "U"}
    </div>
  );
};

const ProfilePage = () => {
  const { authUser, updateProfile } = useAuth();

  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [selectedImg, setSelectedImg] = useState(null);
  const [previewImg, setPreviewImg] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);

  // Initialize Profile Data
  useEffect(() => {
    if (authUser) {
      setName(authUser.fullName || "");
      setBio(authUser.bio || "");
    }
  }, [authUser]);

  // Generate Image Preview
  useEffect(() => {
    if (!selectedImg) {
      setPreviewImg("");
      return;
    }

    const objectUrl = URL.createObjectURL(selectedImg);

    setPreviewImg(objectUrl);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [selectedImg]);

  // Validate Selected Image
  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      toast.error("Please select a JPG, PNG or WEBP image.");
      e.target.value = "";
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      toast.error("Image size must be less than 2MB.");
      e.target.value = "";
      return;
    }

    setSelectedImg(file);

    e.target.value = "";
  };

  // Update Profile
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isUpdating) return;

    if (!name.trim()) {
      toast.error("Full name is required.");
      return;
    }

    if (!bio.trim()) {
      toast.error("Please enter your bio.");
      return;
    }

    try {
      setIsUpdating(true);

      const profileData = {
        fullName: name.trim(),
        bio: bio.trim(),
      };

      if (selectedImg) {
        profileData.profilePic = await convertToBase64(selectedImg);
      }

      const result = await updateProfile(profileData);

      if (result === true || result?.success === true) {
        navigate("/", { replace: true });
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update profile.");
    } finally {
      setIsUpdating(false);
    }
  };

  const avatarSrc = previewImg || authUser?.profilePic || "";

  const inputClass =
    "w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3.5 text-white text-sm outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-all placeholder:text-gray-500";

  if (!authUser) {
    return (
      <div className="min-h-dvh bg-[#1c1631] flex items-center justify-center">
        <Loader size={40} className="animate-spin text-violet-500" />
      </div>
    );
  }

  return (
    <div className="relative min-h-dvh bg-[#1c1631] overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -left-40 size-96 rounded-full bg-violet-600/20 blur-[120px]" />

        <div className="absolute -bottom-40 -right-40 size-96 rounded-full bg-purple-600/20 blur-[120px]" />
      </div>

      {/* Main Layout */}
      <main className="relative min-h-dvh flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-5xl bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl shadow-2xl overflow-hidden fade-in">
          {/* Top Navigation */}
          <div className="flex items-center justify-between px-5 sm:px-8 py-4 border-b border-white/10">
            <button
              type="button"
              disabled={isUpdating}
              onClick={() => navigate("/")}
              className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors text-sm"
            >
              <ArrowLeft size={19} />
              Back to chats
            </button>

            <span className="text-violet-400 text-sm font-semibold">
              QuickChat
            </span>
          </div>

          <div className="flex flex-col md:flex-row">
            {/* LEFT: Profile Form */}
            <form
              onSubmit={handleSubmit}
              className="flex-1 min-w-0 flex flex-col gap-6 p-6 sm:p-10"
            >
              {/* Form Header */}
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-violet-400 mb-2">
                  Your Account
                </p>

                <h1 className="text-3xl font-bold text-white tracking-tight">
                  Profile Settings
                </h1>

                <p className="text-gray-400 text-sm mt-2">
                  Manage your personal information and profile photo.
                </p>
              </div>

              {/* Profile Image Upload */}
              <div className="flex items-center gap-4">
                <div className="relative shrink-0">
                  <ProfileAvatar
                    key={avatarSrc}
                    src={avatarSrc}
                    name={name}
                    className="size-20 text-3xl"
                  />

                  <label
                    htmlFor="avatar"
                    title="Change profile photo"
                    className="absolute bottom-0 right-0 size-8 rounded-full bg-violet-600 hover:bg-violet-700 border-2 border-[#1c1631] flex items-center justify-center text-white cursor-pointer transition-colors"
                  >
                    <Camera size={15} />
                  </label>
                </div>

                <div className="flex-1 min-w-0">
                  <label
                    htmlFor="avatar"
                    className="text-sm font-semibold text-white hover:text-violet-400 cursor-pointer"
                  >
                    Change Profile Photo
                  </label>

                  <p className="text-xs text-gray-500 mt-1">
                    JPG, PNG or WEBP. Maximum 2MB.
                  </p>

                  {selectedImg && (
                    <button
                      type="button"
                      disabled={isUpdating}
                      onClick={() => setSelectedImg(null)}
                      className="flex items-center gap-1 text-xs text-red-400 mt-2"
                    >
                      <X size={13} />
                      Remove selected image
                    </button>
                  )}
                </div>

                <input
                  id="avatar"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageChange}
                  disabled={isUpdating}
                  className="sr-only"
                />
              </div>

              {/* Full Name */}
              <div>
                <label
                  htmlFor="fullName"
                  className="block text-sm font-medium text-gray-300 mb-2"
                >
                  Full Name
                </label>

                <div className="relative">
                  <User
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                  />

                  <input
                    id="fullName"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your full name"
                    maxLength={50}
                    disabled={isUpdating}
                    className={`${inputClass} pl-11`}
                    required
                  />
                </div>
              </div>

              {/* Email Address */}
              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-medium text-gray-300 mb-2"
                >
                  Email Address
                </label>

                <input
                  id="email"
                  type="email"
                  value={authUser.email || ""}
                  readOnly
                  className={`${inputClass} opacity-60 cursor-not-allowed`}
                />

                <p className="text-xs text-gray-500 mt-2">
                  Your registered email cannot be changed here.
                </p>
              </div>

              {/* Bio */}
              <div>
                <label
                  htmlFor="bio"
                  className="block text-sm font-medium text-gray-300 mb-2"
                >
                  About You
                </label>

                <textarea
                  id="bio"
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Tell us about yourself..."
                  rows={4}
                  maxLength={200}
                  disabled={isUpdating}
                  className={`${inputClass} resize-none`}
                  required
                />

                <p className="text-xs text-gray-500 text-right mt-1">
                  {bio.length}/200
                </p>
              </div>

              {/* Save Button */}
              <button
                type="submit"
                disabled={isUpdating}
                className="w-full py-3.5 rounded-xl bg-linear-to-r from-violet-600 to-purple-600 text-white font-semibold flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-violet-600/30 transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isUpdating ? (
                  <>
                    <Loader size={19} className="animate-spin" />
                    Updating Profile...
                  </>
                ) : (
                  <>
                    <Save size={19} />
                    Save Changes
                  </>
                )}
              </button>
            </form>

            {/* RIGHT: Live Profile Preview */}
            <aside className="hidden md:flex w-[40%] shrink-0 flex-col items-center justify-center bg-black/15 border-l border-white/10 p-8 relative overflow-hidden">
              <div className="absolute -top-20 -right-20 size-60 rounded-full bg-violet-600/15 blur-[90px]" />

              <div className="relative w-full text-center">
                <p className="text-xs font-semibold uppercase tracking-widest text-gray-500 mb-8">
                  Live Profile Preview
                </p>

                <div className="relative w-fit mx-auto">
                  <div className="absolute inset-0 bg-violet-600/20 rounded-full blur-2xl" />

                  <div className="relative">
                    <ProfileAvatar
                      key={avatarSrc}
                      src={avatarSrc}
                      name={name}
                      className="size-40 lg:size-48 text-7xl"
                    />

                    <span className="absolute bottom-3 right-3 size-5 rounded-full bg-green-500 border-4 border-[#29243c]" />
                  </div>
                </div>

                <h2 className="mt-6 text-2xl font-bold text-white break-words">
                  {name.trim() || "Your Name"}
                </h2>

                <p className="text-green-400 text-xs mt-2">Online</p>

                <div className="border-t border-white/10 mt-6 pt-5">
                  <p className="text-gray-400 text-sm leading-relaxed whitespace-pre-wrap break-words">
                    {bio.trim() || "Your story starts here..."}
                  </p>
                </div>

                <div className="mt-8 inline-flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-full text-xs text-gray-400">
                  <User size={14} />
                  QuickChat Member
                </div>
              </div>
            </aside>
          </div>
        </div>
      </main>
    </div>
  );
};

export default ProfilePage;
