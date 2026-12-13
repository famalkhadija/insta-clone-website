import { Link } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useAuth } from "../context/AuthContext";
const userSchema = Yup.object({
  email: Yup.string()
    .matches(/^\S+$/, "Spaces are not allowed in the email")
    .required("Email is required"),
  password: Yup.string().required("Password is required"),
});
export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  async function loginUser({ email, password }) {
    try {
      const { data } = await axios.post("http://localhost:7000/users/login", {
        email,
        password,
      });
      console.log(data.message);
      const loggedInUser = {
        id: data.foundUser._id,
        name: data.foundUser.name,
        email: data.foundUser.email,
      };
      login(loggedInUser);
      navigate("/home");
    } catch (err) {
      console.error(
        err.response?.data?.error || err.response?.data?.message || err.message,
      );
    }
  }
  const formik = useFormik({
    initialValues: {
      email: "",
      password: "",
    },
    validateOnMount: true,
    validationSchema: userSchema,
    onSubmit: loginUser,
  });
  return (
    <>
      <form onSubmit={formik.handleSubmit} className="container flex form">
        <h2>Login</h2>
        <input
          type="email"
          name="email"
          value={formik.values.email}
          placeholder="Enter email"
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          autoComplete="username"
        />
        {formik.touched.email && formik.errors.email ? (
          <span style={{ fontSize: "12px", marginBottom: "4px" }}>
            {formik.errors.email}
          </span>
        ) : null}
        <br />
        <input
          minLength="6"
          type="password"
          name="password"
          value={formik.values.password}
          placeholder="Enter password"
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          autoComplete="new-password"
        />
        {formik.touched.password && formik.errors.password ? (
          <span style={{ fontSize: "12px", marginBottom: "4px" }}>
            {formik.errors.password}
          </span>
        ) : null}
        <button disabled={formik.isSubmitting} type="submit">
          Login{" "}
        </button>
        <p>
          Don't have account? <Link to="/">Sign Up</Link>
        </p>
      </form>
    </>
  );
}
