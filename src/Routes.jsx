import { useEffect } from "react";
import { useNavigate, useRoutes } from "react-router-dom";
import { toast } from "react-toastify";

import Home from "./components/Home/Home.jsx";
import Dashboard from "./components/dashboard/Dashboard.jsx";
import Signup from "./components/auth/Signup.jsx";
import Login from "./components/auth/Login.jsx";
import Profile from "./components/user/Profile.jsx";
import UserRepo from "./components/repo/UserRepo.jsx";
import RepoDetails from "./components/repo/RepoDetails.jsx";
import EventDetails from "./components/EventDetails/EventDetails.jsx";
import CreateRepository from "./components/repo/CreateRepository.jsx";
import UpdateProfile from "./components/user/UpdateProfile.jsx";
import DeleteProfile from "./components/user/DeleteProfile.jsx";
import RepositorySettings from "./components/repo/RepositorySettings.jsx";

import CreateIssue from "./components/issue/CreateIssue.jsx";
import IssueDetails from "./components/issue/IssueDetails.jsx";
import UpdateIssue from "./components/issue/UpdateIssue.jsx";

// Auth Context
import { useAuth } from "./authContext.jsx";

const ProjectRoutes = () => {
  const { currentUser, setCurrentUser } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let userId = localStorage.getItem("id");

    if (userId && !currentUser) {
      setCurrentUser(userId);
    }

    if (!userId && !["/auth", "/signup"].includes(window.location.pathname)) {
      navigate("/");
    }

    if (userId && window.location.pathname == "/auth") {
      toast.success(`You are logged in!`);
      navigate("/dashboard");
    }
  }, [currentUser, setCurrentUser, navigate]);

  let element = useRoutes([
    {
      path: "/",
      element: <Home></Home>,
    },
    {
      path: "/dashboard",
      element: <Dashboard></Dashboard>,
    },
    {
      path: "/signup",
      element: <Signup></Signup>,
    },
    {
      path: "/auth",
      element: <Login></Login>,
    },
    {
      path: "/profile",
      element: <Profile></Profile>,
    },
    {
      path: "/profile/update",
      element: <UpdateProfile></UpdateProfile>,
    },
    {
      path: "/profile/delete",
      element: <DeleteProfile></DeleteProfile>,
    },
    {
      path: "/repos",
      element: <UserRepo></UserRepo>,
    },
    {
      path: "/repo/create",
      element: <CreateRepository></CreateRepository>,
    },
    {
      path: "/repo/:id",
      element: <RepoDetails></RepoDetails>,
    },
    {
      path: "/repo/:id/settings",
      element: <RepositorySettings></RepositorySettings>,
    },
    {
      path: "/repo/:id/issues/new",
      element: <CreateIssue></CreateIssue>,
    },
    {
      path: "/issue/:id",
      element: <IssueDetails />,
    },
    {
      path: "/issue/:id/edit",
      element: <UpdateIssue />,
    },
    {
      path: "/events/:slug",
      element: <EventDetails></EventDetails>,
    },
  ]);

  return element;
};

export default ProjectRoutes;
