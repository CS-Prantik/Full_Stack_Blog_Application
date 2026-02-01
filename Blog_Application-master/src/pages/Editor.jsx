import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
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
  Send
} from "lucide-react";

const CreatePost = () => {
  const [title, setTitle] = useState("");
  const [tags, setTags] = useState("");
  const [content, setContent] = useState("");
  const [isPreview, setIsPreview] = useState(false);
  const [error, setError] = useState("");

  const editorRef = useRef(null);
  const imageInputRef = useRef(null);
  const navigate = useNavigate();

  const token = localStorage.getItem("token");

  // ✅ Restore content when switching back to editor mode
  useEffect(() => {
    if (!isPreview && editorRef.current && content) {
      editorRef.current.innerHTML = content;
    }
  }, [isPreview]);

  // ✅ Modern text formatting without execCommand
  const formatText = (command) => {
    editorRef.current?.focus();

    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;

    const range = selection.getRangeAt(0);
    
    // If nothing is selected, return
    if (range.collapsed) return;

    let wrapper;

    switch (command) {
      case "bold":
        wrapper = document.createElement("strong");
        break;

      case "italic":
        wrapper = document.createElement("em");
        break;

      case "code":
        wrapper = document.createElement("code");
        wrapper.style.backgroundColor = "#f5f5f5";
        wrapper.style.padding = "2px 6px";
        wrapper.style.borderRadius = "4px";
        wrapper.style.fontFamily = "monospace";
        break;

      default:
        return;
    }

    try {
      // Extract selected content
      const selectedContent = range.extractContents();
      wrapper.appendChild(selectedContent);

      // Insert wrapped content
      range.insertNode(wrapper);

      // Clear selection and move cursor after formatted text
      range.setStartAfter(wrapper);
      range.setEndAfter(wrapper);
      
      selection.removeAllRanges();
      selection.addRange(range);

      // ✅ Update state
      setContent(editorRef.current.innerHTML);
    } catch (err) {
      console.error("Formatting error:", err);
    }
  };

  const addHeading = () => {
    editorRef.current?.focus();

    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;

    const range = selection.getRangeAt(0);
    
    const h2 = document.createElement("h2");
    h2.style.fontSize = "1.5em";
    h2.style.fontWeight = "bold";
    h2.style.marginTop = "16px";
    h2.style.marginBottom = "8px";

    if (range.collapsed) {
      // No selection - insert empty heading
      h2.innerHTML = "Heading";
      range.insertNode(h2);
      
      // Select the text inside heading
      const newRange = document.createRange();
      newRange.selectNodeContents(h2);
      selection.removeAllRanges();
      selection.addRange(newRange);
    } else {
      // Wrap selection in heading
      const selectedContent = range.extractContents();
      h2.appendChild(selectedContent);
      range.insertNode(h2);
      
      range.setStartAfter(h2);
      range.setEndAfter(h2);
      selection.removeAllRanges();
      selection.addRange(range);
    }

    setContent(editorRef.current.innerHTML);
  };

  const addBlockquote = () => {
    editorRef.current?.focus();

    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;

    const range = selection.getRangeAt(0);
    
    const blockquote = document.createElement("blockquote");
    blockquote.style.borderLeft = "4px solid #ddd";
    blockquote.style.paddingLeft = "16px";
    blockquote.style.marginLeft = "0";
    blockquote.style.marginTop = "12px";
    blockquote.style.marginBottom = "12px";
    blockquote.style.fontStyle = "italic";
    blockquote.style.color = "#666";

    if (range.collapsed) {
      blockquote.innerHTML = "Quote text here...";
      range.insertNode(blockquote);
      
      const newRange = document.createRange();
      newRange.selectNodeContents(blockquote);
      selection.removeAllRanges();
      selection.addRange(newRange);
    } else {
      const selectedContent = range.extractContents();
      blockquote.appendChild(selectedContent);
      range.insertNode(blockquote);
      
      range.setStartAfter(blockquote);
      range.setEndAfter(blockquote);
      selection.removeAllRanges();
      selection.addRange(range);
    }

    setContent(editorRef.current.innerHTML);
  };

  const addList = (ordered = false) => {
    editorRef.current?.focus();

    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;

    const range = selection.getRangeAt(0);
    
    const list = document.createElement(ordered ? "ol" : "ul");
    list.style.marginTop = "8px";
    list.style.marginBottom = "8px";
    list.style.paddingLeft = "24px";

    const li = document.createElement("li");
    
    if (range.collapsed) {
      li.innerHTML = "List item";
      list.appendChild(li);
      range.insertNode(list);
      
      const newRange = document.createRange();
      newRange.selectNodeContents(li);
      selection.removeAllRanges();
      selection.addRange(newRange);
    } else {
      const selectedContent = range.extractContents();
      li.appendChild(selectedContent);
      list.appendChild(li);
      range.insertNode(list);
      
      range.setStartAfter(list);
      range.setEndAfter(list);
      selection.removeAllRanges();
      selection.addRange(range);
    }

    setContent(editorRef.current.innerHTML);
  };

  const addLink = () => {
    const url = prompt("Enter URL");
    if (!url) return;

    editorRef.current?.focus();

    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;

    const range = selection.getRangeAt(0);
    
    const link = document.createElement("a");
    link.href = url;
    link.style.color = "#667eea";
    link.style.textDecoration = "underline";
    link.target = "_blank";
    link.rel = "noopener noreferrer";

    if (range.collapsed) {
      link.innerHTML = url;
      range.insertNode(link);
    } else {
      const selectedContent = range.extractContents();
      link.appendChild(selectedContent);
      range.insertNode(link);
    }

    range.setStartAfter(link);
    range.setEndAfter(link);
    selection.removeAllRanges();
    selection.addRange(range);

    setContent(editorRef.current.innerHTML);
  };

  const handlePaste = (e) => {
    e.preventDefault();

    const text = e.clipboardData.getData("text/plain");
    const selection = window.getSelection();

    if (!selection || !selection.rangeCount) return;

    const range = selection.getRangeAt(0);
    range.deleteContents();

    const textNode = document.createTextNode(text);
    range.insertNode(textNode);

    // Move cursor to end of pasted text
    range.setStartAfter(textNode);
    range.collapse(true);
    selection.removeAllRanges();
    selection.addRange(range);

    setContent(editorRef.current.innerHTML);
  };

  const addCodeBlock = () => {
    editorRef.current?.focus();

    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;

    const range = selection.getRangeAt(0);

    const pre = document.createElement("pre");
    pre.style.background = "#f5f5f5";
    pre.style.padding = "12px";
    pre.style.borderRadius = "8px";
    pre.style.overflowX = "auto";
    pre.style.marginTop = "12px";
    pre.style.marginBottom = "12px";

    const code = document.createElement("code");
    code.style.fontFamily = "monospace";
    code.innerHTML = "// Write your code here";

    pre.appendChild(code);
    range.insertNode(pre);

    // Add a new line after code block
    const br = document.createElement("br");
    range.setStartAfter(pre);
    range.insertNode(br);

    // Move cursor after the line break
    range.setStartAfter(br);
    range.collapse(true);
    selection.removeAllRanges();
    selection.addRange(range);

    setContent(editorRef.current.innerHTML);
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      editorRef.current?.focus();

      const selection = window.getSelection();
      if (!selection || selection.rangeCount === 0) return;

      const range = selection.getRangeAt(0);

      const img = document.createElement("img");
      img.src = reader.result;
      img.style.maxWidth = "100%";
      img.style.borderRadius = "8px";
      img.style.margin = "12px 0";
      img.style.display = "block";

      range.insertNode(img);

      // Add line break after image
      const br = document.createElement("br");
      range.setStartAfter(img);
      range.insertNode(br);

      range.setStartAfter(br);
      range.collapse(true);
      selection.removeAllRanges();
      selection.addRange(range);

      setContent(editorRef.current.innerHTML);
    };
    reader.readAsDataURL(file);
  };

  // ✅ VALIDATION before publishing
  const publishPost = async () => {
    // Clear previous errors
    setError("");

    // Validate all fields
    if (!title.trim()) {
      setError("Title is required");
      return;
    }

    if (!tags.trim()) {
      setError("At least one tag is required");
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
          tags: tags.split(",").map((t) => t.trim()).filter(t => t), // Remove empty tags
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
      {/* <Navbar /> */}

      <div className={styles.mainContent}>
        <div className={styles.editorContainer}>

          {/* Header */}
          <div className={styles.header}>
            <h2 className={styles.pageTitle} style={{
              background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent"
             }}>Create New Story</h2>

            {/* ✅ PREVIEW TOGGLE */}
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

          {/* ✅ ERROR MESSAGE */}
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

          {/* Toolbar (hide in preview mode) */}
          {!isPreview && (
            <div className={styles.toolbar}>
              <button className={styles.toolBtn} onClick={() => formatText("bold")}>
                <Bold size={18} />
              </button>

              <button className={styles.toolBtn} onClick={() => formatText("italic")}>
                <Italic size={18} />
              </button>

              <button className={styles.toolBtn} onClick={addLink}>
                <LinkIcon size={18} />
              </button>

              <button
                className={styles.toolBtn}
                onClick={() => addList(false)}
              >
                <List size={18} />
              </button>

              <button
                className={styles.toolBtn}
                onClick={() => addList(true)}
              >
                <ListOrdered size={18} />
              </button>

              <button
                className={styles.toolBtn}
                onClick={addHeading}
              >
                <Heading size={18} />
              </button>

              <button
                className={styles.toolBtn}
                onClick={addBlockquote}
              >
                <Quote size={18} />
              </button>

              <button
                className={styles.toolBtn}
                onClick={addCodeBlock}
                title="Insert code block"
              >
                <Code size={18} />
              </button>

              <button
                className={styles.toolBtn}
                onClick={() => imageInputRef.current.click()}
              >
                <ImageIcon size={18} />
              </button>
            </div>
          )}

          {/* Hidden image input */}
          <input
            type="file"
            accept="image/*"
            hidden
            ref={imageInputRef}
            onChange={handleImageUpload}
          />

          {/* ✅ EDITOR / PREVIEW SWITCH */}
          {!isPreview ? (
            <div
              ref={editorRef}
              className={styles.editorArea}
              contentEditable
              suppressContentEditableWarning
              placeholder="Tell your story..."
              onInput={(e) => setContent(e.currentTarget.innerHTML)}
              onPaste={handlePaste}
            ></div>
          ) : (
            <div
              className={styles.editorArea}
              dangerouslySetInnerHTML={{
                __html: content || "<p style='opacity:0.6'>Nothing to preview</p>",
              }}
            ></div>
          )}

          {/* Footer */}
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