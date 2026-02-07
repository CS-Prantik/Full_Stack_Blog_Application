import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import Sidebar from "../components/Sidebar";
import profileStyles from "../styles/Profile.module.css";
import navStyles from "../styles/Navbar.module.css";

export default function Profile() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [isEditingBio, setIsEditingBio] = useState(false);
  const [bio, setBio] = useState("");
  const [tempBio, setTempBio] = useState("");
  const [bioImage, setBioImage] = useState("");

  const user = JSON.parse(localStorage.getItem("user"));
  const token = localStorage.getItem("token");

  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }

    const fetchData = async () => {
      try {
        // Fetch user profile bio (only bio and bioImage)
        const profileRes = await axios.get("http://localhost:5000/profile/profile", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (profileRes.status === 200) {
          setBio(profileRes.data.bio || "");
          setBioImage(profileRes.data.bioImage || "");
        }
      } catch (err) {
        console.error("Failed to fetch data:", err);
        // If profile doesn't exist, it will be created on first save
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [token]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleDropdown = () => {
    setOpen(!open);
  };

  const logout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    navigate("/login");
  };

  const handleStartBioEdit = () => {
    setIsEditingBio(true);
    setTempBio(bio);
  };

  const handleCancelBioEdit = () => {
    setIsEditingBio(false);
    setTempBio("");
  };

  const handleSaveBio = async () => {
    if (!tempBio.trim()) {
      alert("Bio is needed");
      return;
    }

    try {
      // Only send bio and bioImage (no other user fields)
      const res = await axios.put(
        "http://localhost:5000/profile/profile",
        {
          bio: tempBio,
          bioImage: bioImage
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (res.status === 200) {
        setBio(tempBio);
        setIsEditingBio(false);
        alert("Bio saved successfully!");
      }
    } catch (err) {
      console.error("Failed to save bio:", err);
      alert("Failed to save bio. Please try again.");
    }
  };

  const handleDeleteBio = async () => {
    if (window.confirm("Are you sure you want to delete your bio?")) {
      try {
        const res = await axios.delete("http://localhost:5000/profile/delete-bio", {
          headers: { Authorization: `Bearer ${token}` }
        });

        if (res.status === 200) {
          setBio("");
          setBioImage("");
          setTempBio("");
          setIsEditingBio(false);
          alert("Bio deleted successfully!");
        }
      } catch (err) {
        console.error("Failed to delete bio:", err);
        alert("Failed to delete bio. Please try again.");
      }
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      setBioImage(reader.result);
    };
    reader.readAsDataURL(file);
  };

  if (!user) {
    return (
      <>
        <Sidebar />
        <div className={profileStyles.page}>
          <div className={profileStyles.emptyState}>
            <p>No user logged in</p>
            <Link to="/login" className={profileStyles.createButton}>
              Go to Login
            </Link>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <div className={navStyles.navWrapper}>
        <div className={navStyles.gradientBg}></div>
        <nav className={navStyles.nav}>
          <div className={navStyles.logoContainer}>
            <Link to="/" className={navStyles.logo}>
              <span className={navStyles.logoIcon}>✦</span>
              <span className={navStyles.logoText}>Blogging Application</span>
            </Link>
          </div>

          <div className={navStyles.searchBox}></div>

          <div className={navStyles.right}>
            <button className={navStyles.button24} role="button">
              <Link className={navStyles.link} to="/editor">
                <span className={navStyles.buttonIcon}>✎</span>
                Create Post
              </Link>
            </button>

            <div className={navStyles.profileWrapper} ref={dropdownRef}>
              <img
                src={user.picture || "/account.png"}
                alt="profile"
                className={navStyles.avatar}
                onClick={toggleDropdown}
              />

              {open && (
                <div className={navStyles.dropdown}>
                  <p className={navStyles.name}>{user.name}</p>
                  <button onClick={logout}>
                    <span style={{ marginRight: '8px' }}>→</span>
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </nav>
      </div>

      <div className={profileStyles.pageContainer}>
        <Sidebar />

        <div className={profileStyles.mainContent}>
          <div className={profileStyles.profileCard}>
            <div className={profileStyles.profileTop}>
              <div className={profileStyles.profileInfo}>
                <img
                  src={user?.picture || "/account.png"}
                  alt="profile"
                  className={profileStyles.profileAvatar}
                />
                <h1 className={profileStyles.username}>{user?.name}</h1>
              </div>
            </div>

            <div className={profileStyles.bioSection}>
              {!bio && !isEditingBio ? (
                <div className={profileStyles.emptyBio}>
                  <div className={profileStyles.emptyBioIcon}>✍️</div>
                  <h2>Tell the world about yourself</h2>
                  <p>
                    Share your story, interests, experience, and what makes you unique.
                    Add images and make it personal.
                  </p>
                  <button className={profileStyles.getStartedBtn} onClick={handleStartBioEdit}>
                    Get started
                  </button>
                </div>
              ) : isEditingBio ? (
                <div className={profileStyles.bioEditor}>
                  <div className={profileStyles.bioEditorHeader}>
                    <h3>Edit your bio</h3>
                    <div className={profileStyles.bioEditorActions}>
                      <input
                        type="file"
                        accept="image/*"
                        id="bioImageUpload"
                        style={{ display: "none" }}
                        onChange={handleImageUpload}
                      />
                      <label htmlFor="bioImageUpload" className={profileStyles.insertPhotoBtn}>
                        📷 Add photo
                      </label>
                      <button
                        className={profileStyles.saveBtn}
                        onClick={handleDeleteBio}
                        style={{ marginRight: '8px' }}
                      >
                        Delete
                      </button>
                      <button className={profileStyles.cancelBtn} onClick={handleCancelBioEdit}>
                        Cancel
                      </button>
                      <button className={profileStyles.saveBtn} onClick={handleSaveBio}>
                        Save
                      </button>
                    </div>
                  </div>

                  {bioImage && (
                    <div className={profileStyles.bioImagePreview}>
                      <img src={bioImage} alt="Bio" />
                      <button
                        className={profileStyles.removeImageBtn}
                        onClick={() => setBioImage("")}
                      >
                        ✕
                      </button>
                    </div>
                  )}

                  <textarea
                    className={profileStyles.bioTextarea}
                    value={tempBio}
                    onChange={(e) => setTempBio(e.target.value)}
                    placeholder="Write your bio here..."
                    rows={12}
                  />
                </div>
              ) : (
                <div className={profileStyles.bioDisplay}>
                  <div className={profileStyles.bioDisplayHeader}>
                    <h3>About</h3>
                    <button className={profileStyles.editBioBtn} onClick={handleStartBioEdit}>
                      ✎ Edit
                    </button>
                  </div>

                  {bioImage && (
                    <img src={bioImage} alt="Bio" className={profileStyles.bioImage} />
                  )}

                  <p className={profileStyles.bioText}>{bio}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}