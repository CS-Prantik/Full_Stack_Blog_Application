import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import ReactMarkdown from "react-markdown";
import rehypeRaw from "rehype-raw";
import Navbar from "../components/Navbar";
import styles from "../styles/Editor.module.css";

import {
  Bold,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  Heading,
  Quote,
  Code,
  Image as ImageIcon,
  Send,
  Eye,
  Edit2
} from "lucide-react";

const CreatePost = () => {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [title, setTitle] = useState("");
  const [tags, setTags] = useState("");
  const [content, setContent] = useState("");
  const [isPreview, setIsPreview] = useState(false);
  const [error, setError] = useState("");

  const editorRef = useRef(null);
  const imageInputRef = useRef(null);

  // States for toolbar button active appearance
  const [activeFormats, setActiveFormats] = useState({
    bold: false,
    italic: false,
    strike: false,
    insertUnorderedList: false,
    insertOrderedList: false,
    blockquote: false,
  });

  // Check cursor position to update active buttons
  const checkActiveFormats = () => {
    setActiveFormats({
      bold: document.queryCommandState("bold"),
      italic: document.queryCommandState("italic"),
      strike: document.queryCommandState("strikethrough"),
      insertUnorderedList: document.queryCommandState("insertUnorderedList"),
      insertOrderedList: document.queryCommandState("insertOrderedList"),
      blockquote: document.queryCommandValue("formatBlock") === "blockquote",
    });
  };

  useEffect(() => {
    document.addEventListener("selectionchange", checkActiveFormats);
    return () => {
      document.removeEventListener("selectionchange", checkActiveFormats);
    };
  }, []);

  // Handlers for formatting
  const handleFormat = (command, value = null) => {
    editorRef.current?.focus();
    document.execCommand(command, false, value);
    checkActiveFormats();

    // Update content immediately
    if (editorRef.current) {
      setContent(editorRef.current.innerHTML);
    }
  };

  const addHeading = () => {
    handleFormat("formatBlock", "H2");
  };

  const addBlockquote = () => {
    handleFormat("formatBlock", "blockquote");
  };

  const addLink = () => {
    const url = prompt("Enter URL:");
    if (url) {
      handleFormat("createLink", url);
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      // Insert image at cursor
      editorRef.current?.focus();
      document.execCommand("insertImage", false, reader.result);

      // Update content
      setContent(editorRef.current.innerHTML);
    };
    reader.readAsDataURL(file);
  };

  const publishPost = async () => {
    setError("");

    if (!title.trim()) {
      setError("Title is required");
      return;
    }

    if (!content.trim() || content === "<br>") {
      setError("Content cannot be empty");
      return;
    }

    try {
      const response = await axios.post(
        "http://localhost:5000/user/posts",
        {
          title: title.trim(),
          content: content.trim(),
          tags: tags.split(",").map((t) => t.trim()).filter(t => t),
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          }
        }
      );

      if (response.status === 200 || response.status === 201) {
        navigate("/blog.com");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to publish post");
      console.error(err.response?.data?.message);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.mainContent}>
        <div className={styles.editorContainer}>

          {/* Header */}
          <div className={styles.header}>
            <h2 className={styles.pageTitle} style={{
              background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent"
            }}>Create New Story</h2>

            <div className={styles.modeSwitch}>
              <div
                className={`${styles.modeBtn} ${!isPreview ? styles.activeMode : ""}`}
                onClick={() => setIsPreview(false)}
              >
                Editor
              </div>

              <div
                className={`${styles.modeBtn} ${isPreview ? styles.activeMode : ""}`}
                onClick={() => setIsPreview(true)}
              >
                Preview
              </div>
            </div>
          </div>

          {error && (
            <div style={{
              padding: "12px",
              backgroundColor: "#fee",
              color: "#c33",
              borderRadius: "8px",
              marginBottom: "16px",
              fontSize: "14px"
            }}>
              {error}
            </div>
          )}

          {/* Title Input */}
          <input
            type="text"
            placeholder="Title..."
            className={styles.titleInput}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />

          {/* Tags Input */}
          <input
            type="text"
            placeholder="Add tags (e.g. programming, life)"
            className={styles.tagsInput}
            value={tags}
            onChange={(e) => setTags(e.target.value)}
          />

          {/* Toolbar */}
          {!isPreview && (
            <div className={styles.toolbar}>
              <button
                className={`${styles.toolBtn} ${activeFormats.bold ? styles.activeToolBtn : ''}`}
                onMouseDown={(e) => { e.preventDefault(); handleFormat("bold"); }}
              >
                <Bold size={18} />
              </button>

              <button
                className={`${styles.toolBtn} ${activeFormats.italic ? styles.activeToolBtn : ''}`}
                onMouseDown={(e) => { e.preventDefault(); handleFormat("italic"); }}
              >
                <Italic size={18} />
              </button>

              <button className={styles.toolBtn} onMouseDown={(e) => { e.preventDefault(); addLink(); }}>
                <LinkIcon size={18} />
              </button>

              <button
                className={`${styles.toolBtn} ${activeFormats.insertUnorderedList ? styles.activeToolBtn : ''}`}
                onMouseDown={(e) => { e.preventDefault(); handleFormat("insertUnorderedList"); }}
              >
                <List size={18} />
              </button>

              <button
                className={`${styles.toolBtn} ${activeFormats.insertOrderedList ? styles.activeToolBtn : ''}`}
                onMouseDown={(e) => { e.preventDefault(); handleFormat("insertOrderedList"); }}
              >
                <ListOrdered size={18} />
              </button>

              <button
                className={`${styles.toolBtn}`}
                onMouseDown={(e) => { e.preventDefault(); addHeading(); }}
              >
                <Heading size={18} />
              </button>

              <button
                className={`${styles.toolBtn} ${activeFormats.blockquote ? styles.activeToolBtn : ''}`}
                onMouseDown={(e) => { e.preventDefault(); addBlockquote(); }}
              >
                <Quote size={18} />
              </button>

              <button
                className={styles.toolBtn}
                onMouseDown={(e) => { e.preventDefault(); handleFormat("formatBlock", "PRE"); }}
              >
                <Code size={18} />
              </button>
            </div>
          )}

          <input
            type="file"
            accept="image/*"
            hidden
            ref={imageInputRef}
            onChange={handleImageUpload}
          />

          {/* Editor Area */}
          {!isPreview ? (
            <div
              ref={editorRef}
              className={styles.editorArea}
              contentEditable
              suppressContentEditableWarning
              placeholder="Tell your story..."
              onInput={(e) => setContent(e.currentTarget.innerHTML)}
              style={{ minHeight: "400px", outline: "none" }}
            ></div>
          ) : (
            <div className={styles.editorArea} style={{ padding: "24px" }}></div>
          )}

          <div className={styles.footer}>
            <button className={styles.publishBtn} onClick={publishPost}>
              <Send size={18} />
              Publish Story
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};

export default CreatePost;