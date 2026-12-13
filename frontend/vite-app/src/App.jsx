import "./App.css";
import {createBrowserRouter} from "react-router-dom";
import { RouterProvider } from "react-router-dom";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Home from "./pages/Home";
import CreatePost from "./pages/CreatePost"
function App() {
const router=createBrowserRouter([
  {
    path:"/",
    element:<Register/>
  },
  {
    path:"/login",
    element:<Login/>
  },
  {
    path:"/home",
    element:<Home/>
  },
  {
    path:"/createPost",
    element:<CreatePost/>
  },
])
  return (
    <RouterProvider router ={router}/>
  );
}

export default App;
