import { Link, useNavigate } from "react-router-dom";
import { useState, useEffect, useRef } from "react";
import axios from "axios";
import navstyles from "../styles/Navbar.module.css";
import Sidebar from "../components/Sidebar";
import styles from "../styles/Library.module.css";

const API_URL = 'http://localhost:5000/library'; // Change to your backend URL

const Library = () => {
    const navigate = useNavigate();
    const [open, setOpen] = useState(false);
    const [search, setsearch] = useState("");
    const user = JSON.parse(localStorage.getItem("user"));
    const token = localStorage.getItem("token");
    const dropdownRef = useRef(null);

    const [activeTab, setActiveTab] = useState('your-lists');
    const [lists, setLists] = useState([]);
    const [readingHistory, setReadingHistory] = useState([]);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [editingList, setEditingList] = useState(null);
    const [newListName, setNewListName] = useState('');
    const [newListDescription, setNewListDescription] = useState('');
    const [isPrivate, setIsPrivate] = useState(false);
    const [loading, setLoading] = useState(false);

    // Fetch lists on component mount
    // Fetch lists on component mount
    useEffect(() => {
        if (user && token) {
            fetchLists();
            fetchReadingHistory();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [token]);

    // Fetch all lists
    const fetchLists = async () => {
        try {
            setLoading(true);
            const res = await axios.get(`${API_URL}/lists`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setLists(res.data);
        } catch (error) {
            console.error('Error fetching lists:', error);
            // alert('Failed to load lists');
        } finally {
            setLoading(false);
        }
    };

    // Fetch reading history
    const fetchReadingHistory = async () => {
        try {
            setLoading(true);
            const res = await axios.get(`${API_URL}/reading-history`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setReadingHistory(res.data);
        } catch (error) {
            console.error('Error fetching reading history:', error);
            // alert('Failed to load reading history');
        } finally {
            setLoading(false);
        }
    };

    // Create new list
    const handleCreateList = async () => {
        if (!newListName.trim()) {
            alert('List name is required');
            return;
        }

        try {
            setLoading(true);
            const res = await axios.post(`${API_URL}/lists`, {
                name: newListName,
                description: newListDescription,
                isPrivate: isPrivate
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });

            setLists([res.data, ...lists]);
            setShowCreateModal(false);
            setNewListName('');
            setNewListDescription('');
            setIsPrivate(false);

        } catch (error) {
            console.error('Error creating list:', error);
            alert('Failed to create list');
        } finally {
            setLoading(false);
        }
    };

    // Update list
    const handleUpdateList = async () => {
        if (!editingList || !newListName.trim()) {
            alert('List name is required');
            return;
        }

        try {
            setLoading(true);
            const res = await axios.put(`${API_URL}/lists/${editingList._id}`, {
                name: newListName,
                description: newListDescription,
                isPrivate: isPrivate
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });

            setLists(lists.map(list =>
                list._id === editingList._id ? res.data : list
            ));

            setShowEditModal(false);
            setEditingList(null);
            setNewListName('');
            setNewListDescription('');
            setIsPrivate(false);
            alert('List updated successfully!');
        } catch (error) {
            console.error('Error updating list:', error);
            alert('Failed to update list');
        } finally {
            setLoading(false);
        }
    };

    // Delete list
    const handleDeleteList = async (listId) => {
        if (!window.confirm('Are you sure you want to delete this list?')) {
            return;
        }

        try {
            setLoading(true);
            await axios.delete(`${API_URL}/lists/${listId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            setLists(lists.filter(list => list._id !== listId));

        } catch (error) {
            console.error('Error deleting list:', error);
            alert('Failed to delete list');
        } finally {
            setLoading(false);
        }
    };

    // Clear all reading history
    const handleClearHistory = async () => {
        if (!window.confirm('Are you sure you want to clear your entire reading history?')) {
            return;
        }

        try {
            setLoading(true);
            await axios.delete(`${API_URL}/reading-history`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            setReadingHistory([]);

        } catch (error) {
            console.error('Error clearing history:', error);
            alert('Failed to clear reading history');
        } finally {
            setLoading(false);
        }
    };

    // Delete single history entry
    const handleDeleteHistoryEntry = async (entryId) => {
        try {
            setLoading(true);
            await axios.delete(`${API_URL}/reading-history/${entryId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            setReadingHistory(readingHistory.filter(item => item._id !== entryId));

        } catch (error) {
            console.error('Error deleting history entry:', error);
            alert('Failed to delete history entry');
        } finally {
            setLoading(false);
        }
    };

    // Open edit modal with list data
    const openEditModal = (list) => {
        setEditingList(list);
        setNewListName(list.name);
        setNewListDescription(list.description);
        setIsPrivate(list.isPrivate);
        setShowEditModal(true);
    };

    // Navigate to list detail page
    const openListDetail = (listId) => {
        navigate(`/library/list/${listId}`);
    };

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setOpen(false);
            }
        };

        if (open) {
            document.addEventListener("mousedown", handleClickOutside);
        }

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [open]);

    const logout = () => {
        localStorage.removeItem("user");
        localStorage.removeItem("token");
        navigate("/");
    };

    const toggleDropdown = (e) => {
        e.stopPropagation();
        setOpen(!open);
    };

    // Redirect if not logged in
    useEffect(() => {
        if (!user) {
            navigate('/login');
        }
    }, [user, navigate]);

    if (!user) {
        return null;
    }

    return (
        <>
            <div className={navstyles.navWrapper}>
                <div className={navstyles.gradientBg}></div>
                <nav className={navstyles.nav}>
                    <div className={navstyles.logoContainer}>
                        <Link to="/" className={navstyles.logo}>
                            <span className={navstyles.logoIcon}>✦</span>
                            <span className={navstyles.logoText}>Blogging Application</span>
                        </Link>
                    </div>

                    <div className={navstyles.searchBox}>
                        <input
                            type="text"
                            placeholder="Search blogs, topics, authors..."
                            className={navstyles.searchInput}
                            value={search}
                            onChange={(e) => setsearch(e.target.value)}
                        />
                    </div>

                    <div className={navstyles.right}>
                        <button className={navstyles.button24} role="button">
                            <Link className={navstyles.link} to="/editor">
                                <span className={navstyles.buttonIcon}>✎</span>
                                Create Post
                            </Link>
                        </button>

                        <div className={navstyles.profileWrapper} ref={dropdownRef}>
                            <img
                                src={user.picture || "/account.png"}
                                alt="profile"
                                className={navstyles.avatar}
                                onClick={toggleDropdown}
                            />

                            {open && (
                                <div className={navstyles.dropdown}>
                                    <p className={navstyles.name}>{user.name}</p>
                                    <Link className={navstyles.dropdownLink} to="/dashboard" onClick={() => setOpen(false)}>
                                        Dashboard
                                    </Link>
                                    <Link className={navstyles.dropdownLink} to="/editor" onClick={() => setOpen(false)}>
                                        Create Post
                                    </Link>
                                    <button onClick={logout}>Logout</button>
                                </div>
                            )}
                        </div>
                    </div>
                </nav>
            </div>

            <div className={styles.pageContainer}>
                <Sidebar />
                <div className={styles.container}>
                    <div className={styles.wrapper}>
                        {/* Header */}
                        <div className={styles.header}>
                            <h1 className={styles.title}>Your library</h1>
                            {activeTab === 'your-lists' && (
                                <button
                                    onClick={() => setShowCreateModal(true)}
                                    className={styles.newListButton}
                                    disabled={loading}
                                >
                                    New list
                                </button>
                            )}
                        </div>

                        {/* Tabs */}
                        <div className={styles.tabs}>
                            <button
                                onClick={() => setActiveTab('your-lists')}
                                className={`${styles.tab} ${activeTab === 'your-lists' ? styles.tabActive : ''}`}
                            >
                                Your lists
                            </button>
                            <button
                                onClick={() => setActiveTab('reading-history')}
                                className={`${styles.tab} ${activeTab === 'reading-history' ? styles.tabActive : ''}`}
                            >
                                Reading history
                            </button>
                        </div>

                        {/* Your Lists Tab Content */}
                        {activeTab === 'your-lists' && (
                            <div>
                                {/* Info Banner */}
                                {lists.length === 0 && !loading && (
                                    <div className={styles.infoBanner}>
                                        <div className={styles.bannerIconWrapper}>
                                            <div className={styles.bannerIcon}>
                                                <svg className={styles.bannerIconSvg} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 0v4m0-4h4m-4 0H8" />
                                                </svg>
                                            </div>
                                            <div className={styles.bannerCircle1}></div>
                                            <div className={styles.bannerCircle2}></div>
                                        </div>
                                        <div className={styles.bannerContent}>
                                            <h2 className={styles.bannerTitle}>
                                                Create a list to easily organize and share stories
                                            </h2>
                                            <button
                                                onClick={() => setShowCreateModal(true)}
                                                className={styles.bannerButton}
                                            >
                                                Start a list
                                            </button>
                                        </div>
                                    </div>
                                )}

                                {/* Loading */}
                                {loading && <div className={styles.loading}>Loading...</div>}

                                {/* Lists Grid */}
                                <div className={styles.listsGrid}>
                                    {lists.map((list) => (
                                        <div key={list._id} className={styles.listCard}>
                                            <div className={styles.listCardContent}>
                                                <div
                                                    className={styles.listCardLeft}
                                                    onClick={() => openListDetail(list._id)}
                                                    style={{ cursor: 'pointer' }}
                                                >
                                                    <div className={styles.listAvatar}>
                                                        {user.picture ? (
                                                            <img src={user.picture} alt={user.name} />
                                                        ) : (
                                                            <div className={styles.avatarPlaceholder}>
                                                                {user.name?.charAt(0).toUpperCase()}
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div className={styles.listInfo}>
                                                        <div className={styles.listAuthor}>{user.name}</div>
                                                        <h3 className={styles.listName}>{list.name}</h3>
                                                        <div className={styles.listMeta}>
                                                            <span>{list.stories?.length || 0} stories</span>
                                                            {list.isPrivate && (
                                                                <svg className={styles.lockIcon} fill="currentColor" viewBox="0 0 20 20">
                                                                    <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                                                                </svg>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className={styles.listActions}>
                                                    <button
                                                        className={styles.listActionButton}
                                                        onClick={() => openEditModal(list)}
                                                        title="Edit"
                                                    >
                                                        <svg className={styles.icon} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                        </svg>
                                                    </button>
                                                    <button
                                                        className={styles.listActionButton}
                                                        onClick={() => handleDeleteList(list._id)}
                                                        title="Delete"
                                                    >
                                                        <svg className={styles.icon} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                        </svg>
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Reading History Tab Content */}
                        {activeTab === 'reading-history' && (
                            <div>
                                {/* Clear History Banner */}
                                {readingHistory.length > 0 && (
                                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1rem' }}>
                                        <button
                                            className={styles.clearHistoryButton}
                                            onClick={handleClearHistory}
                                            disabled={loading}
                                        >
                                            <span>Clear history</span>
                                        </button>
                                    </div>
                                )}

                                {/* Loading */}
                                {loading && <div className={styles.loading}>Loading...</div>}

                                {/* Empty State */}
                                {readingHistory.length === 0 && !loading && (
                                    <div className={styles.placeholder}>
                                        No reading history yet. Start reading blogs to see them here!
                                    </div>
                                )}

                                {/* Reading History Items */}
                                <div className={styles.historyList}>
                                    {readingHistory.map((item) => (
                                        <div key={item._id} className={styles.historyItem}>
                                            <div className={styles.historyItemContent}>
                                                <div className={styles.historyItemLeft}>
                                                    <div className={styles.historyItemHeader}>
                                                        <div className={styles.historyItemIcon}>
                                                            {item.author?.charAt(0).toUpperCase() || 'A'}
                                                        </div>
                                                        <span className={styles.historyItemMeta}>
                                                            by {item.author || 'Unknown Author'}
                                                        </span>
                                                    </div>

                                                    <h2
                                                        className={styles.historyItemTitle}
                                                        onClick={() => navigate(`/posts/${item.blogId}`)}
                                                    >
                                                        {item.title}
                                                    </h2>

                                                    {item.subtitle && (
                                                        <p className={styles.historyItemSubtitle}>{item.subtitle}</p>
                                                    )}

                                                    <div className={styles.historyItemActions}>
                                                        <span className={styles.historyItemStat}>
                                                            <svg className={`${styles.historyItemStatIcon} ${styles.starIcon}`} fill="currentColor" viewBox="0 0 20 20">
                                                                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                                            </svg>
                                                            {new Date(item.readAt).toLocaleDateString()}
                                                        </span>
                                                        <button
                                                            className={styles.historyItemActionButton}
                                                            onClick={() => handleDeleteHistoryEntry(item._id)}
                                                            title="Delete from history"
                                                        >
                                                            <svg className={styles.iconSmall} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                            </svg>
                                                        </button>
                                                    </div>
                                                </div>

                                                {item.image && (
                                                    <img
                                                        src={item.image}
                                                        alt={item.title}
                                                        className={styles.historyItemImage}
                                                    />
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Create List Modal */}
                    {showCreateModal && (
                        <div className={styles.modalOverlay}>
                            <div className={styles.modal}>
                                <button
                                    onClick={() => setShowCreateModal(false)}
                                    className={styles.modalCloseButton}
                                >
                                    <svg className={styles.icon} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>

                                <h2 className={styles.modalTitle}>Create new list</h2>

                                <div className={styles.modalForm}>
                                    <div className={styles.inputGroup}>
                                        <input
                                            type="text"
                                            placeholder="Give it a name"
                                            value={newListName}
                                            onChange={(e) => setNewListName(e.target.value)}
                                            maxLength={60}
                                            className={styles.input}
                                        />
                                        <div className={styles.charCount}>
                                            {newListName.length}/60
                                        </div>
                                    </div>

                                    <div className={styles.inputGroup}>
                                        <textarea
                                            placeholder="Description"
                                            value={newListDescription}
                                            onChange={(e) => setNewListDescription(e.target.value)}
                                            maxLength={280}
                                            rows={3}
                                            className={styles.textarea}
                                        />
                                        <div className={styles.charCount}>
                                            {newListDescription.length}/280
                                        </div>
                                    </div>

                                    <label className={styles.checkboxLabel}>
                                        <input
                                            type="checkbox"
                                            checked={isPrivate}
                                            onChange={(e) => setIsPrivate(e.target.checked)}
                                            className={styles.checkbox}
                                        />
                                        <span className={styles.checkboxText}>Make it private</span>
                                    </label>
                                </div>

                                <div className={styles.modalActions}>
                                    <button
                                        onClick={() => setShowCreateModal(false)}
                                        className={styles.cancelButton}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={handleCreateList}
                                        disabled={!newListName.trim() || loading}
                                        className={styles.createButton}
                                    >
                                        {loading ? 'Creating...' : 'Create'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Edit List Modal */}
                    {showEditModal && (
                        <div className={styles.modalOverlay}>
                            <div className={styles.modal}>
                                <button
                                    onClick={() => {
                                        setShowEditModal(false);
                                        setEditingList(null);
                                        setNewListName('');
                                        setNewListDescription('');
                                        setIsPrivate(false);
                                    }}
                                    className={styles.modalCloseButton}
                                >
                                    <svg className={styles.icon} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>

                                <h2 className={styles.modalTitle}>Edit list</h2>

                                <div className={styles.modalForm}>
                                    <div className={styles.inputGroup}>
                                        <input
                                            type="text"
                                            placeholder="Give it a name"
                                            value={newListName}
                                            onChange={(e) => setNewListName(e.target.value)}
                                            maxLength={60}
                                            className={styles.input}
                                        />
                                        <div className={styles.charCount}>
                                            {newListName.length}/60
                                        </div>
                                    </div>

                                    <div className={styles.inputGroup}>
                                        <textarea
                                            placeholder="Description"
                                            value={newListDescription}
                                            onChange={(e) => setNewListDescription(e.target.value)}
                                            maxLength={280}
                                            rows={3}
                                            className={styles.textarea}
                                        />
                                        <div className={styles.charCount}>
                                            {newListDescription.length}/280
                                        </div>
                                    </div>

                                    <label className={styles.checkboxLabel}>
                                        <input
                                            type="checkbox"
                                            checked={isPrivate}
                                            onChange={(e) => setIsPrivate(e.target.checked)}
                                            className={styles.checkbox}
                                        />
                                        <span className={styles.checkboxText}>Make it private</span>
                                    </label>
                                </div>

                                <div className={styles.modalActions}>
                                    <button
                                        onClick={() => {
                                            setShowEditModal(false);
                                            setEditingList(null);
                                            setNewListName('');
                                            setNewListDescription('');
                                            setIsPrivate(false);
                                        }}
                                        className={styles.cancelButton}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={handleUpdateList}
                                        disabled={!newListName.trim() || loading}
                                        className={styles.createButton}
                                    >
                                        {loading ? 'Updating...' : 'Update'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
};

export default Library;