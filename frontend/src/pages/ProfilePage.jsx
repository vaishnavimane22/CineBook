import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { updateUserProfile, changePassword } from "../services/userServices";
import AccountPanel from "../components/AccountPanel";
import toast from "react-hot-toast";
import "./ProfilePage.css";

const ProfilePage = () => {
  const { user, login } = useAuth();
  const [editMode, setEditMode] = useState(false);
  const [pwdMode, setPwdMode] = useState(false);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    name: user?.name || "",
    phone: user?.phone || "",
  });

  const [pwdData, setPwdData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const handleProfileSave = async () => {
    setSaving(true);
    try {
      const res = await updateUserProfile(formData);
      localStorage.setItem("user", JSON.stringify(res.user || res));
      toast.success("Profile updated!");
      setEditMode(false);
    } catch (err) {
      toast.error(err.message || "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async () => {
    if (pwdData.newPassword !== pwdData.confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    if (pwdData.newPassword.length < 6) {
      toast.error("New password must be at least 6 characters");
      return;
    }
    setSaving(true);
    try {
      await changePassword({
        currentPassword: pwdData.currentPassword,
        newPassword: pwdData.newPassword,
      });
      toast.success("Password changed successfully!");
      setPwdMode(false);
      setPwdData({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err) {
      toast.error(err.message || "Failed to change password");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="profile-page">
      <div className="profile-inner">
        <aside className="profile-sidebar">
          <AccountPanel />
        </aside>

        <main className="profile-main">
          <h1 className="profile-title">My Profile</h1>

          {/* Profile Card */}
          <div className="profile-card">
            <div className="profile-card-header">
              <div className="profile-avatar-large">
                {user?.name?.charAt(0)?.toUpperCase() || "U"}
              </div>
              <div>
                <h2 className="profile-name">{user?.name}</h2>
                <p className="profile-email">{user?.email}</p>
                {user?.role === "admin" && <span className="admin-badge">Admin</span>}
              </div>
            </div>

            {!editMode ? (
              <div className="profile-details">
                <div className="detail-row">
                  <span className="detail-key">Full Name</span>
                  <span className="detail-val">{user?.name || "—"}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-key">Email</span>
                  <span className="detail-val">{user?.email}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-key">Phone</span>
                  <span className="detail-val">{user?.phone || "Not added"}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-key">Member Since</span>
                  <span className="detail-val">
                    {user?.createdAt
                      ? new Date(user.createdAt).toLocaleDateString("en-IN", { year: "numeric", month: "long" })
                      : "—"}
                  </span>
                </div>
                <button className="edit-btn" onClick={() => setEditMode(true)}>
                  Edit Profile
                </button>
              </div>
            ) : (
              <div className="profile-edit-form">
                <div className="form-group">
                  <label>Full Name</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="profile-input"
                    placeholder="Enter your name"
                  />
                </div>
                <div className="form-group">
                  <label>Phone</label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="profile-input"
                    placeholder="Enter phone number"
                  />
                </div>
                <div className="form-actions">
                  <button className="save-btn" onClick={handleProfileSave} disabled={saving}>
                    {saving ? "Saving..." : "Save Changes"}
                  </button>
                  <button className="cancel-edit-btn" onClick={() => setEditMode(false)}>
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Password Section */}
          <div className="profile-card">
            <div className="pwd-header">
              <div>
                <h3 className="pwd-title">Password & Security</h3>
                <p className="pwd-sub">Change your account password</p>
              </div>
              {!pwdMode && (
                <button className="edit-btn" onClick={() => setPwdMode(true)}>
                  Change Password
                </button>
              )}
            </div>

            {pwdMode && (
              <div className="profile-edit-form">
                {[
                  { key: "currentPassword", label: "Current Password" },
                  { key: "newPassword", label: "New Password" },
                  { key: "confirmPassword", label: "Confirm New Password" },
                ].map(({ key, label }) => (
                  <div key={key} className="form-group">
                    <label>{label}</label>
                    <input
                      type="password"
                      value={pwdData[key]}
                      onChange={(e) => setPwdData({ ...pwdData, [key]: e.target.value })}
                      className="profile-input"
                      placeholder={label}
                    />
                  </div>
                ))}
                <div className="form-actions">
                  <button className="save-btn" onClick={handlePasswordChange} disabled={saving}>
                    {saving ? "Saving..." : "Update Password"}
                  </button>
                  <button className="cancel-edit-btn" onClick={() => setPwdMode(false)}>
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default ProfilePage;