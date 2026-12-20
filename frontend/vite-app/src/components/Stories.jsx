import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { FaPlus } from "react-icons/fa6";
import { useAuth } from "../context/AuthContext";
import useToast, { getError } from "../hooks/useToast";
import "../styles/Stories.css";
const API = "http://localhost:7000";
export default function Stories() {
  const { loggedInUser } = useAuth();
  const [stories, setStories] = useState([]);
  const [activeStory, setActiveStory] = useState(null);
  const [uploading, setUploading] = useState(false);
    const [draft, setDraft] = useState(null);
  const [description, setDescription] = useState("");
  const inputRef = useRef(null);
  const [toastElement, showToast] = useToast();
  const fetchStories = async () => {
    try {
      const { data } = await axios.get(`${API}/stories/getStories`, {
        params: { userId: loggedInUser.id },
      });
      setStories(data.stories.filter((story) => story.user));
    } catch (err) {
      showToast(getError(err));
    }
  };
  useEffect(() => {
    fetchStories();
  }, []);
  useEffect(() => {
    if (!activeStory) return;
    const timer = setTimeout(() => setActiveStory(null), 5000);
    return () => clearTimeout(timer);
  }, [activeStory]);
  const handleSelect = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setDescription("");
    setDraft(file);
  };
  const handleShare = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append("image", draft);
    formData.append("userId", loggedInUser.id);
    formData.append("description", description);
    setUploading(true);
    try {
      await axios.post(`${API}/stories/createStory`, formData);
      setDraft(null);
      await fetchStories();
    } catch (err) {
      showToast(getError(err));
    }
    setUploading(false);
  };
  const openStory = async (story) => {
    setActiveStory(story);
    if (story.seen) return;
    setStories((prev) => prev.map((s) => (s._id === story._id ? { ...s, seen: true } : s)));
    try {
      await axios.put(`${API}/stories/view/${story._id}`, { userId: loggedInUser.id });
    } catch (err) {
      showToast(getError(err));
    }
  };
  const myStory = stories.find((s) => s.user._id === loggedInUser.id);
  const otherStories = stories.filter((s) => s.user._id !== loggedInUser.id);
  const renderCircle = (story) => (
    <button type="button" className={`story-ring ${story.seen ? "seen" : ""}`} onClick={() => openStory(story)}>
      <img src={`${API}${story.image}`} alt={story.user.name} className="story-thumb" />
    </button>
  );
  return (
    <>
      {toastElement}
      <div className="stories-bar">
        <div className="story-item">
          <div className="story-own">
            {myStory ? (
              renderCircle(myStory)
            ) : (
              <button type="button" className="story-empty" aria-label="Add story" disabled={uploading} onClick={() => inputRef.current.click()}>
                <FaPlus size={22} />
              </button>
            )}
            {myStory && (
              <button type="button" className="story-badge" aria-label="Add new story" disabled={uploading} onClick={() => inputRef.current.click()}>
                <FaPlus size={10} />
              </button>
            )}
          </div>
          <span className="story-name">{uploading ? "Uploading..." : "Your story"}</span>
          <input ref={inputRef} type="file" accept="image/*" hidden onChange={handleSelect} />
        </div>
        {otherStories.map((story) => (
          <div key={story._id} className="story-item">
            {renderCircle(story)}
            <span className="story-name">{story.user.name}</span>
          </div>
        ))}
      </div>
            {draft && (
        <div className="story-overlay">
          <form className="story-popup" onSubmit={handleShare}>
            <div className="story-popup-header">
              <span>{draft.name}</span>
              <button type="button" aria-label="Close" onClick={() => setDraft(null)}>×</button>
            </div>
            <div className="story-form">
              <input type="text" placeholder="Add a description..." maxLength={150} value={description} onChange={(e) => setDescription(e.target.value)} />
              <button type="submit" disabled={uploading}>{uploading ? "Sharing..." : "Share"}</button>
            </div>
          </form>
        </div>
      )}
      {activeStory && (
        <div className="story-overlay" onClick={() => setActiveStory(null)}>
          <div className="story-popup" onClick={(e) => e.stopPropagation()}>
            <div key={activeStory._id} className="story-progress" />
            <div className="story-popup-header">
              <span>{activeStory.user.name}</span>
              <button type="button" aria-label="Close" onClick={() => setActiveStory(null)}>×</button>
            </div>
            <img src={`${API}${activeStory.image}`} alt={activeStory.user.name} />
                        {activeStory.description && <p className="story-caption">{activeStory.description}</p>}
          </div>
        </div>
      )}
    </>
  );
}