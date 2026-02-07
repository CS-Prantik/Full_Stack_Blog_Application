import { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";

import styles from "../styles/EditPost.module.css";

import {
  Bold,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  Heading,
  Quote,
  Code,
  Send
} from "lucide-react";

const EditPost = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [title, setTitle] = useState("");
  const [tags, setTags] = useState("");
  const [content, setContent] = useState("");
  const [isPreview, setIsPreview] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isCodeBlockActive, setIsCodeBlockActive] = useState(false);
  const editorRef = useRef(null);
  const codeBlockRef = useRef(null);
  // States for toolbar button active appearance
  const [activeFormats, setActiveFormats] = useState({
    bold: false,
    italic: false,
    strike: false,
    insertUnorderedList: false,
    insertOrderedList: false,
    blockquote: false,
    heading: false,
  });

  const checkActiveFormats = () => {
    setActiveFormats({
      bold: document.queryCommandState("bold"),
      italic: document.queryCommandState("italic"),
      strike: document.queryCommandState("strikethrough"),
      insertUnorderedList: document.queryCommandState("insertUnorderedList"),
      insertOrderedList: document.queryCommandState("insertOrderedList"),
      blockquote: document.queryCommandValue("formatBlock") === "blockquote",
      heading: String(document.queryCommandValue("formatBlock")).toLowerCase() === "h2",
    });
  };

  useEffect(() => {
    document.addEventListener("selectionchange", checkActiveFormats);
    return () => {
      document.removeEventListener("selectionchange", checkActiveFormats);
    };
  }, []);

  /* ---------------- FETCH POST ---------------- */
  useEffect(() => {
    const fetchPost = async () => {
      try {
        const res = await axios.get(
          `http://localhost:5000/user/posts/${id}`
        );

        setTitle(res.data.title);
        setTags(res.data.tags?.join(", ") || "");
        setContent(res.data.content || "");

        // Initialize editor content
        if (editorRef.current) {
          editorRef.current.innerHTML = res.data.content || "";
        }
      } catch {
        setError("Failed to load post");
      }
    };

    fetchPost();
  }, [id]);

  // Restore content when switching between editor and preview
  useEffect(() => {
    if (!isPreview && editorRef.current && content) {
      editorRef.current.innerHTML = content;
    }
  }, [isPreview]);


  /* ---------------- FORMATTING FUNCTIONS ---------------- */
  const handleFormat = (command, value = null) => {
    editorRef.current?.focus();
    document.execCommand(command, false, value);
    checkActiveFormats();

    if (editorRef.current) {
      setContent(editorRef.current.innerHTML);
    }
  };

  // Special handler for lists to ensure they work after content is written
  const insertList = (listType) => {
    editorRef.current?.focus();

    const selection = window.getSelection();

    // If there's no selection or selection is collapsed with no anchor in editor
    if (!selection.rangeCount || !editorRef.current.contains(selection.anchorNode)) {
      // Create a new range at the end of the editor
      const range = document.createRange();
      range.selectNodeContents(editorRef.current);
      range.collapse(false); // collapse to end
      selection.removeAllRanges();
      selection.addRange(range);
    }

    document.execCommand(listType, false, null);
    checkActiveFormats();

    if (editorRef.current) {
      setContent(editorRef.current.innerHTML);
    }
  };

  const addHeading = () => {
    if (activeFormats.heading) {
      handleFormat("formatBlock", "p");
    } else {
      handleFormat("formatBlock", "H2");
    }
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

  const handleKeyDown = (e) => {
    if (isCodeBlockActive && e.key === 'Enter') {
      e.preventDefault();

      // Insert a line break instead of a new block
      const selection = window.getSelection();
      const range = selection.getRangeAt(0);

      const br = document.createElement('br');
      range.deleteContents();
      range.insertNode(br);

      // Move cursor after the BR
      range.setStartAfter(br);
      range.setEndAfter(br);
      selection.removeAllRanges();
      selection.addRange(range);

      // Update content
      if (editorRef.current) {
        setContent(editorRef.current.innerHTML);
      }
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError("");

    if (!title.trim() || !content.trim()) {
      setError("Title and content are required");
      setLoading(false);
      return;
    }

    try {
      await axios.put(
        `http://localhost:5000/user/posts/${id}`,
        {
          title: title.trim(),
          content: content.trim(),
          tags: tags.split(",").map(t => t.trim()).filter(Boolean),
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      navigate("/blog.com");
    } catch {
      setError("Failed to update post");
      setLoading(false);
    }
  };
  const toggleCodeBlock = () => {
    if (!isCodeBlockActive) {
      // Activate code block mode - insert single PRE element
      editorRef.current?.focus();
      const selection = window.getSelection();
      const range = selection.getRangeAt(0);

      // Create a single PRE element
      const pre = document.createElement('pre');
      pre.className = 'code-block';
      pre.style.background = '#f5f5f5';
      pre.style.padding = '16px';
      pre.style.borderRadius = '8px';
      pre.style.marginTop = '16px';
      pre.style.marginBottom = '16px';
      pre.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.1)';

      range.insertNode(pre);

      // Move cursor inside the PRE
      const newRange = document.createRange();
      newRange.setStart(pre, 0);
      newRange.collapse(true);
      selection.removeAllRanges();
      selection.addRange(newRange);

      codeBlockRef.current = pre;
      setIsCodeBlockActive(true);

      // Update content
      if (editorRef.current) {
        setContent(editorRef.current.innerHTML);
      }
    } else {
      // Deactivate code block mode - remove the code block
      if (codeBlockRef.current && codeBlockRef.current.parentNode) {
        // Move any content out of the PRE before removing
        const parent = codeBlockRef.current.parentNode;
        const textContent = codeBlockRef.current.textContent;

        if (textContent && textContent.trim()) {
          const textNode = document.createTextNode(textContent);
          parent.insertBefore(textNode, codeBlockRef.current);
        }

        codeBlockRef.current.remove();
      }
      codeBlockRef.current = null;
      setIsCodeBlockActive(false);

      // Update content
      if (editorRef.current) {
        setContent(editorRef.current.innerHTML);
      }
    }
  };
  return (
    <div className={styles.page}>
      <div className={styles.editorContainer}>
        <div className={styles.header}>
          <h2 className={styles.pageTitle}>Edit Your Story</h2>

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

        {error && <div className={styles.error}>{error}</div>}

        <input
          type="text"
          placeholder="Title..."
          className={styles.titleInput}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <input
          type="text"
          placeholder="Add tags (e.g. programming, life)"
          className={styles.tagsInput}
          value={tags}
          onChange={(e) => setTags(e.target.value)}
        />

        {!isPreview && (
          <div className={styles.toolbar}>
            <button
              className={`${styles.toolBtn} ${activeFormats.bold ? styles.activeToolBtn : ''}`}
              onMouseDown={(e) => { e.preventDefault(); handleFormat("bold"); }}
              title="Bold"
            >
              <Bold size={18} />
            </button>

            <button
              className={`${styles.toolBtn} ${activeFormats.italic ? styles.activeToolBtn : ''}`}
              onMouseDown={(e) => { e.preventDefault(); handleFormat("italic"); }}
              title="Italic"
            >
              <Italic size={18} />
            </button>

            <button className={styles.toolBtn} onMouseDown={(e) => { e.preventDefault(); addLink(); }} title="Add Link">
              <LinkIcon size={18} />
            </button>

            <button className={`${styles.toolBtn} ${activeFormats.insertUnorderedList ? styles.activeToolBtn : ''}`} onMouseDown={(e) => { e.preventDefault(); insertList("insertUnorderedList"); }} title="Bullet List">
              <List size={18} />
            </button>

            <button className={`${styles.toolBtn} ${activeFormats.insertOrderedList ? styles.activeToolBtn : ''}`} onMouseDown={(e) => { e.preventDefault(); insertList("insertOrderedList"); }} title="Numbered List">
              <ListOrdered size={18} />
            </button>

            <button className={`${styles.toolBtn} ${activeFormats.heading ? styles.activeToolBtn : ''}`} onMouseDown={(e) => { e.preventDefault(); addHeading(); }} title="Heading">
              <Heading size={18} />
            </button>

            <button className={`${styles.toolBtn} ${activeFormats.blockquote ? styles.activeToolBtn : ''}`} onMouseDown={(e) => { e.preventDefault(); addBlockquote(); }} title="Blockquote">
              <Quote size={18} />
            </button>

            <button className={styles.toolBtn}
              onMouseDown={(e) => { e.preventDefault(); toggleCodeBlock(); }}>
              <Code size={18} />
            </button>
          </div>
        )}

        {!isPreview ? (
          <div
            ref={editorRef}
            className={styles.editorArea}
            contentEditable
            suppressContentEditableWarning
            onInput={(e) => setContent(e.currentTarget.innerHTML)}
            onKeyDown={handleKeyDown}
            style={{
              minHeight: "400px",
              outline: "none",
              padding: "24px"
            }}
          />
        ) : (
          <div className={styles.editorArea} style={{ padding: '24px', minHeight: '400px' }}></div>
        )}

        <div className={styles.footer}>
          <button
            type="button"
            className={styles.cancelBtn}
            onClick={() => navigate(-1)}
          >
            Cancel
          </button>
          <button
            type="button"
            className={styles.updateBtn}
            disabled={loading}
            onClick={handleSubmit}
          >
            <Send size={18} />
            {loading ? "Updating..." : "Update Story"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditPost;
