import React, { useState, useEffect, useRef, useContext } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaCog,
  FaUser,
  FaLock,
  FaSave,
  FaCamera,
  FaUserCircle,
  FaTimes
} from "react-icons/fa";
import Sidebar from "../Components/Sidebar";
import Header from "../Components/Header";
import Footer from "../Components/Footer";
import Popup from "../Components/Popup";
import Loader from "../Components/Loader";
import { api, authAPI } from "../utils/api";
import { AuthContext } from "../context/AuthContext";
import "./Settings.css";

export default function Settings({ onNavigate, activePage }) {
  const navigate = useNavigate();
  const { currentUser, updateUser } = useContext(AuthContext);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState("profile");
  const fileInputRef = useRef(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Popup State
  const [popup, setPopup] = useState({
    isOpen: false,
    type: 'success',
    message: '',
    showConfirm: false
  });

  const [profileData, setProfileData] = useState({
    name: "",
    email: "",
    phone: "",
    department: "",
    position: "",
    avatar_url: ""
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });

  useEffect(() => {
    fetchUserProfile();
  }, []);

  const fetchUserProfile = async () => {
    try {
      setLoading(true);
      const response = await authAPI.getCurrentUser();
      if (response.success) {
        setProfileData({
          name: response.user.name || "",
          email: response.user.email || "",
          phone: response.user.phone || "",
          department: response.user.department || "",
          position: response.user.position || "",
          avatar_url: response.user.avatar_url || ""
        });
      }
    } catch (error) {
      console.error("Failed to fetch profile:", error);
      setPopup({
        isOpen: true,
        type: 'error',
        message: 'Failed to load profile data.'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    setProfileData(prev => ({ ...prev, [name]: value }));
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordData(prev => ({ ...prev, [name]: value }));
  };

  const convertFileToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setPopup({
        isOpen: true,
        type: "error",
        message: "Please select a valid image file."
      });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setPopup({
        isOpen: true,
        type: "error",
        message: "Image size must be less than 5MB."
      });
      return;
    }

    setUploadingImage(true);

    try {
      const base64Image = await convertFileToBase64(file);
      const uploadResponse = await api.post("/upload/image", {
        image: base64Image,
        folder: "profiles"
      });

      if (uploadResponse.success && uploadResponse.imageUrl) {
        setProfileData(prev => ({ ...prev, avatar_url: uploadResponse.imageUrl }));
        setPopup({
          isOpen: true,
          type: "success",
          message: "Profile photo loaded successfully! Save changes to apply."
        });
      } else {
        throw new Error(uploadResponse.message || "Upload failed");
      }
    } catch (error) {
      console.error("Image upload failed:", error);
      setPopup({
        isOpen: true,
        type: "error",
        message: error.message || "Failed to upload image. Please try again."
      });
    } finally {
      setUploadingImage(false);
    }
  };

  const handleRemoveImage = () => {
    setProfileData(prev => ({ ...prev, avatar_url: "" }));
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const response = await api.put(`/staff/${currentUser.id}`, {
        name: profileData.name,
        phone: profileData.phone,
        department: profileData.department,
        position: profileData.position,
        avatar_url: profileData.avatar_url
      });

      if (response.success || response.status === 'success') {
        const updatedStaff = response.staff || profileData;
        const newUser = { ...currentUser, ...updatedStaff };

        updateUser(newUser);
        sessionStorage.setItem('user', JSON.stringify(newUser));

        setPopup({
          isOpen: true,
          type: 'success',
          message: 'Profile configuration updated successfully!'
        });
      }
    } catch (error) {
      console.error("Failed to update profile:", error);
      setPopup({
        isOpen: true,
        type: 'error',
        message: error.message || 'Synchronization failed. Please check your connection.'
      });
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPopup({
        isOpen: true,
        type: 'warning',
        message: "New passwords don't match!"
      });
      return;
    }

    if (passwordData.newPassword.length < 6) {
      setPopup({
        isOpen: true,
        type: 'warning',
        message: "Password must be at least 6 characters!"
      });
      return;
    }

    setSaving(true);

    try {
      // Update password via dedicated auth endpoint for better security (requires current password)
      const response = await api.post('/auth/change-admin-password', {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword
      });

      if (response.status === 'success' || response.success) {
        setPopup({
          isOpen: true,
          type: 'success',
          message: 'Password changed successfully!'
        });
        setPasswordData({ currentPassword: "", newPassword: "", confirmPassword: "" });
      }
    } catch (error) {
      console.error("Failed to change password:", error);
      setPopup({
        isOpen: true,
        type: 'error',
        message: 'Failed to change password. Please try again.'
      });
    } finally {
      setSaving(false);
    }
  };

  const closePopup = () => {
    setPopup(prev => ({ ...prev, isOpen: false }));
  };

  if (loading) {
    return <Loader />;
  }

  return (
    <div>
      <Sidebar
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        activePage={activePage || "settings"}
      />
      <Popup
        isOpen={popup.isOpen}
        type={popup.type}
        message={popup.message}
        onClose={closePopup}
      />

      <div className="dashboard-main">
        <Header onMenuClick={() => setSidebarOpen(true)} />

        <main className="settings-container">
          {/* Settings Header */}
          <div className="settings-header">
            <div className="header-content-settings">
              <h1>
                <FaCog />
                Settings
              </h1>
              <p>Manage your profile and security preferences</p>
            </div>
          </div>

          {/* Settings Tabs */}
          <div className="settings-tabs">
            <button
              className={`tab-btn ${activeTab === "profile" ? "active" : ""}`}
              onClick={() => setActiveTab("profile")}
            >
              <FaUser />
              Profile
            </button>
            <button
              className={`tab-btn ${activeTab === "password" ? "active" : ""}`}
              onClick={() => setActiveTab("password")}
            >
              <FaLock />
              Password
            </button>
          </div>

          {/* Tab Content */}
          <div className="settings-content">
            {/* Profile Tab */}
            {activeTab === "profile" && (
              <div className="settings-panel">
                <h2 className="panel-title">
                  <FaUser />
                  Profile Information
                </h2>

                <form onSubmit={handleSaveProfile} className="settings-form">
                  {/* Avatar Section */}
                  <div className="avatar-section">
                    <div className="avatar-display">
                      {profileData.avatar_url ? (
                        <img src={profileData.avatar_url} alt="Avatar" />
                      ) : (
                        <FaUserCircle />
                      )}
                    </div>
                    <div className="avatar-upload">
                      <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleImageUpload}
                        style={{ display: 'none' }}
                        accept="image/*"
                      />
                      <button
                        type="button"
                        className="btn-upload-avatar"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={uploadingImage}
                      >
                        <FaCamera />
                        {uploadingImage ? "Uploading..." : "Upload Photo"}
                      </button>
                      {profileData.avatar_url && (
                        <button
                          type="button"
                          className="btn-remove-avatar"
                          onClick={handleRemoveImage}
                          disabled={uploadingImage}
                        >
                          <FaTimes />
                          Remove Photo
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="form-grid">
                    <div className="form-group-settings">
                      <label htmlFor="name">
                        <FaUser />
                        Full Name
                      </label>
                      <input
                        type="text"
                        id="name"
                        name="name"
                        value={profileData.name}
                        onChange={handleProfileChange}
                        placeholder="Enter your full name"
                      />
                    </div>

                    <div className="form-group-settings">
                      <label htmlFor="email">
                        <FaUser />
                        Email Address
                      </label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        value={profileData.email}
                        onChange={handleProfileChange}
                        placeholder="your@email.com"
                        disabled
                      />
                    </div>

                    <div className="form-group-settings">
                      <label htmlFor="phone">Phone Number</label>
                      <input
                        type="tel"
                        id="phone"
                        name="phone"
                        value={profileData.phone}
                        onChange={handleProfileChange}
                        placeholder="+234 800 000 0000"
                      />
                    </div>

                    <div className="form-group-settings">
                      <label htmlFor="department">Department</label>
                      <input
                        type="text"
                        id="department"
                        name="department"
                        value={profileData.department}
                        onChange={handleProfileChange}
                        placeholder="e.g., Engineering"
                      />
                    </div>

                    <div className="form-group-settings">
                      <label htmlFor="position">Position</label>
                      <input
                        type="text"
                        id="position"
                        name="position"
                        value={profileData.position}
                        onChange={handleProfileChange}
                        placeholder="e.g., Senior Engineer"
                      />
                    </div>
                  </div>

                  <div className="form-actions-settings">
                    <button type="submit" className="btn-save" disabled={saving}>
                      <FaSave />
                      {saving ? "Saving..." : "Save Changes"}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Password Tab */}
            {activeTab === "password" && (
              <div className="settings-panel">
                <h2 className="panel-title">
                  <FaLock />
                  Change Password
                </h2>

                <form onSubmit={handleChangePassword} className="settings-form">
                  <div className="form-group-settings">
                    <label htmlFor="currentPassword">
                      <FaLock />
                      Current Password
                    </label>
                    <input
                      type="password"
                      id="currentPassword"
                      name="currentPassword"
                      value={passwordData.currentPassword}
                      onChange={handlePasswordChange}
                      placeholder="Enter current password"
                      required
                    />
                  </div>

                  <div className="form-group-settings">
                    <label htmlFor="newPassword">
                      <FaLock />
                      New Password
                    </label>
                    <input
                      type="password"
                      id="newPassword"
                      name="newPassword"
                      value={passwordData.newPassword}
                      onChange={handlePasswordChange}
                      placeholder="Enter new password"
                      required
                    />
                  </div>

                  <div className="form-group-settings">
                    <label htmlFor="confirmPassword">
                      <FaLock />
                      Confirm New Password
                    </label>
                    <input
                      type="password"
                      id="confirmPassword"
                      name="confirmPassword"
                      value={passwordData.confirmPassword}
                      onChange={handlePasswordChange}
                      placeholder="Confirm new password"
                    />
                  </div>

                  <div className="form-actions-settings">
                    <button type="submit" className="btn-save" disabled={saving}>
                      <FaSave />
                      {saving ? "Changing..." : "Change Password"}
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </main>

        <div className="dashboard-footer">
          <Footer />
        </div>
      </div>
    </div>
  );
}