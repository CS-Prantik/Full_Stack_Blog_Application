import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import axios from "axios";
import Sidebar from "../components/Sidebar";
import navstyles from "../styles/Navbar.module.css";
import styles from "../styles/ListDetails.module.css";
import Navbar from "../components/Navbar";

const API_URL = 'http://localhost:5000/library';

const ListDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [list, setList] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isEditing, setIsEditing] = useState(false);
    const [editName, setEditName] = useState("");
    const [editDescription, setEditDescription] = useState("");
    const [saving, setSaving] = useState(false);
    const user = JSON.parse(localStorage.getItem("user"));
    const token = localStorage.getItem("token");

    useEffect(() => {
        if (!token) {
            navigate('/login');
            return;
        }
        fetchListDetails();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id, token]);

    const fetchListDetails = async () => {
        try {
            setLoading(true);
            const res = await axios.get(`${API_URL}/lists/${id}`, 
                {
                headers: { Authorization: `Bearer ${token}` 
                }
            });
            setList(res.data);
        } catch (error) {
            console.error("Error fetching list:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleEditClick = () => {
        setEditName(list.name);
        setEditDescription(list.description || "");
        setIsEditing(true);
    };

    const handleCancelEdit = () => {
        setIsEditing(false);
        setEditName("");
        setEditDescription("");
    };

    const handleSave = async () => {
        try {
            setSaving(true);
            const res = await axios.put(
                `${API_URL}/lists/${id}`,
                { name: editName, description: editDescription },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setList(res.data);
            setIsEditing(false);
        } catch (error) {
            console.error("Error saving list:", error);
            alert("Failed to save changes. Please try again.");
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className={styles.pageContainer}>
                <Sidebar />
                <div className={styles.container}>
                    <div className={styles.loading}>Loading list details...</div>
                </div>
            </div>
        );
    }

    if (!list) {
        return (
            <div className={styles.pageContainer}>
                <Sidebar />
                <div className={styles.container}>
                    <div className={styles.emptyState} style={{ margin: '40px' }}>
                        <div className={styles.emptyText}>List not found</div>
                        <button onClick={() => navigate('/library')} className={styles.backButton} style={{ width: 'auto', padding: '0 20px' }}>
                            Go back to Library
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className={styles.pageContainer}>
            <Sidebar />
            <div className={styles.container}>
                <div className={navstyles.navWrapper}>
                    <div className={navstyles.gradientBg}></div>
                    <nav className={navstyles.nav}>
                        <div className={navstyles.logoContainer}>
                            <Link to="/" className={navstyles.logo}>
                                <span className={navstyles.logoIcon}>✦</span>
                                <span className={navstyles.logoText}>Blogging Application</span>
                            </Link>
                        </div>
                        <div className={navstyles.right}>
                            <div className={navstyles.profileWrapper}>
                                <img
                                    src={user?.picture || "/account.png"}
                                    alt="profile"
                                    className={navstyles.avatar}
                                />
                            </div>
                        </div>
                    </nav>
                </div>

                <div className={styles.wrapper}>
                    {/* Header Section */}
                    <div className={styles.headerWrapper}>
                        <div className={styles.topBar}>
                            <button onClick={() => navigate('/library')} className={styles.backButton}>
                                ←
                            </button>
                            <div className={styles.userInfo}>
                                <div className={styles.userAvatar}>
                                    {user?.name?.charAt(0).toUpperCase()}
                                </div>
                                <span className={styles.userName}>{user?.name}</span>
                            </div>
                        </div>

                        <div className={styles.listContent}>
                            {isEditing ? (
                                <>
                                    <input
                                        type="text"
                                        value={editName}
                                        onChange={(e) => setEditName(e.target.value)}
                                        className={styles.editInput}
                                        placeholder="List name"
                                    />
                                    <textarea
                                        value={editDescription}
                                        onChange={(e) => setEditDescription(e.target.value)}
                                        className={styles.editTextarea}
                                        placeholder="Description (optional)"
                                        rows={3}
                                    />
                                    <div className={styles.editActions}>
                                        <button
                                            onClick={handleSave}
                                            className={styles.saveButton}
                                            disabled={saving || !editName.trim()}
                                        >
                                            {saving ? "Saving..." : "Save"}
                                        </button>
                                        <button
                                            onClick={handleCancelEdit}
                                            className={styles.cancelButton}
                                            disabled={saving}
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <div className={styles.titleRow}>
                                        <h1 className={styles.title}>{list.name}</h1>
                                        <button onClick={handleEditClick} className={styles.editButton}>
                                            ✎ Edit
                                        </button>
                                    </div>
                                    {list.description && (
                                        <p className={styles.description}>
                                            {list.description}
                                        </p>
                                    )}
                                </>
                            )}

                            <div className={styles.metaBar}>
                                {/* <div className={styles.metaItem}></div> */}
                                {list.isPrivate && (
                                    <div className={styles.metaItem}>
                                        <span>🔒</span>
                                        <span>Private</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Stories List */}
                    <div className={styles.storiesList}>
                        {list.stories && list.stories.map((story) => (
                            <Link
                                to={`/posts/${story.blogId?._id}`}
                                key={story._id || story.blogId._id}
                                className={styles.storyCard}
                            >
                                <div className={styles.storyContent}>
                                    <h2>{story.blogId?.title || 'Untitled Story'}</h2>
                                    <span className={styles.storyDate}>
                                        Added on {new Date(story.addedAt).toLocaleDateString(undefined, {
                                            year: 'numeric',
                                            month: 'long',
                                            day: 'numeric'
                                        })}
                                    </span>
                                </div>
                                <div className={styles.storyArrow}>→</div>
                            </Link>
                        ))}


                    </div>
                </div>
            </div>
        </div>
    );
};

export default ListDetails;
