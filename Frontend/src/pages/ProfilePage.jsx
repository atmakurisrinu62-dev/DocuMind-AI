
import { useEffect, useState } from "react";
import { FaUserCircle, FaEnvelope, FaIdBadge, FaShieldAlt } from "react-icons/fa";
import API from "../services/api";

function ProfilePage() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await API.get("/profile");
        setProfile(response.data);
      } catch (err) {
        setError(
          err.response?.data?.detail || "Unable to load profile details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-stone-400">
        Loading profile...
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 text-red-400">
        {error}
      </div>
    );
  }

  const name =
    profile?.full_name || profile?.username || profile?.name || "User";

  return (
    <div className="max-w-4xl mx-auto p-6 md:p-10 text-stone-100">
      <div className="mb-8">
        <h1 className="text-3xl font-semibold">My Profile</h1>
        <p className="text-stone-400 mt-2">
          View your DocuTrust account information.
        </p>
      </div>

      <div className="rounded-2xl border border-stone-800 bg-[#211d1a] p-6 md:p-8">
        <div className="flex flex-col sm:flex-row items-center gap-5 pb-8 border-b border-stone-800">
          <div className="w-20 h-20 rounded-full bg-amber-700/20 flex items-center justify-center">
            <FaUserCircle className="text-5xl text-amber-500" />
          </div>

          <div className="text-center sm:text-left">
            <h2 className="text-2xl font-semibold">{name}</h2>
            <p className="text-stone-400 mt-1">
              DocuTrust AI Member
            </p>
          </div>
        </div>

        <div className="mt-8 space-y-6">
          <div className="flex items-center gap-4">
            <FaUserCircle className="text-amber-500 text-xl" />
            <div>
              <p className="text-sm text-stone-400">Full Name</p>
              <p className="mt-1">{name}</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <FaEnvelope className="text-amber-500 text-xl" />
            <div>
              <p className="text-sm text-stone-400">Email Address</p>
              <p className="mt-1">{profile?.email || "Not available"}</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <FaIdBadge className="text-amber-500 text-xl" />
            <div>
              <p className="text-sm text-stone-400">User ID</p>
              <p className="mt-1">
                {profile?.id || profile?.user_id || "Not available"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <FaShieldAlt className="text-amber-500 text-xl" />
            <div>
              <p className="text-sm text-stone-400">Account Status</p>
              <p className="mt-1 text-green-400">Authenticated</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProfilePage;
