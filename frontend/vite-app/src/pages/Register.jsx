import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import * as Yup from "yup";
import Form from "../components/Form";
const userSchema = Yup.object({
  name: Yup.string()
    .trim()
    .matches(/^[^0-9]+$/, "Numbers are not allowed")
    .matches(
      /^[a-zA-Z]+(\s[a-zA-Z]+)+$/,
      "Please enter your full name with a single space between words",
    )
    .required("Full name is required"),

  email: Yup.string()
    .matches(/^\S+$/, "Spaces are not allowed in the email")
    .matches(
      /^[a-zA-Z0-9._%+-]+@gmail\.com$/,
      "Please enter a valid @gmail.com address",
    )
    .required("Email is required"),

  password: Yup.string()
    .min(8, "Password must be at least 8 characters long")
    .matches(/^\S+$/, "Spaces are not allowed in the password")
    .matches(/[a-z]/, "Password must contain at least one lowercase letter")
    .matches(/[A-Z]/, "Password must contain at least one uppercase letter")
    .matches(/[0-9]/, "Password must contain at least one number")
    .matches(
      /[^a-zA-Z0-9\s]/,
      "Password must contain at least one special character",
    )
    .required("Password is required"),

  confirmPassword: Yup.string()
    .oneOf([Yup.ref("password"), null], "Passwords must match")
    .required("Confirm password is required"),
});
export default function Register() {
  const navigate=useNavigate();
  useEffect(() => {
    // navigate("/signup")
  }, [])
  const createUser = async (user, { resetForm }) => {
try {
  const { data } = await axios.post("http://localhost:7000/users/createUser", user);
  console.log(data.message);
} catch (err) {
  console.error(err.response?.data?.error || err.response?.data?.message || err.message);
}
    resetForm();
    navigate("/login")
  };

  return (
    <>
<Form user="User" userSchema={userSchema} createUser={createUser} initialValues={{
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    }}/>
    </>
  );
}
