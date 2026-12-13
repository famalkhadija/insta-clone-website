import "../App.css";
import "../Home.css";
import { FaRegHeart, FaRegComment, FaRegPaperPlane } from "react-icons/fa";
import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
export default function Home() {
  const navigate = useNavigate();
  const { loggedInUser, logout } = useAuth();
  const [posts, setPosts] = useState([]);
  useEffect(() => {
    if (!loggedInUser) {
      navigate("/login");
      return null;
    }
      fetchPosts();
  }, []);
  const handleLogout = () => {
logout();
    navigate("/login");
  };
  const fetchPosts = async () => {
    try {
      const { data } = await axios.get(
        `http://localhost:7000/posts/getPosts/`,
      );
      console.log(data.message);
      setPosts(data.posts);
    } catch (err) {
      console.error(
        err.response?.data?.error || err.response?.data?.message || err.message,
      );
    }
  };
  const handleCreate=()=>{
    navigate("/createPost");
  }
  return (
    <>
      <header className="flex justify-around items-center p-1 mb-1">
        <div className="logo">Hi, {loggedInUser?.name}!</div>
        <nav>
          <ul className="flex gap-2">
            <li>
              <a href="#">Card access</a>
              <i className="fa-solid fa-angle-down"></i>
            </li>
            <li>
              <a href="#">Banking</a>
            </li>
            <li>
              <a href="#">Processing</a>
            </li>
            <li>
              <a href="#">About</a>
            </li>
            <li>
              <a href="#">Carrier</a>
            </li>
            <li>
              <a href="#">Contact</a>
            </li>
          </ul>
        </nav>
        <div className="flex items-center gap-1">
          <button
            onClick={handleCreate}
            className="Btn flex gap justify-center items-center"
          >
            Create Post
          </button>
          <button
            onClick={handleLogout}
            className="Btn flex gap justify-center items-center"
          >
            Logout
          </button>
          <div className="hamburger">
            <img width="30" src="./images/menu.png" alt="" />
          </div>
        </div>
      </header>
<div className="posts-feed">
  {posts.length !== 0 ? (
    posts.map((post) => {
      return (
        <div key={post._id} className="post-card">
          <div className="post-image-wrapper">
            <img
              src={`http://localhost:7000${post.image}`}
              alt="Post content"
              className="post-image"
              loading="lazy"
            />
          </div>
          <div className="post-content">
            <p className="post-description">{post.description}</p>
            <p className="post-hashtags">{post.hashtags}</p>
          </div>
          <div className="post-actions">
            <button className="action-btn">
              <FaRegHeart /> <span>Like</span>
            </button>
            <button className="action-btn">
              <FaRegComment /> <span>Comment</span>
            </button>
            <button className="action-btn">
              <FaRegPaperPlane /> <span>Share</span>
            </button>
          </div>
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
