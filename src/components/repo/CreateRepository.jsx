import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";

import Navbar from "../Navbar.jsx";
import "./CreateRepository.css";

const CreateRepository = () => {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [visibility, setVisibility] = useState(false);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleCreateRepository = async (e) => {
    e.preventDefault();

    if (!name.trim()) {
      toast.error("Repository name is required!");
      return;
    }

    const token = localStorage.getItem("token");
    const owner = localStorage.getItem("id");
    const API_URL = import.meta.env.VITE_API_URL;

    if (!token || !owner) {
      toast.error("Please login first!");
      navigate("/auth");
      return;
    }

    try {
      setLoading(true);

      const response = await axios.post(
        `${API_URL}/repo/create`,
        {
          name: name.trim(),
          description: description.trim(),
          visibility,
          owner,
          content: [],
          issues: [],
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      toast.success("Repository created successfully!");

      navigate(`/repo/${response.data.repositoryId}`);
    } catch (error) {
      console.error("Repository creation error:", error);

      toast.error(
        error.response?.data?.message || "Failed to create repository!",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-repo-page min-vh-100">
      <Navbar showSearchBox={false} />

      <div className="container create-repo-container">
        {/* HEADER */}
        <div className="create-repo-header">
          <div>
            <h4>Create a new repository</h4>

            <p>
              A repository contains all project files, including revision
              history.
            </p>
          </div>

          <Link to="/dashboard" className="create-repo-back">
            Cancel
          </Link>
        </div>

        <hr />

        {/* FORM */}
        <form onSubmit={handleCreateRepository}>
          {/* OWNER */}
          <div className="create-repo-section">
            <label className="create-repo-label">Owner</label>

            <div className="create-repo-owner">
              <span className="owner-avatar">{ownerInitial()}</span>

              <span>{localStorage.getItem("name") || "Your account"}</span>

              <span className="owner-separator">/</span>

              <span className="text-secondary">Repository</span>
            </div>
          </div>

          {/* REPOSITORY NAME */}
          <div className="create-repo-section">
            <label htmlFor="repo-name" className="create-repo-label">
              Repository name
            </label>

            <input
              type="text"
              id="repo-name"
              className="form-control create-repo-input"
              placeholder="my-awesome-project"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              maxLength={100}
            />

            <small>Great repository names are short and memorable.</small>
          </div>

          {/* DESCRIPTION */}
          <div className="create-repo-section">
            <label htmlFor="repo-description" className="create-repo-label">
              Description
              <span className="optional-label">(optional)</span>
            </label>

            <textarea
              id="repo-description"
              className="form-control create-repo-input"
              placeholder="Describe your repository..."
              rows="3"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={500}
            />
          </div>

          <hr />

          {/* VISIBILITY */}
          <div className="create-repo-section">
            <h6 className="create-repo-label">Choose visibility</h6>

            <label className="visibility-option">
              <input
                type="radio"
                name="visibility"
                checked={!visibility}
                onChange={() => setVisibility(false)}
              />

              <div>
                <strong>Public</strong>

                <p>Anyone can see this repository.</p>
              </div>
            </label>

            <label className="visibility-option">
              <input
                type="radio"
                name="visibility"
                checked={visibility}
                onChange={() => setVisibility(true)}
              />

              <div>
                <strong>Private</strong>

                <p>You choose who can see this repository.</p>
              </div>
            </label>
          </div>

          <hr />

          <div className="create-repo-footer">
            <button
              type="submit"
              className="create-repo-submit"
              disabled={loading}
            >
              {loading ? "Creating repository..." : "Create repository"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};


const ownerInitial = () => {
  const username = localStorage.getItem("name") || "U";
  return username.charAt(0).toUpperCase();
};

export default CreateRepository;
