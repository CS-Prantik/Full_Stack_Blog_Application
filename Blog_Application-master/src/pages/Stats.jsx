import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import navStyles from "../styles/Navbar.module.css";
import styles from "../styles/Stats.module.css";
import axios from "axios";

const Stats = () => {
    const navigate = useNavigate();
    const [open, setOpen] = useState(false);
    const [search, setsearch] = useState("");
    const user = JSON.parse(localStorage.getItem("user"));
    const dropdownRef = useRef(null);
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
    const [dailyStats, setDailyStats] = useState([]);
    const [monthlyTotal, setMonthlyTotal] = useState(0);
    const token = localStorage.getItem("token");
    
    // Get available months for dropdown (last 12 months)
    const getAvailableMonths = () => {
        const months = [];
        const now = new Date();
        for (let i = 0; i < 12; i++) {
            const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
            months.push({
                month: date.getMonth(),
                year: date.getFullYear(),
                label: date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
            });
        }
        return months;
    };

    const availableMonths = getAvailableMonths();

    // Fetch posts with debounced search
    useEffect(() => {
        const delayTimer = setTimeout(() => {
            const fetchPosts = async () => {
                try {
                    setLoading(true);
                    const token = localStorage.getItem("token");
                    const config = {
                        headers: { Authorization: `Bearer ${token}` }
                    };
                    
                    // Add search params only if search is not empty
                    if (search.trim()) {
                        config.params = { search };
                    }
                    
                    const res = await axios.get("http://localhost:5000/user/posts/me", config);
                    setPosts(res.data);
                    console.log(res.data);
                } catch (error) {
                    console.error("Error fetching posts:", error);
                } finally {
                    setLoading(false);
                }
            };
            fetchPosts();
        }, 500); // 500ms debounce delay

        // Cleanup function to cancel the timeout if search changes before delay completes
        return () => clearTimeout(delayTimer);
    }, [search]); // Only depend on search, not token

    // Calculate daily stats when posts or selected month changes
    useEffect(() => {
        if (posts.length === 0) {
            setDailyStats([]);
            setMonthlyTotal(0);
            return;
        }

        const daysInMonth = new Date(selectedYear, selectedMonth + 1, 0).getDate();
        const stats = Array(daysInMonth).fill(0);

        posts.forEach(post => {
            const postDate = new Date(post.createdAt);
            if (postDate.getMonth() === selectedMonth && postDate.getFullYear() === selectedYear) {
                const day = postDate.getDate() - 1;
                stats[day]++;
            }
        });

        setDailyStats(stats);
        setMonthlyTotal(stats.reduce((a, b) => a + b, 0));
    }, [posts, selectedMonth, selectedYear]);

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
        navigate("/");
    };

    const toggleDropdown = (e) => {
        e.stopPropagation();
        setOpen(!open);
    };

    const handleMonthChange = (e) => {
        const [month, year] = e.target.value.split('-');
        setSelectedMonth(parseInt(month));
        setSelectedYear(parseInt(year));
    };

    const maxValue = Math.max(...dailyStats, 1);
    const monthName = new Date(selectedYear, selectedMonth).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

    return (
        <>
            <div className={navStyles.navWrapper}>
                {/* <div className={navStyles.gradientBg}></div> */}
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
                            onChange={(e) => setsearch(e.target.value)}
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
                                        {/* <Link className={navStyles.dropdownLink} to="/dashboard" onClick={() => setOpen(false)}>
                                            <span className={navStyles.dropdownIcon}></span>
                                            Dashboard
                                        </Link>
                                        <Link className={navStyles.dropdownLink} to="/editor" onClick={() => setOpen(false)}>
                                            <span className={navStyles.dropdownIcon}></span>
                                            Create Post
                                        </Link> */}
                                        <button onClick={logout}>
                                            <span style={{ marginRight: '8px' }}></span>
                                            Logout
                                        </button>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </nav>
            </div>

            <div className={styles.pageContainer}>
                <Sidebar />

                <main className={styles.mainContent}>
                    <div className={styles.statsContainer}>
                        {/* Header Section */}
                        <div className={styles.header}>
                            <div className={styles.headerContent}>
                                <h1 className={styles.title}>
                                    <span className={styles.titleIcon}>📊</span>
                                    Your Statistics
                                </h1>
                                <p className={styles.subtitle}>Track your blogging journey and posting activity</p>
                            </div>

                            {/* Month Selector */}
                            <div className={styles.monthSelector}>
                                <label className={styles.selectorLabel}>Select Period</label>
                                <select
                                    className={styles.monthDropdown}
                                    value={`${selectedMonth}-${selectedYear}`}
                                    onChange={handleMonthChange}
                                >
                                    {availableMonths.map((m, index) => (
                                        <option key={index} value={`${m.month}-${m.year}`}>
                                            {m.label}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {/* Summary Cards */}
                        <div className={styles.summaryGrid}>
                            <div className={styles.summaryCard}>
                                <div className={styles.cardGlow}></div>
                                <span className={styles.cardIcon}>📝</span>
                                <div className={styles.cardInfo}>
                                    <span className={styles.cardValue}>{monthlyTotal}</span>
                                    <span className={styles.cardLabel}>Posts This Month</span>
                                </div>
                            </div>
                            <div className={styles.summaryCard}>
                                <div className={styles.cardGlow}></div>
                                <span className={styles.cardIcon}>📈</span>
                                <div className={styles.cardInfo}>
                                    <span className={styles.cardValue}>{(monthlyTotal / (dailyStats.length || 1)).toFixed(1)}</span>
                                    <span className={styles.cardLabel}>Avg Posts/Day</span>
                                </div>
                            </div>
                            <div className={styles.summaryCard}>
                                <div className={styles.cardGlow}></div>
                                <span className={styles.cardIcon}>🔥</span>
                                <div className={styles.cardInfo}>
                                    <span className={styles.cardValue}>{Math.max(...dailyStats, 0)}</span>
                                    <span className={styles.cardLabel}>Best Day</span>
                                </div>
                            </div>
                            <div className={styles.summaryCard}>
                                <div className={styles.cardGlow}></div>
                                <span className={styles.cardIcon}>📚</span>
                                <div className={styles.cardInfo}>
                                    <span className={styles.cardValue}>{posts.length}</span>
                                    <span className={styles.cardLabel}>Total Posts</span>
                                </div>
                            </div>
                        </div>

                        {/* Graph Section */}
                        <div className={styles.graphContainer}>
                            <div className={styles.graphHeader}>
                                <h2 className={styles.graphTitle}>Daily Post Activity</h2>
                                <span className={styles.graphPeriod}>{monthName}</span>
                            </div>

                            {loading ? (
                                <div className={styles.loadingState}>
                                    <div className={styles.spinner}></div>
                                    <p>Loading your stats...</p>
                                </div>
                            ) : dailyStats.length === 0 ? (
                                <div className={styles.emptyState}>
                                    <span className={styles.emptyIcon}>📭</span>
                                    <p>No posts found for this period</p>
                                </div>
                            ) : (
                                <div className={styles.graphWrapper}>
                                    {/* Y-axis labels */}
                                    <div className={styles.yAxis}>
                                        {[...Array(5)].map((_, i) => (
                                            <span key={i} className={styles.yLabel}>
                                                {Math.round(maxValue - (maxValue / 4) * i)}
                                            </span>
                                        ))}
                                        <span className={styles.yLabel}>0</span>
                                    </div>

                                    {/* Chart bars */}
                                    <div className={styles.chart}>
                                        {dailyStats.map((value, index) => (
                                            <div key={index} className={styles.barWrapper}>
                                                <div
                                                    className={styles.bar}
                                                    style={{
                                                        height: `${(value / maxValue) * 100}%`,
                                                        animationDelay: `${index * 0.02}s`
                                                    }}
                                                >
                                                    {value > 0 && (
                                                        <span className={styles.barValue}>{value}</span>
                                                    )}
                                                </div>
                                                <span className={styles.xLabel}>{index + 1}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Grid lines */}
                            <div className={styles.gridLines}>
                                {[...Array(5)].map((_, i) => (
                                    <div key={i} className={styles.gridLine}></div>
                                ))}
                            </div>
                        </div>

                        {/* Activity Heatmap hint */}
                        <div className={styles.hintCard}>
                            <span className={styles.hintIcon}>💡</span>
                            <p className={styles.hintText}>
                                Keep posting consistently to build your audience! Your most active day had <strong>{Math.max(...dailyStats, 0)}</strong> posts.
                            </p>
                        </div>
                    </div>
                </main>
            </div>
        </>
    );
};

export default Stats;