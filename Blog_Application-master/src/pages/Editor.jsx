// import { useState, useRef, useEffect } from "react";
// import { useNavigate } from "react-router-dom";
// import axios from "axios";
// import Navbar from "../components/Navbar";
// import styles from "../styles/Editor.module.css";

// import {
//   Bold,
//   Italic,
//   Link as LinkIcon,
//   List,
//   ListOrdered,
//   Heading,
//   Quote,
//   Code,
//   Image as ImageIcon,
//   Send
// } from "lucide-react";

// const CreatePost = () => {
//   const [title, setTitle] = useState("");
//   const [tags, setTags] = useState("");
//   const [content, setContent] = useState("");
//   const [isPreview, setIsPreview] = useState(false);
//   const [error, setError] = useState("");

//   const editorRef = useRef(null);
//   const imageInputRef = useRef(null);
//   const navigate = useNavigate();

//   const token = localStorage.getItem("token");

//   // ✅ Restore content when switching back to editor mode
//   useEffect(() => {
//     if (!isPreview && editorRef.current && content) {
//       editorRef.current.innerHTML = content;
//     }
//   }, [isPreview]);

//   // ✅ REAL text formatting
//   const formatText = (command, value = null) => {
//     editorRef.current?.focus();
//     document.execCommand(command, false, value);
//   };

//   const addLink = () => {
//     const url = prompt("Enter URL");
//     if (url) formatText("createLink", url);
//   };

//   const handleImageUpload = (e) => {
//     const file = e.target.files[0];
//     if (!file) return;

//     const reader = new FileReader();
//     reader.onload = () => {
//       formatText(
//         // "insertHTML",
//         `<img src="${reader.result}" style="max-width:100%; border-radius:8px; margin:12px 0;" />`
//       );
//     };
//     reader.readAsDataURL(file);
//   };

//   // ✅ VALIDATION before publishing
//   const publishPost = async () => {
//     // Clear previous errors
//     setError("");

//     // Validate all fields
//     if (!title.trim()) {
//       setError("Title is required");
//       return;
//     }

//     if (!tags.trim()) {
//       setError("At least one tag is required");
//       return;
//     }

//     if (!content.trim() || content === "<br>") {
//       setError("Content cannot be empty");
//       return;
//     }

//     try {
//       const response = await axios.post(
//         "http://localhost:5000/user/posts",
//         {
//           title: title.trim(),
//           content: content.trim(),
//           tags: tags.split(",").map((t) => t.trim()).filter(t => t), // Remove empty tags
//         },
//         {
//           headers: {
//             Authorization: `Bearer ${token}`,
//             "Content-Type": "application/json"
//           }
//         }
//       );

//       if (response.status === 200 || response.status === 201) {
//         navigate("/blog.com");
//       }
//     } catch (err) {
//       setError(err.response?.data?.message || "Failed to publish post");
//       console.error(err.response?.data?.message);
//     }
//   };

//   return (
//     <div className={styles.page}>
//       {/* <Navbar /> */}

//       <div className={styles.mainContent}>
//         <div className={styles.editorContainer}>

//           {/* Header */}
//           <div className={styles.header}>
//             <h2 className={styles.pageTitle}>Create New Story</h2>

//             {/* ✅ PREVIEW TOGGLE */}
//             <div className={styles.modeSwitch}>
//               <div
//                 className={`${styles.modeBtn} ${!isPreview ? styles.activeMode : ""}`}
//                 onClick={() => setIsPreview(false)}
//               >
//                 Editor
//               </div>

//               <div
//                 className={`${styles.modeBtn} ${isPreview ? styles.activeMode : ""}`}
//                 onClick={() => setIsPreview(true)}
//               >
//                 Preview
//               </div>
//             </div>
//           </div>

//           {/* ✅ ERROR MESSAGE */}
//           {error && (
//             <div style={{
//               padding: "12px",
//               backgroundColor: "#fee",
//               color: "#c33",
//               borderRadius: "8px",
//               marginBottom: "16px",
//               fontSize: "14px"
//             }}>
//               {error}
//             </div>
//           )}

//           {/* Title Input */}
//           <input
//             type="text"
//             placeholder="Title..."
//             className={styles.titleInput}
//             value={title}
//             onChange={(e) => setTitle(e.target.value)}
//           />

//           {/* Tags Input */}
//           <input
//             type="text"
//             placeholder="Add tags (e.g. programming, life)"
//             className={styles.tagsInput}
//             value={tags}
//             onChange={(e) => setTags(e.target.value)}
//           />

//           {/* Toolbar (hide in preview mode) */}
//           {!isPreview && (
//             <div className={styles.toolbar}>
//               <button className={styles.toolBtn} onClick={() => formatText("bold")}>
//                 <Bold size={18} />
//               </button>

//               <button className={styles.toolBtn} onClick={() => formatText("italic")}>
//                 <Italic size={18} />
//               </button>

//               <button className={styles.toolBtn} onClick={addLink}>
//                 <LinkIcon size={18} />
//               </button>

//               <button
//                 className={styles.toolBtn}
//                 onClick={() => formatText("insertUnorderedList")}
//               >
//                 <List size={18} />
//               </button>

//               <button
//                 className={styles.toolBtn}
//                 onClick={() => formatText("insertOrderedList")}
//               >
//                 <ListOrdered size={18} />
//               </button>

//               <button
//                 className={styles.toolBtn}
//                 onClick={() => formatText("formatBlock", "h2")}
//               >
//                 <Heading size={18} />
//               </button>

//               <button
//                 className={styles.toolBtn}
//                 onClick={() => formatText("formatBlock", "blockquote")}
//               >
//                 <Quote size={18} />
//               </button>

//               <button
//                 className={styles.toolBtn}
//                 onClick={() => formatText("insertHTML", "<code>code</code>")}
//               >
//                 <Code size={18} />
//               </button>

//               <button
//                 className={styles.toolBtn}
//                 onClick={() => imageInputRef.current.click()}
//               >
//                 <ImageIcon size={18} />
//               </button>
//             </div>
//           )}

//           {/* Hidden image input */}
//           <input
//             type="file"
//             accept="image/*"
//             hidden
//             ref={imageInputRef}
//             onChange={handleImageUpload}
//           />

//           {/* ✅ EDITOR / PREVIEW SWITCH */}
//           {!isPreview ? (
//             <div
//               ref={editorRef}
//               className={styles.editorArea}
//               contentEditable
//               suppressContentEditableWarning
//               placeholder="Tell your story..."
//               onInput={(e) => setContent(e.currentTarget.innerHTML)}
//             ></div>
//           ) : (
//             <div
//               className={styles.editorArea}
//               dangerouslySetInnerHTML={{
//                 __html: content || "<p style='opacity:0.6'>Nothing to preview</p>",
//               }}
//             ></div>
//           )}

//           {/* Footer */}
//           <div className={styles.footer}>
//             <button className={styles.publishBtn} onClick={publishPost}>
//               <Send size={18} />
//               Publish Story
//             </button>
//           </div>

//         </div>
//       </div>
//     </div>
//   );
// };

// export default CreatePost;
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
                onClick={() => formatText("insertUnorderedList")}
              >
                <List size={18} />
              </button>

              <button
                className={styles.toolBtn}
                onClick={() => formatText("insertOrderedList")}
              >
                <ListOrdered size={18} />
              </button>

              <button
                className={styles.toolBtn}
                onClick={() => formatText("formatBlock", "h2")}
              >
                <Heading size={18} />
              </button>

              <button
                className={styles.toolBtn}
                onClick={() => formatText("formatBlock", "blockquote")}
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