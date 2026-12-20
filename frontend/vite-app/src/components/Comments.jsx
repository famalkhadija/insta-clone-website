import { useState } from "react";
function CommentForm({ placeholder, buttonText, onSubmit, autoFocus }) {
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim() || sending) return;
    setSending(true);
    const ok = await onSubmit(text.trim());
    setSending(false);
    if (ok) setText("");
  };
  return (
    <form className="comment-form" onSubmit={handleSubmit}>
      <input
        type="text"
        className="comment-input"
        placeholder={placeholder}
        value={text}
        onChange={(e) => setText(e.target.value)}
        autoFocus={autoFocus}
      />
      <button type="submit" className="comment-submit-btn" disabled={sending}>
        {buttonText}
      </button>
    </form>
  );
}
function CommentItem({ comment, childrenMap, onAdd, depth }) {
  const [replying, setReplying] = useState(false);
  const replies = childrenMap[comment._id] || [];
  const name = comment.user?.name || "User";
  return (
    <div className="comment-block">
      <p className="comment-item">
        <strong>{name}</strong> {comment.text}
      </p>
      <button type="button" className="reply-trigger-btn" onClick={() => setReplying((prev) => !prev)}>
        {replying ? "Cancel" : "Reply"}
      </button>
      {replying && (
        <CommentForm
          autoFocus
          placeholder={`Reply to ${name}...`}
          buttonText="Reply"
          onSubmit={async (text) => {
            const ok = await onAdd(text, comment._id);
            if (ok) setReplying(false);
            return ok;
          }}
        />
      )}
      {replies.length > 0 && (
        <div className={`replies-list ${depth >= 4 ? "flat" : ""}`}>
          {replies.map((reply) => (
            <CommentItem
              key={reply._id}
              comment={reply}
              childrenMap={childrenMap}
              onAdd={onAdd}
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}
export default function Comments({ comments, onAdd }) {
  if (!comments) {
    return (
      <div className="comments-section">
        <p className="no-comments">Loading...</p>
      </div>
    );
  }
  const childrenMap = {};
  comments.forEach((c) => {
    const key = c.parentCommentId || "root";
    (childrenMap[key] ||= []).push(c);
  });
  const roots = childrenMap.root || [];
  return (
    <div className="comments-section">
      <div className="comments-list">
        {roots.length > 0 ? (
          roots.map((c) => (
            <CommentItem key={c._id} comment={c} childrenMap={childrenMap} onAdd={onAdd} depth={0} />
          ))
        ) : (
          <p className="no-comments">No comments yet</p>
        )}
      </div>
      <CommentForm
        placeholder="Add a comment..."
        buttonText="Send"
        onSubmit={(text) => onAdd(text, null)}
      />
    </div>
  );
}