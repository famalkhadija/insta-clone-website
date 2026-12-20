import "../App.css";
import "../styles/Home.css";
import { FaHeart, FaRegHeart, FaRegComment, FaRegPaperPlane } from "react-icons/fa";
import { FaPlus } from "react-icons/fa6";
import { CgProfile } from "react-icons/cg";
import { BsThreeDots } from "react-icons/bs";
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import PostImageSlider from "../components/PostImageSlider";
import Comments from "../components/Comments";
import useToast, { getError } from "../hooks/useToast";
import instaWordmark from "../assets/instagram-wordmark-2026-seeklogo.png";
import defaultAvatar from "../assets/avatar-default-svgrepo-com.svg";
const API = "http://localhost:7000";
import Stories from "../components/Stories";
export default function Home() {
  const navigate = useNavigate();
  const { loggedInUser } = useAuth();
  const [posts, setPosts] = useState([]);
  const [openComments, setOpenComments] = useState({});
  const [commentsByPost, setCommentsByPost] = useState({});
  const [openMenuId, setOpenMenuId] = useState(null);
  const [editingPostId, setEditingPostId] = useState(null);
  const [editForm, setEditForm] = useState({ description: "", hashtags: "" });
  const [toastElement, showToast] = useToast();
  const updatePostState = (postId, changes) => {
    setPosts((prev) => prev.map((post) => (post._id === postId ? { ...post, ...changes } : post)));
  };
  const handleOutsideClick = (e) => {
    if (!e.target.closest(".post-menu-wrapper")) {
      setOpenMenuId(null);
    }
  };
  const fetchPosts = async () => {
    try {
      const { data } = await axios.get(`${API}/posts/getPosts`, {
        params: { userId: loggedInUser.id },
      });
      setPosts(data.posts);
    } catch (err) {
      showToast(getError(err));
    }
  };
  useEffect(() => {
    fetchPosts();
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);
  const startEdit = (post) => {
    setEditingPostId(post._id);
    setEditForm({ description: post.description || "", hashtags: post.hashtags || "" });
    setOpenMenuId(null);
  };
  const cancelEdit = () => {
    setEditingPostId(null);
    setEditForm({ description: "", hashtags: "" });
  };
  const handleSaveEdit = async (postId) => {
    try {
      const { data } = await axios.put(`${API}/posts/updatePost/${postId}`, {
        userId: loggedInUser.id,
        description: editForm.description,
        hashtags: editForm.hashtags,
      });
      updatePostState(postId, { description: data.description, hashtags: data.hashtags });
      cancelEdit();
    } catch (err) {
      showToast(getError(err));
    }
  };
  const handleDeletePost = async (postId) => {
    try {
      await axios.delete(`${API}/posts/deletePost/${postId}`, {
        data: { userId: loggedInUser.id },
      });
      setPosts((prev) => prev.filter((post) => post._id !== postId));
      setOpenMenuId(null);
    } catch (err) {
      showToast(getError(err));
    }
  };
  const handleToggleLike = async (postId) => {
    try {
      const { data } = await axios.put(`${API}/posts/like/${postId}`, { userId: loggedInUser.id });
      updatePostState(postId, { isLiked: data.isLiked, likesCount: data.likesCount });
    } catch (err) {
      showToast(getError(err));
    }
  };
  const toggleComments = async (postId) => {
    const opening = !openComments[postId];
    setOpenComments((prev) => ({ ...prev, [postId]: opening }));
    if (!opening) return;
    try {
      const { data } = await axios.get(`${API}/posts/comments/${postId}`);
      setCommentsByPost((prev) => ({ ...prev, [postId]: data.comments }));
    } catch (err) {
      setOpenComments((prev) => ({ ...prev, [postId]: false }));
      showToast(getError(err));
    }
  };
  const handleAddComment = async (postId, text, parentCommentId) => {
    try {
      const { data } = await axios.post(`${API}/posts/comment/${postId}`, {
        userId: loggedInUser.id,
        text,
        parentCommentId,
      });
      setCommentsByPost((prev) => ({
        ...prev,
        [postId]: [...(prev[postId] || []), data.comment],
      }));
      updatePostState(postId, { commentsCount: data.commentsCount });
      return true;
    } catch (err) {
      showToast(getError(err));
      return false;
    }
  };
  return (
    <>
      {toastElement}
      <header className="flex justify-around items-center p-1 mb-1">
        <div className="logo">
          <img src={instaWordmark} alt="Instagram" className="insta-wordmark" />
        </div>
        <div className="flex items-center gap-1">
          <button onClick={() => navigate("/createPost")} className="Btn flex gap justify-center items-center">
            <FaPlus size={18} />
          </button>
          <Link to="/profile">
            <CgProfile size={26} />
          </Link>
        </div>
      </header>
      <div className="posts-feed">
        <Stories/>
        {posts.length !== 0 ? (
          posts.map((post) => {
            const isOwner = post.user?._id === loggedInUser.id;
            return (
              <div key={post._id} className="post-card">
                <div className="post-header">
                  <div className="post-header-user">
                    <img
                      src={post.user?.avatar ? `${API}${post.user.avatar}` : defaultAvatar}
                      alt={post.user?.name || "User"}
                      className="post-user-avatar"
                    />
                    <span className="post-username">{post.user?.name || "User"}</span>
                  </div>
                  {isOwner && (
                    <div className="post-menu-wrapper">
                      <button
                        type="button"
                        className="post-dots-btn"
                        onClick={() => setOpenMenuId((prev) => (prev === post._id ? null : post._id))}
                      >
                        <BsThreeDots size={18} />
                      </button>
                      {openMenuId === post._id && (
                        <div className="post-dropdown">
                          <button type="button" className="post-dropdown-item" onClick={() => startEdit(post)}>
                            Edit
                          </button>
                          <button
                            type="button"
                            className="post-dropdown-item delete"
                            onClick={() => handleDeletePost(post._id)}
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
                <PostImageSlider images={post.image} />
                <div className="post-content">
                  {editingPostId === post._id ? (
                    <div className="post-edit-form">
                      <textarea
                        rows={2}
                        className="post-edit-input"
                        value={editForm.description}
                        onChange={(e) => setEditForm((prev) => ({ ...prev, description: e.target.value }))}
                        placeholder="Edit description..."
                      />
                      <input
                        type="text"
                        className="post-edit-input"
                        value={editForm.hashtags}
                        onChange={(e) => setEditForm((prev) => ({ ...prev, hashtags: e.target.value }))}
                        placeholder="Edit hashtags..."
                      />
                      <div className="post-edit-actions">
                        <button type="button" className="post-save-edit-btn" onClick={() => handleSaveEdit(post._id)}>
                          Save
                        </button>
                        <button type="button" className="post-cancel-edit-btn" onClick={cancelEdit}>
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <p className="post-description">{post.description}</p>
                      <p className="post-hashtags">{post.hashtags}</p>
                    </>
                  )}
                </div>
                <div className="post-actions">
                  <button type="button" className="action-btn" onClick={() => handleToggleLike(post._id)}>
                    {post.isLiked ? <FaHeart color="#ed4956" /> : <FaRegHeart />}
                    <span>{post.likesCount || 0}</span>
                  </button>
                  <button type="button" className="action-btn" onClick={() => toggleComments(post._id)}>
                    <FaRegComment /> <span>{post.commentsCount || 0}</span>
                  </button>
                  <button type="button" className="action-btn">
                    <FaRegPaperPlane /> <span>Share</span>
                  </button>
                </div>
                {openComments[post._id] && (
                  <Comments
                    comments={commentsByPost[post._id]}
                    onAdd={(text, parentId) => handleAddComment(post._id, text, parentId)}
                  />
                )}
              </div>
            );
          })
        ) : (
          <p className="no-posts">No Posts</p>
        )}
      </div>
    </>
  );
}