import { useFormik } from "formik";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import * as Yup from "yup";
import { useAuth } from "../context/AuthContext";
import useToast, { getError } from "../hooks/useToast";
import defaultAvatar from "../assets/avatar-default-svgrepo-com.svg";
import "../styles/Profile.css";
const profileSchema = Yup.object({
  name: Yup.string()
    .trim()
    .matches(/^[^0-9]+$/, "Numbers are not allowed")
    .matches(/^[a-zA-Z\s]+$/, "Special characters are not allowed")
    .matches(/^[a-zA-Z]+(\s[a-zA-Z]+)+$/, "Please enter your full name with a single space between words")
    .required("Full name is required"),
  bio: Yup.string().max(150, "Bio must be 150 characters or less"),
});
function Profile() {
  const navigate = useNavigate();
  const { loggedInUser, login, logout } = useAuth();
  const [toastElement, showToast] = useToast();
  const handleLogout = () => {
    logout();
    navigate("/login");
  };
  const formik = useFormik({
    enableReinitialize: true,
    initialValues: { name: loggedInUser?.name || "", bio: "", avatar: null, avatarPath: "" },
    validationSchema: profileSchema,
    onSubmit: async (values) => {
      const formData = new FormData();
      formData.append("name", values.name);
      formData.append("bio", values.bio);
      if (values.avatar instanceof File) {
        formData.append("avatar", values.avatar);
      }
      try {
        const { data } = await axios.put(
          `http://localhost:7000/users/updateProfile/${loggedInUser.id}`,
          formData,
        );
        const { _id: id, name, email, bio, avatar } = data.user;
        login({ id, name, email });
        formik.setValues({ name: name || "", bio: bio || "", avatar: null, avatarPath: avatar || "" });
        showToast("Profile updated successfully!", "success");
        setTimeout(() => navigate("/home"), 1000);
      } catch (err) {
        showToast(getError(err));
      }
    },
  });
  useEffect(() => {
    if (!loggedInUser?.id) return;
    axios
      .get(`http://localhost:7000/users/${loggedInUser.id}`)
      .then(({ data }) => {
        formik.setValues({
          name: data.user.name || "",
          bio: data.user.bio || "",
          avatar: null,
          avatarPath: data.user.avatar || "",
        });
      })
      .catch((err) => showToast(getError(err)));
  }, [loggedInUser?.id]);
  const avatarSrc = formik.values.avatar
    ? URL.createObjectURL(formik.values.avatar)
    : formik.values.avatarPath
      ? `http://localhost:7000${formik.values.avatarPath}`
      : defaultAvatar;
  return (
    <div className="profile-wrapper">
      {toastElement}
      <form className="profile-card" onSubmit={formik.handleSubmit}>
        <label className="avatar-picker">
          <img src={avatarSrc} alt="Profile" className="profile-avatar" />
          <span className="avatar-edit-text">Change photo</span>
          <input
            type="file"
            name="avatar"
            accept="image/*"
            hidden
            onChange={(e) => {
              const file = e.currentTarget.files?.[0];
              if (file) formik.setFieldValue("avatar", file);
            }}
          />
        </label>
        <div className="profile-field">
          <label className="profile-label">Name</label>
          <input
            type="text"
            name="name"
            className="profile-input"
            value={formik.values.name}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            placeholder="Name"
          />
          {formik.touched.name && formik.errors.name && (
            <p className="profile-error">{formik.errors.name}</p>
          )}
        </div>
        <div className="profile-field">
          <label className="profile-label">Bio</label>
          <textarea
            name="bio"
            rows={3}
            className="profile-input profile-textarea"
            value={formik.values.bio}
            onChange={formik.handleChange}
            placeholder="Bio"
          />
        </div>
        <button type="submit" className="profile-save-btn">Save Profile</button>
        <button type="button" onClick={handleLogout} className="profile-logout-btn">Logout</button>
      </form>
    </div>
  );
}
export default Profile;