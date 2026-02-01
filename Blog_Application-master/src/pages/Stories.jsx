import { Link, useNavigate } from "react-router-dom";
import { useState, useEffect, useRef } from "react";
import axios from "axios";
import styles from "../styles/Stories.module.css"; // The new CSS
import navStyles from "../styles/Navbar.module.css"; // Preserving Navbar styles
import Sidebar from "../components/Sidebar";

const Stories = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('draft'); // 'draft' | 'published'
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false); // Dropdown state
  const [search, setSearch] = useState("");

  // Import Modal State
  const [showImportModal, setShowImportModal] = useState(false);
  const [importUrl, setImportUrl] = useState("");
  const [importing, setImporting] = useState(false);

  const user = JSON.parse(localStorage.getItem("user"));
  const dropdownRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    if (open) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  // Fetch posts when tab changes
  useEffect(() => {
    fetchPosts();
  }, [activeTab]);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");

      let url = `http://localhost:5000/draft/published`; // Fetch published stories
      if (activeTab === 'draft') {
        url = `http://localhost:5000/draft`;
      }

      const res = await axios.get(url, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setPosts(res.data);
    } catch (err) {
      console.error("Failed to fetch posts", err);
    } finally {
      setLoading(false);
    }
  };

  const handleImport = async () => {
    if (!importUrl) return;
    try {
      setImporting(true);
      const token = localStorage.getItem("token");
      await axios.post("http://localhost:5000/draft/import", { url: importUrl }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      // On success, switch to drafts and reload
      setImportUrl("");
      setShowImportModal(false);
      if (activeTab === 'draft') fetchPosts();
      else setActiveTab('draft');

      alert("Story imported successfully as a draft!");
    } catch (err) {
      console.error("Import failed", err);
      alert("Failed to import story. Please try again.");
    } finally {
      setImporting(false);
    }
  };

  const handlePublish = async (postId) => {
    try {
      const token = localStorage.getItem("token");
      // Publish route is /draft/:id/publish
      await axios.post(`http://localhost:5000/draft/${postId}/publish`, {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      // Switch to published tab to show the new post
      setActiveTab('published');
      alert("Story published! It is now visible in your stories.");
    } catch (err) {
      console.error("Publish failed", err);
    }
  };

  const handleDelete = async (postId) => {
    if (!window.confirm("Are you sure you want to delete this story?")) return;
    try {
      const token = localStorage.getItem("token");
      const url = activeTab === 'draft'
        ? `http://localhost:5000/draft/${postId}`
        : `http://localhost:5000/user/posts/${postId}`;

      await axios.delete(url, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setPosts(posts.filter(p => p._id !== postId));
    } catch (err) {
      console.error("Delete failed", err);
    }
  };

  const logout = () => {
    localStorage.removeItem("user");
    navigate("/");
  };

  const toggleDropdown = (e) => {
    e.stopPropagation();
    setOpen(!open);
  };

  return (
    <>
      {/* Navbar */}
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
            <input
              type="text"
              placeholder="Search blogs..."
              className={navStyles.searchInput}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className={navStyles.right}>
            <button className={navStyles.button24} role="button">
              <Link className={navStyles.link} to="/editor">
                <span className={navStyles.buttonIcon}>✎</span>
                Create Post
              </Link>
            </button>

            {!user ? (
              <Link className={navStyles.loginLink} to="/login">Login</Link>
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
                    <Link className={navStyles.dropdownLink} to="/dashboard">Dashboard</Link>
                    <button onClick={logout}>Logout</button>
                  </div>
                )}
              </div>
            )}
          </div>
        </nav>
      </div>

      {/* Main Content */}
      <div style={{ display: 'flex' }}>
        <Sidebar />
        <div className={styles.pageContainer} style={{ flex: 1 }}>
          <div className={styles.header}>
            <h1 className={styles.title}>Stories</h1>
            <div>
              <button
                className={styles.importButton}
                onClick={() => setShowImportModal(true)}
              >
                Import a story
              </button>
              <Link to="/editor">
                <button className={styles.newStoryButton}>Write a story</button>
              </Link>
            </div>
          </div>

          <div className={styles.tabs}>
            <button
              className={`${styles.tab} ${activeTab === 'draft' ? styles.activeTab : ''}`}
              onClick={() => setActiveTab('draft')}
            >
              Drafts
            </button>
            <button
              className={`${styles.tab} ${activeTab === 'published' ? styles.activeTab : ''}`}
              onClick={() => setActiveTab('published')}
            >
              Published
            </button>
          </div>

          <div className={styles.storyList}>
            {loading ? (
              <div>Loading...</div>
            ) : posts.length === 0 ? (
              <div style={{ color: '#757575' }}>No {activeTab} stories found.</div>
            ) : (
              posts.map(post => (
                <div key={post._id} className={styles.storyItem}>
                  <h3
                    className={styles.storyTitle}
                    onClick={() => navigate(`/posts/${post._id}`)}
                  >
                    {post.title || "Untitled Story"}
                  </h3>
                  <div className={styles.storyMeta}>
                    <span className={styles.storyStatus}>
                      {activeTab === 'draft' ? 'Draft' : 'Published'}
                    </span>
                    <span>·</span>
                    <span>{new Date(post.createdAt || Date.now()).toLocaleDateString()}</span>
                  </div>
                  <div className={styles.storyActions}>
                    {activeTab === 'draft' && (
                      <button
                        className={styles.actionData}
                        style={{ background: 'none', border: 'none', color: '#1a8917', fontSize: '13px', padding: 0 }}
                        onClick={() => handlePublish(post._id)}
                      >
                        Publish
                      </button>
                    )}
                    <span
                      className={styles.actionData}
                      onClick={() => navigate(`/posts/${post._id}/edit`)} // Assuming this route exists
                    >
                      Edit
                    </span>
                    <button
                      className={styles.deleteBtn}
                      onClick={() => handleDelete(post._id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Import Modal */}
      {showImportModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <button
              className={styles.closeButton}
              onClick={() => setShowImportModal(false)}
            >
              ×
            </button>
            <h2 className={styles.modalTitle}>Import a story</h2>
            <p className={styles.modalSubtitle}>
              Enter a link to your blog post to import it.
            </p>
            <div className={styles.inputGroup}>
              <input
                type="text"
                placeholder="http://www.yoursite.org/your-post"
                className={styles.modalInput}
                value={importUrl}
                onChange={(e) => setImportUrl(e.target.value)}
              />
            </div>
            <div className={styles.modalActions}>
              <button
                className={styles.cancelBtn}
                onClick={() => setShowImportModal(false)}
              >
                Cancel
              </button>
              <button
                className={styles.importBtn}
                onClick={handleImport}
                disabled={!importUrl || importing}
              >
                {importing ? "Importing..." : "Import"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Stories;