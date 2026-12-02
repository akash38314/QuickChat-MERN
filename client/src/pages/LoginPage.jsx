import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import {
  MessageCircle,
  Eye,
  EyeOff,
  ArrowLeft,
  ArrowRight,
  Loader,
  Mail,
  Lock,
  User,
} from "lucide-react";

const LoginPage = () => {
  const { login } = useAuth();

  const [currState, setCurrState] = useState("Login");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [bio, setBio] = useState("");

  const [isDataSubmitted, setIsDataSubmitted] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const isSignup = currState === "Sign up";

  const inputClass =
    "w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3.5 text-white text-sm outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500/30 transition-all placeholder:text-gray-500 disabled:opacity-60";

  const onSubmitHandler = async (event) => {
    event.preventDefault();

    if (isLoading) return;

    setError("");

    if (isSignup && !isDataSubmitted) {
      if (!fullName.trim()) {
        setError("Please enter your full name.");
        return;
      }

      if (password.length < 6) {
        setError("Password must contain at least 6 characters.");
        return;
      }

      setIsDataSubmitted(true);
      return;
    }

    if (isSignup && !bio.trim()) {
      setError("Please write a short bio.");
      return;
    }

    const authPayload = isSignup
      ? {
          fullName: fullName.trim(),
          email: email.trim(),
          password,
          bio: bio.trim(),
        }
      : {
          email: email.trim(),
          password,
        };

    try {
      setIsLoading(true);

      const result = await login(isSignup ? "signup" : "login", authPayload);

      if (result === false || result?.success === false) {
        setError(
          result?.message || "Unable to continue. Please check your details.",
        );
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Something went wrong. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const switchAuthMode = () => {
    setCurrState(isSignup ? "Login" : "Sign up");
    setIsDataSubmitted(false);
    setShowPassword(false);
    setPassword("");
    setError("");
  };

  return (
    <div className="relative min-h-dvh w-full overflow-hidden bg-[#1c1631]">
      {/* Background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -left-40 size-[450px] rounded-full bg-violet-600/10 blur-[130px]" />
        <div className="absolute -bottom-40 -right-40 size-[450px] rounded-full bg-purple-600/10 blur-[130px]" />
      </div>

      <main className="relative min-h-dvh max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-center gap-10 lg:gap-24 px-5 py-10">
        {/* Branding */}
        <div className="flex flex-col items-center lg:items-start text-center lg:text-left w-full max-w-lg fade-in">
          <div className="size-20 sm:size-24 rounded-3xl bg-linear-to-br from-violet-500 to-purple-700 flex items-center justify-center mb-7">
            <MessageCircle size={46} strokeWidth={1.8} className="text-white" />
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white tracking-tight">
            Quick<span className="text-violet-400">Chat</span>
          </h1>

          <p className="mt-5 text-xl sm:text-2xl font-medium text-gray-200 tracking-tight">
            Good conversations start here.
          </p>

          <p className="mt-3 text-sm sm:text-base text-gray-400 max-w-sm leading-relaxed">
            A little closer, no matter how far apart.
          </p>
        </div>

        {/* Authentication Form */}
        <form
          onSubmit={onSubmitHandler}
          className="w-full max-w-md bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-6 sm:p-9 shadow-xl flex flex-col gap-5 fade-in"
        >
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <p className="text-violet-400 text-xs font-semibold uppercase tracking-widest mb-2">
                {isSignup ? "Get Started" : "Welcome Back"}
              </p>

              <h2 className="text-3xl font-bold text-white">
                {isSignup
                  ? isDataSubmitted
                    ? "Your Profile"
                    : "Create Account"
                  : "Sign In"}
              </h2>
            </div>

            {isSignup && isDataSubmitted && (
              <button
                type="button"
                disabled={isLoading}
                onClick={() => {
                  setIsDataSubmitted(false);
                  setError("");
                }}
                aria-label="Previous step"
                className="size-10 flex items-center justify-center rounded-xl bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white transition-colors"
              >
                <ArrowLeft size={20} />
              </button>
            )}
          </div>

          <p className="text-gray-400 text-sm leading-relaxed">
            {isSignup
              ? isDataSubmitted
                ? "Introduce yourself to your friends."
                : "Let's get your account set up."
              : "Sign in to continue your conversations."}
          </p>

          {/* Signup Progress */}
          {isSignup && (
            <div className="flex gap-2">
              <div className="h-1 flex-1 rounded-full bg-violet-500" />

              <div
                className={`h-1 flex-1 rounded-full transition-colors ${
                  isDataSubmitted ? "bg-violet-500" : "bg-white/10"
                }`}
              />
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div
              role="alert"
              className="bg-red-500/10 border border-red-500/20 rounded-xl p-3 text-red-400 text-sm"
            >
              {error}
            </div>
          )}

          {/* Credentials */}
          {!isDataSubmitted && (
            <div className="flex flex-col gap-5">
              {/* Full Name */}
              {isSignup && (
                <div>
                  <label
                    htmlFor="fullName"
                    className="block text-sm text-gray-300 mb-2"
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
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Enter your name"
                      autoComplete="name"
                      maxLength={50}
                      disabled={isLoading}
                      className={`${inputClass} pl-11`}
                      required
                    />
                  </div>
                </div>
              )}

              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="block text-sm text-gray-300 mb-2"
                >
                  Email Address
                </label>

                <div className="relative">
                  <Mail
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                  />

                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    autoComplete="email"
                    disabled={isLoading}
                    className={`${inputClass} pl-11`}
                    required
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="password"
                  className="block text-sm text-gray-300 mb-2"
                >
                  Password
                </label>

                <div className="relative">
                  <Lock
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                  />

                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    autoComplete={
                      isSignup ? "new-password" : "current-password"
                    }
                    minLength={isSignup ? 6 : undefined}
                    disabled={isLoading}
                    className={`${inputClass} pl-11 pr-12`}
                    required
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition-colors"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>

                {isSignup && (
                  <p className="text-xs text-gray-500 mt-2">
                    Use at least 6 characters.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Signup Step 2 */}
          {isSignup && isDataSubmitted && (
            <div>
              <label htmlFor="bio" className="block text-sm text-gray-300 mb-2">
                About You
              </label>

              <textarea
                id="bio"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                rows={4}
                maxLength={200}
                placeholder="Write a little about yourself..."
                disabled={isLoading}
                className={`${inputClass} resize-none`}
                required
              />

              <p className="text-right text-xs text-gray-500 mt-2">
                {bio.length}/200
              </p>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3.5 mt-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-semibold flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <>
                <Loader size={19} className="animate-spin" />
                Please wait...
              </>
            ) : (
              <>
                {isSignup
                  ? isDataSubmitted
                    ? "Create Account"
                    : "Continue"
                  : "Sign In"}

                <ArrowRight size={18} />
              </>
            )}
          </button>

          {/* Switch Authentication Mode */}
          <div className="border-t border-white/10 pt-5">
            <p className="text-center text-sm text-gray-400">
              {isSignup ? "Already have an account?" : "Don't have an account?"}

              <button
                type="button"
                disabled={isLoading}
                onClick={switchAuthMode}
                className="ml-2 text-violet-400 hover:text-violet-300 font-semibold transition-colors"
              >
                {isSignup ? "Sign In" : "Sign Up"}
              </button>
            </p>
          </div>
        </form>
      </main>
    </div>
  );
};

export default LoginPage;
