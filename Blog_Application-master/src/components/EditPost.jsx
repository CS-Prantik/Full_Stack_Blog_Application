// import { useEffect, useState } from "react";
// import { useParams, useNavigate } from "react-router-dom";
// import axios from "axios";
// import styles from "../styles/EditPost.module.css";

// const EditPost = () => {
//   const { id } = useParams();
//   const navigate = useNavigate();
//   const token = localStorage.getItem("token");

//   const [form, setForm] = useState({
//     title: "",
//     content: "",
//     tags: "",
//   });
//   const [loading, setLoading] = useState(false);

//   useEffect(() => {
//     const fetchPost = async () => {
//       try {
//         const res = await axios.get(
//           `http://localhost:5000/user/posts/${id}`
//         );

//         setForm({
//           title: res.data.title,
//           content: res.data.content,
//           tags: res.data.tags?.join(", ") || "",
//         });
//       } catch (err) {
//         console.error("Failed to fetch post", err);
//       }
//     };

//     fetchPost();
//   }, [id]);

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setLoading(true);

//     try {
//       await axios.put(
//         `http://localhost:5000/user/posts/${id}`,
//         {
//           ...form,
//           tags: form.tags.split(",").map(t => t.trim()),
//         },
//         {
//           headers: {
//             Authorization: `Bearer ${token}`,
//           },
//         }
//       );

//       // navigate(`/posts/${id}`);
//       navigate("/blog.com")
//     } catch (err) {
//       console.error("Failed to update post", err);
//       setLoading(false);
//     }
//   };

//   return (
//     <div className={styles.page}>
//       <div className={styles.editorContainer}>
//         <div className={styles.header}>
//           <h2 className={styles.pageTitle}>Edit Your Story</h2>
//         </div>

//         <form onSubmit={handleSubmit} className={styles.form}>
//           <div className={styles.inputGroup}>
//             <label className={styles.label}>Title</label>
//             <input
//               className={styles.input}
//               value={form.title}
//               onChange={(e) => setForm({ ...form, title: e.target.value })}
//               placeholder="Enter a captivating title..."
//               required
//             />
//           </div>

//           <div className={styles.inputGroup}>
//             <label className={styles.label}>Content</label>
//             <textarea
//               className={styles.textarea}
//               value={form.content}
//               onChange={(e) => setForm({ ...form, content: e.target.value })}
//               rows={12}
//               placeholder="Tell your story..."
//               required
//             />
//           </div>

//           <div className={styles.inputGroup}>
//             <label className={styles.label}>Tags</label>
//             <input
//               className={`${styles.input} ${styles.tagsInput}`}
//               value={form.tags}
//               onChange={(e) => setForm({ ...form, tags: e.target.value })}
//               placeholder="technology, life, programming (comma separated)"
//             />
//           </div>

//           <div className={styles.actionButtons}>
//             <button
//               type="button"
//               className={styles.cancelBtn}
//               onClick={() => navigate(-1)}
//             >
//               Cancel
//             </button>
//             <button
//               type="submit"
//               className={styles.updateBtn}
//               disabled={loading}
//             >
//               {loading ? "Updating..." : "Update Post"}
//             </button>
//           </div>
//         </form>
//       </div>
//     </div>
//   );
// };

// export default EditPost;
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
  Image as ImageIcon,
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

  const editorRef = useRef(null);
  const imageInputRef = useRef(null);

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const res = await axios.get(
          `http://localhost:5000/user/posts/${id}`
        );

        setTitle(res.data.title);
        setContent(res.data.content);
        setTags(res.data.tags?.join(", ") || "");
        
        // Set initial content in editor
        if (editorRef.current && res.data.content) {
          editorRef.current.innerHTML = res.data.content;
        }
      } catch (err) {
        console.error("Failed to fetch post", err);
        setError("Failed to load post");
      }
    };

    fetchPost();
  }, [id]);

  // ✅ Restore content when switching back to editor mode
  useEffect(() => {
    if (!isPreview && editorRef.current && content) {
      // Only update if the innerHTML is different to avoid cursor issues
      if (editorRef.current.innerHTML !== content) {
        editorRef.current.innerHTML = content;
      }
    }
  }, [isPreview]);

  // ✅ REAL text formatting
  const formatText = (command, value = null) => {
    editorRef.current?.focus();
    document.execCommand(command, false, value);
  };

  const addLink = () => {
    const url = prompt("Enter URL");
    if (url) formatText("createLink", url);
  };

  // ✅ Improved code block insertion
  const addCodeBlock = () => {
    formatText(
      "insertHTML",
      `
    <pre style="background:#f5f5f5; padding:12px; border-radius:8px; overflow-x:auto;">
      <code 
        data-placeholder="true"
        style="font-family:monospace; color:#999;"
      >// Write your code here</code>
    </pre>
    <p><br></p>
    `
    );
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      formatText(
        "insertHTML",
        `<img src="${reader.result}" style="max-width:100%; border-radius:8px; margin:12px 0;" />`
      );
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    // Validate all fields
    if (!title.trim()) {
      setError("Title is required");
      setLoading(false);
      return;
    }

    if (!tags.trim()) {
      setError("At least one tag is required");
      setLoading(false);
      return;
    }

    if (!content.trim() || content === "<br>") {
      setError("Content cannot be empty");
      setLoading(false);
      return;
    }

    try {
      await axios.put(
        `http://localhost:5000/user/posts/${id}`,
        {
          title: title.trim(),
          content: content.trim(),
          tags: tags.split(",").map(t => t.trim()).filter(t => t),
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      navigate("/blog.com");
    } catch (err) {
      console.error("Failed to update post", err);
      setError(err.response?.data?.message || "Failed to update post");
      setLoading(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.editorContainer}>
        {/* Header */}
        <div className={styles.header}>
          <h2 className={styles.pageTitle}>Edit Your Story</h2>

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
            <button 
              type="button"
              className={styles.toolBtn} 
              onClick={() => formatText("bold")}
            >
              <Bold size={18} />
            </button>

            <button 
              type="button"
              className={styles.toolBtn} 
              onClick={() => formatText("italic")}
            >
              <Italic size={18} />
            </button>

            <button 
              type="button"
              className={styles.toolBtn} 
              onClick={addLink}
            >
              <LinkIcon size={18} />
            </button>

            <button
              type="button"
              className={styles.toolBtn}
              onClick={() => formatText("insertUnorderedList")}
            >
              <List size={18} />
            </button>

            <button
              type="button"
              className={styles.toolBtn}
              onClick={() => formatText("insertOrderedList")}
            >
              <ListOrdered size={18} />
            </button>

            <button
              type="button"
              className={styles.toolBtn}
              onClick={() => formatText("formatBlock", "h2")}
            >
              <Heading size={18} />
            </button>

            <button
              type="button"
              className={styles.toolBtn}
              onClick={() => formatText("formatBlock", "blockquote")}
            >
              <Quote size={18} />
            </button>

            <button
              type="button"
              className={styles.toolBtn}
              onClick={addCodeBlock}
              title="Insert code block"
            >
              <Code size={18} />
            </button>

            {/* <button
              type="button"
              className={styles.toolBtn}
              onClick={() => imageInputRef.current.click()}
            >
              <ImageIcon size={18} />
            </button> */}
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
            onInput={(e) => setContent(e.currentTarget.innerHTML)}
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