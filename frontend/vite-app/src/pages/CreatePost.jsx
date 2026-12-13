import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import * as Yup from "yup";
import {useFormik} from "formik";
const postSchema = Yup.object({
image: Yup.mixed()
  .required("Image is required")
  .test("fileSize", "File size less than 5 MB ", (value) => {
    return value && value.size <= 5000000; 
  })
  .test("fileType", "upload JPG or PNG image.", (value) => {
    return value && ["image/jpeg", "image/png"].includes(value.type);
  }),
  description: Yup.string()
    .min(5, "Description must be at least 5 characters")
    .required("Description is required"),
  hashtags: Yup.string().required("Hashtags are required"),
});
export default function CreatePost() {
  const navigate = useNavigate();
const createPost = async (post, { resetForm }) => {
    try {
      const { _id, ...Post } = post;
      const formData = new FormData();
      formData.append("image", Post.image);
      formData.append("description", Post.description);
      formData.append("hashtags", Post.hashtags);
      const { data } = await axios.post(
        "http://localhost:7000/posts/createPost",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );
      console.log(data.message);
      navigate("/home");
      resetForm();
    } catch (err) {
      console.error(
        err.response?.data?.error || err.response?.data?.message || err.message
      );
    }
  };
    const formik = useFormik({
    initialValues: {
      image: null,
      description: "",
      hashtags: "",
    },
    validationSchema: postSchema,
    onSubmit: createPost,
  });
  return (
    <>
      <div>
      <h2 style={{textAlign:"center"}}>Create Post</h2>
      <form onSubmit={formik.handleSubmit} className="container flex form">
        {/*image File Input */}
        <div>
          <label htmlFor="image" style={{fontWeight:"bold"}}>Upload Image:</label>
<br />
          <input
            id="image"
            name="image"
            type="file"
            accept="image/*"
            onChange={(event) => {
                const file=event.currentTarget.files?.[0];
                if(file)
              formik.setFieldValue("image", event.currentTarget.files[0]);
            }}
            onBlur={formik.handleBlur}
          />
          {formik.touched.image && formik.errors.image && (
            <div style={{ color: "red" }}>{formik.errors.image}</div>
          )}
        </div>
        {/*Description Input*/}
        <div>
          <label htmlFor="description" style={{fontWeight:"bold"}}>Description:</label>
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
        {/*hashtags Input */}
        <div>
          <label htmlFor="hashtags" style={{fontWeight:"bold"}}>Hashtags:</label>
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

        {/* 4. Submit Button */}
        <button type="submit">Create Post</button>
      </form>
      </div>
    </>
  )
}
