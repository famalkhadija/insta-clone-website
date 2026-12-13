import { Link } from "react-router-dom";
import { useFormik } from "formik";

export default function Form({user,userSchema,initialValues,createUser,editMode,updateStudent}) {
    const isStudent = user === "Student";
      const formik = useFormik({
    initialValues: initialValues,
      enableReinitialize: true, 
    validateOnMount: true,
    validationSchema: userSchema,
    onSubmit: editMode ? updateStudent : createUser,
  });
  return (
    <>
            <form onSubmit={formik.handleSubmit} className="container flex form">
<h2>{editMode ? `Update ${user}` : `Create ${user}`}</h2> 
        <input
          type="text"
          name="name"
          value={formik.values.name}
          placeholder="Enter name"
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
        />
        {formik.touched.name && formik.errors.name && (
          <span style={{ fontSize: "12px", color: "red" }}>
            {formik.errors.name}
          </span>
        )}
        <br />
        <input
          type="email"
          name="email"
          value={formik.values.email}
          placeholder="Enter email"
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          autoComplete="username"
        />
        {formik.touched.email && formik.errors.email && (
          <span style={{ fontSize: "12px", marginBottom: "4px", color: "red" }}>
            {formik.errors.email}
          </span>
        )}
        <br />
        {user === "Student" ? (
  <>
    <input
      type="text"
      name="rollNo"
      value={formik.values.rollNo}
      placeholder="Enter rollNo"
      onChange={formik.handleChange}
      onBlur={formik.handleBlur}
    />
    {formik.touched.rollNo && formik.errors.rollNo && (
      <span style={{ fontSize: "12px", marginBottom: "4px", color: "red" }}>
        {formik.errors.rollNo}
      </span>
    )}
    <br />
    <input
      type="text"
      name="course"
      value={formik.values.course}
      placeholder="Enter course"
      onChange={formik.handleChange}
      onBlur={formik.handleBlur}
    />
    {formik.touched.course && formik.errors.course && (
      <span style={{ fontSize: "12px", marginBottom: "4px", color: "red" }}>
        {formik.errors.course}
      </span>
    )}
  </>
) : (
  <>
    <input
      type="password"
      name="password"
      value={formik.values.password}
      placeholder="Enter password"
      onChange={formik.handleChange}
      onBlur={formik.handleBlur}
      autoComplete="new-password"
    />
    {formik.touched.password && formik.errors.password && (
      <span style={{ fontSize: "12px", marginBottom: "4px", color: "red" }}>
        {formik.errors.password}
      </span>
    )}
    <br />
    <input
      type="password"
      name="confirmPassword"
      value={formik.values.confirmPassword}
      placeholder="Enter confirm Password"
      onChange={formik.handleChange}
      onBlur={formik.handleBlur}
      autoComplete="new-password"
    />
    {formik.touched.confirmPassword && formik.errors.confirmPassword && (
      <span style={{ fontSize: "12px", marginBottom: "4px", color: "red" }}>
        {formik.errors.confirmPassword}
      </span>
    )}
  </>
)}

        <button disabled={formik.isSubmitting} type="submit">
          {editMode ? `Update ${user}` : `Create ${user}`}
        </button>
{!isStudent && (
  <p>
    Already have an account? <Link to="/login">Login</Link>
  </p>
)}

      </form>
    </>
  )
}
