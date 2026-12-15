
import { useEffect, useState } from "react";
import api from "../api/client";
import "./Profile.css";

function Profile() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await api.get("/users/me");
        setProfile(response.data.user);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load your profile."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleChange = (e) => {
    setProfile({
      ...profile,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const response = await api.patch("/users/me", {
        full_name: profile.full_name,
        phone: profile.phone,
        date_of_birth: profile.date_of_birth
      });

      setProfile(response.data.user);
      setSuccess("Your profile was updated successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update your profile."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="profile-message">Loading profile...</div>;
  }

  if (!profile) {
    return <div className="profile-message profile-error">{error}</div>;
  }

  return (
    <main className="profile-page">
      <header className="profile-header">
        <p className="profile-eyebrow">ACCOUNT SETTINGS</p>
        <h1>My Profile</h1>
        <p>View and update your personal information.</p>
      </header>

      <form className="profile-form" onSubmit={handleSubmit}>
        <div className="profile-field">
          <label htmlFor="full_name">Full Name</label>
          <input
            id="full_name"
            name="full_name"
            value={profile.full_name || ""}
            onChange={handleChange}
            required
          />
        </div>

        <div className="profile-field">
          <label htmlFor="email">Email Address</label>
          <input
            id="email"
            type="email"
            value={profile.email || ""}
            disabled
          />
        </div>

        <div className="profile-field">
          <label htmlFor="phone">Phone Number</label>
          <input
            id="phone"
            name="phone"
            value={profile.phone || ""}
            onChange={handleChange}
          />
        </div>

        <div className="profile-field">
          <label htmlFor="date_of_birth">Date of Birth</label>
          <input
            id="date_of_birth"
            name="date_of_birth"
            type="date"
            value={profile.date_of_birth?.slice(0, 10) || ""}
            onChange={handleChange}
          />
        </div>

        <div className="profile-info">
          <span>Account eligibility</span>
          <strong>{profile.eligible ? "Eligible" : "Not eligible"}</strong>
        </div>

        <div className="profile-info">
          <span>Unpaid balance</span>
          <strong>{profile.unpaid_balance ?? "—"}</strong>
        </div>

        {error && <p className="profile-error">{error}</p>}
        {success && <p className="profile-success">{success}</p>}

        <button type="submit" disabled={saving}>
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </form>
    </main>
  );
}

export default Profile;
