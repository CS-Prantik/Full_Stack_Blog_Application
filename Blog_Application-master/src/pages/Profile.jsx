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

          <div className={navStyles.searchBox}>
            {/* <input
              type="text"
              placeholder="Search blogs, topics, authors..."
              className={navStyles.searchInput}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            /> */}
          </div>

          <div className={navStyles.right}>
            <button className={navStyles.button24} role="button">
              <Link className={navStyles.link} to="/editor">
                <span className={navStyles.buttonIcon}>✎</span>
                Create Post
              </Link>
            </button>

            {!user ? (
              <>
                <Link className={navStyles.loginLink} to="/login">
                  <span className={navStyles.linkIcon}>→</span>
                  Login
                </Link>
                <Link className={navStyles.signup} to="/register">
                  <span className={navStyles.signupGlow}></span>
                  Sign Up
                </Link>
              </>
            ) : (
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
                    {/* <Link className={navStyles.dropdownLink} to="/profile" onClick={() => setOpen(false)}>
                      <span className={navStyles.dropdownIcon}>👤</span>
                      Profile
                    </Link>
                    <Link className={navStyles.dropdownLink} to="/editor" onClick={() => setOpen(false)}>
                      <span className={navStyles.dropdownIcon}>✎</span>
                      Create Post
                    </Link> */}
                    <button onClick={logout}>
                      <span style={{ marginRight: '8px' }}>→</span>
                      Logout
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </nav>
      </div>

      <div className={profileStyles.layout}>
        <Sidebar />

        <main className={profileStyles.main}>
          {/* Profile Header */}
          <div className={profileStyles.profileHeader}>
            <h1 className={profileStyles.username}>{user?.name}</h1>

            <div className={profileStyles.profileRight}>
              <img
                src={user?.picture || "/account.png"}
                alt="profile"
                className={profileStyles.profileAvatar}
              />
              {/* <button className={profileStyles.editBtn} onClick={() => navigate("/settings")}>
                Edit profile
              </button> */}
            </div>
          </div>



          {/* About Section */}
          <div className={profileStyles.content}>
            {!bio && !isEditingBio ? (
              // Empty state - show "Get started"
              <div className={profileStyles.emptyAbout}>
                <h2>Tell the world about yourself</h2>
                <p>
                  Here's where you can share more about yourself: your history, work
                  experience, accomplishments, interests, dreams, and more. You can
                  even add images and use rich text to personalize your bio.
                </p>
                <button className={profileStyles.getStartedBtn} onClick={handleStartBioEdit}>
                  Get started
                </button>
              </div>
            ) : isEditingBio ? (
              // Edit mode
              <div className={profileStyles.bioEditor}>
                <div className={profileStyles.bioEditorHeader}>
                  <input
                    type="file"
                    accept="image/*"
                    id="bioImageUpload"
                    style={{ display: "none" }}
                    onChange={handleImageUpload}
                  />
                  <label htmlFor="bioImageUpload" className={profileStyles.insertPhotoBtn}>
                    <span>📷</span> Insert photo
                  </label>

                  <div className={profileStyles.bioEditorActions}>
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
                  rows={10}
                />

                <div className={profileStyles.followingSection}>
                  {/* <a href="#" className={profileStyles.followingLink}>
                      1 following
                    </a> */}
                </div>
              </div>
            ) : (
              // Display mode
              <div className={profileStyles.bioDisplay}>
                <div className={profileStyles.bioDisplayHeader}>
                  <button className={profileStyles.editBioBtn} onClick={handleStartBioEdit}>
                    Edit
                  </button>
                </div>

                {bioImage && (
                  <img src={bioImage} alt="Bio" className={profileStyles.bioImage} />
                )}

                <div className={profileStyles.bioText}>{bio}</div>

                <div className={profileStyles.followingSection}>
                  {/* <a href="#" className={profileStyles.followingLink}>
                      1 following
                    </a> */}
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </>
  );
}