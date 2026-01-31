import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import axios from "axios";
import Sidebar from "../components/Sidebar";
import navstyles from "../styles/Navbar.module.css";
import styles from "../styles/Library.module.css";

const API_URL = 'http://localhost:5000/library';

const ListDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [list, setList] = useState(null);
    const [loading, setLoading] = useState(true);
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
            const res = await axios.get(`${API_URL}/lists/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setList(res.data);
        } catch (error) {
            console.error("Error fetching list:", error);
            // alert("Failed to load list details");
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className={styles.pageContainer}>
                <Sidebar />
                <div className={styles.container}>
                    <div className={styles.loading}>Loading...</div>
                </div>
            </div>
        );
    }

    if (!list) {
        return (
            <div className={styles.pageContainer}>
                <Sidebar />
                <div className={styles.container}>
                    <div className={styles.placeholder}>List not found</div>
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
                        {/* Right side items */}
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
                    <div className={styles.header}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                            <button onClick={() => navigate('/library')} className={styles.backButton} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.5rem' }}>
                                ←
                            </button>
                            <div className={styles.listAvatar} style={{ opacity: 1, width: '4rem', height: '4rem' }}>
                                {user?.name?.charAt(0).toUpperCase()}
                            </div>
                            <div>
                                <h1 className={styles.title} style={{ marginBottom: '0.5rem', fontSize: '2.5rem' }}>{list.name}</h1>
                                <div className={styles.listMeta}>
                                    <span>{user?.name}</span>
                                    <span>•</span>
                                    <span>{list.stories?.length || 0} stories</span>
                                    {list.isPrivate && (
                                        <svg className={styles.lockIcon} fill="currentColor" viewBox="0 0 20 20">
                                            <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                                        </svg>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {list.description && (
                        <p className={styles.description} style={{ marginBottom: '2rem', fontSize: '1.1rem', color: '#4a5568' }}>
                            {list.description}
                        </p>
                    )}

                    <div className={styles.historyList}>
                        {list.stories && list.stories.map((story) => (
                            <div key={story._id || story.blogId._id} className={styles.historyItem}>
                                <Link to={`/posts/${story.blogId?._id}`} style={{ textDecoration: 'none', color: 'inherit', display: 'flex', width: '100%' }}>
                                    <div className={styles.historyItemContent} style={{ width: '100%' }}>
                                        <div className={styles.historyItemLeft}>
                                            <h2 className={styles.historyItemTitle}>{story.blogId?.title || 'Untitled'}</h2>
                                            {/* Add more details if available in populated blogId */}
                                            <span className={styles.historyItemMeta}>Added on {new Date(story.addedAt).toLocaleDateString()}</span>
                                        </div>
                                    </div>
                                </Link>
                            </div>
                        ))}
                        {(!list.stories || list.stories.length === 0) && (
                            <div className={styles.placeholder}>No stories in this list yet.</div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ListDetails;
