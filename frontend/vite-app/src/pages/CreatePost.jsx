import { useNavigate } from "react-router-dom";
import axios from "axios";
import * as Yup from "yup";
import { useFormik } from "formik";
import { useAuth } from "../context/AuthContext";
import useToast, { getError } from "../hooks/useToast";
const postSchema = Yup.object({
  image: Yup.array()
    .of(Yup.mixed().required())
    .min(1, "At least one image is required")
    .max(10, "Maximum 10 images allowed")
    .test("fileSize", "Each file must be less than 5 MB", (files) => {
      if (!files || files.length === 0) return false;
      return files.every((file) => file && file.size <= 5 * 1024 * 1024);
    })
    .test("fileType", "Upload JPG, PNG, or WEBP images", (files) => {
      if (!files || files.length === 0) return false;
      return files.every((file) => file && ["image/jpeg", "image/png", "image/webp"].includes(file.type));
    }),
  description: Yup.string()
    .min(5, "Description must be at least 5 characters")
    .required("Description is required"),
  hashtags: Yup.string().required("Hashtags are required"),
});
export default function CreatePost() {
  const { loggedInUser } = useAuth();
  const navigate = useNavigate();
  const [toastElement, showToast] = useToast();
  const createPost = async (post, { resetForm }) => {
    try {
      const formData = new FormData();
      post.image.forEach((img) => formData.append("image", img));
      formData.append("description", post.description);
      formData.append("hashtags", post.hashtags);
      formData.append("user", loggedInUser.id);
      await axios.post("http://localhost:7000/posts/createPost", formData);
      resetForm();
      navigate("/home");
    } catch (err) {
      showToast(getError(err));
    }
  };
  const formik = useFormik({
    initialValues: { image: [], description: "", hashtags: "" },
    validationSchema: postSchema,
    onSubmit: createPost,
  });
  return (
    <>
      {toastElement}
      <div>
        <h2 style={{ textAlign: "center" }}>Create Post</h2>
        <form onSubmit={formik.handleSubmit} className="container flex form">
          <div>
            <label htmlFor="image" style={{ fontWeight: "bold" }}>Upload Images:</label>
            <br />
            <input
              id="image"
              name="image"
              type="file"
              multiple
              accept="image/*"
              onChange={(event) => {
                formik.setFieldValue("image", Array.from(event.currentTarget.files || []));
              }}
              onBlur={formik.handleBlur}
            />
            {(formik.values.image.length > 0 || formik.submitCount > 0) && formik.errors.image && (
              <div style={{ color: "red" }}>{formik.errors.image}</div>
            )}
          </div>
          <div>
            <label htmlFor="description" style={{ fontWeight: "bold" }}>Description:</label>
            <br />
            <textarea
              id="description"
              name="description"
              placeholder="Write a description..."
              value={formik.values.description}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              cols="40"
              rows="6"
            />
            {formik.touched.description && formik.errors.description && (
              <div style={{ color: "red" }}>{formik.errors.description}</div>
            )}
          </div>
          <div>
            <label htmlFor="hashtags" style={{ fontWeight: "bold" }}>Hashtags:</label>
            <br />
            <input
              id="hashtags"
              name="hashtags"
              type="text"
              placeholder="#react #coding"
              value={formik.values.hashtags}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
            />
            {formik.touched.hashtags && formik.errors.hashtags && (
              <div style={{ color: "red" }}>{formik.errors.hashtags}</div>
            )}
          </div>
          <button type="submit">Create Post</button>
        </form>
      </div>
    </>
  );
}