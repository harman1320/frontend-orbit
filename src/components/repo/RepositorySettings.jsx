import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";

import Navbar from "../Navbar.jsx";
import "./RepositorySettings.css";

import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import SettingsRoundedIcon from "@mui/icons-material/SettingsRounded";
import SaveRoundedIcon from "@mui/icons-material/SaveRounded";
import LockRoundedIcon from "@mui/icons-material/LockRounded";
import PublicRoundedIcon from "@mui/icons-material/PublicRounded";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import FolderRoundedIcon from "@mui/icons-material/FolderRounded";
import ShieldRoundedIcon from "@mui/icons-material/ShieldRounded";

export default function RepositorySettings() {
  const { id } = useParams();
  const navigate = useNavigate();

  const API_URL = import.meta.env.VITE_API_URL;

  const [repo, setRepo] = useState(null);
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [changingVisibility, setChangingVisibility] = useState(false);

  const token = localStorage.getItem("token");

  // Fetch repository details
  useEffect(() => {
    let active = true;

    const fetchRepository = async () => {
      if (!token) {
        navigate("/auth", { replace: true });
        return;
      }

      try {
        const response = await axios.get(`${API_URL}/repo/${id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!active) return;

        setRepo(response.data);
        setDescription(response.data.description || "");
      } catch (error) {
        console.error("Error fetching repository:", error);

        if (active) {
          toast.error(
            error.response?.data?.message ||
              "Unable to load repository settings.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchRepository();

    return () => {
      active = false;
    };
  }, [id, API_URL, navigate]);

  // Save description
  const handleSave = async (e) => {
    e.preventDefault();

    if (!repo) return;

    try {
      setSaving(true);

      const response = await axios.put(
        `${API_URL}/repo/update/${id}`,
        {
          description: description.trim(),
          content: repo.content || [],
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setRepo(
        response.data.updatedRepo || {
          ...repo,
          description: description.trim(),
        },
      );

      toast.success("Repository settings updated successfully!");
    } catch (error) {
      console.error("Error updating repository:", error);

      toast.error(
        error.response?.data?.message ||
          "Failed to update repository settings.",
      );
    } finally {
      setSaving(false);
    }
  };

  // Toggle repository visibility
  const handleVisibilityChange = async () => {
    if (!repo || changingVisibility) return;

    const newVisibility = !repo.visibility;
    const newLabel = newVisibility ? "Private" : "Public";

    const confirmed = window.confirm(
      `Are you sure you want to make this repository ${newLabel.toLowerCase()}?`,
    );

    if (!confirmed) return;

    try {
      setChangingVisibility(true);

      const response = await axios.patch(
        `${API_URL}/repo/toggle/${id}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setRepo(response.data.repository);

      toast.success(`Repository is now ${newLabel.toLowerCase()}.`);
    } catch (error) {
      console.error("Error changing visibility:", error);

      toast.error(
        error.response?.data?.message ||
          "Unable to change repository visibility.",
      );
    } finally {
      setChangingVisibility(false);
    }
  };

  if (loading) {
    return (
      <div className="repository-settings-page">
        <Navbar showSearchBox={false} />
        <div className="rs-loading">
          <div className="rs-spinner" />
          <p>Loading repository settings...</p>
        </div>
      </div>
    );
  }

  if (!repo) {
    return (
      <div className="repository-settings-page">
        <Navbar showSearchBox={false} />
        <div className="rs-not-found">
          <FolderRoundedIcon />
          <h3>Repository not found</h3>
          <p>We couldn't load this repository.</p>
          <button onClick={() => navigate("/repos")}>
            Back to Repositories
          </button>
        </div>
      </div>
    );
  }

  const isPrivate = repo.visibility === true;

  return (
    <div className="repository-settings-page">
      <Navbar showSearchBox={false} />

      <main className="rs-container">
        {/* Breadcrumb */}
        <div className="rs-breadcrumb">
          <Link to={`/repo/${id}`}>
            <ArrowBackRoundedIcon />
            Back to repository
          </Link>

          <span>/</span>
          <span>Settings</span>
        </div>

        {/* Page Heading */}
        <div className="rs-page-heading">
          <div className="rs-heading-icon">
            <SettingsRoundedIcon />
          </div>

          <div>
            <span className="rs-eyebrow">REPOSITORY MANAGEMENT</span>

            <h1>Repository Settings</h1>

            <p>Manage your repository information and visibility.</p>
          </div>
        </div>

        {/* Repository Summary */}
        <section className="rs-repo-summary">
          <div className="rs-summary-icon">
            <FolderRoundedIcon />
          </div>

          <div className="rs-summary-details">
            <span>REPOSITORY</span>
            <h2>{repo.name}</h2>
            <p>{repo.owner?.username || "Repository owner"}</p>
          </div>

          <span
            className={`rs-visibility-badge ${
              isPrivate ? "private" : "public"
            }`}
          >
            {isPrivate ? <LockRoundedIcon /> : <PublicRoundedIcon />}

            {isPrivate ? "Private" : "Public"}
          </span>
        </section>

        {/* GENERAL SETTINGS */}
        <section className="rs-settings-card">
          <div className="rs-card-heading">
            <div className="rs-card-heading-icon">
              <InfoOutlinedIcon />
            </div>

            <div>
              <h3>General</h3>
              <p>Update your repository information.</p>
            </div>
          </div>

          <form onSubmit={handleSave}>
            {/* Repository Name */}
            <div className="rs-form-group">
              <label htmlFor="repo-name">Repository Name</label>

              <input
                id="repo-name"
                type="text"
                value={repo.name}
                readOnly
                className="rs-input rs-readonly"
              />

              <small>Repository names cannot currently be changed.</small>
            </div>

            {/* Description */}
            <div className="rs-form-group">
              <label htmlFor="repo-description">Description</label>

              <textarea
                id="repo-description"
                rows="4"
                maxLength="300"
                placeholder="Describe what this repository is about..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />

              <div className="rs-description-footer">
                <small>
                  A short description helps others understand your project.
                </small>

                <span>{description.length}/300</span>
              </div>
            </div>

            <div className="rs-form-actions">
              <button
                type="button"
                className="rs-cancel-button"
                onClick={() => navigate(`/repo/${id}`)}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="rs-save-button"
                disabled={saving}
              >
                {saving ? (
                  <>
                    <span className="rs-button-spinner" />
                    Saving...
                  </>
                ) : (
                  <>
                    <SaveRoundedIcon />
                    Save Changes
                  </>
                )}
              </button>
            </div>
          </form>
        </section>

        {/* VISIBILITY SETTINGS */}
        <section className="rs-settings-card rs-visibility-card">
          <div className="rs-card-heading">
            <div className="rs-card-heading-icon">
              <ShieldRoundedIcon />
            </div>

            <div>
              <h3>Repository Visibility</h3>
              <p>Control who can access your repository.</p>
            </div>
          </div>

          <div className="rs-visibility-content">
            <div className="rs-visibility-info">
              <div
                className={`rs-visibility-icon ${
                  isPrivate ? "private" : "public"
                }`}
              >
                {isPrivate ? <LockRoundedIcon /> : <PublicRoundedIcon />}
              </div>

              <div>
                <h4>
                  {isPrivate ? "Private Repository" : "Public Repository"}
                </h4>

                <p>
                  {isPrivate
                    ? "Only you can access this repository through the current application permissions."
                    : "This repository is marked as public and can be discovered by other users where public access is supported."}
                </p>
              </div>
            </div>

            <button
              type="button"
              className={`rs-visibility-button ${
                isPrivate ? "make-public" : "make-private"
              }`}
              onClick={handleVisibilityChange}
              disabled={changingVisibility}
            >
              {changingVisibility
                ? "Updating..."
                : isPrivate
                  ? "Make Public"
                  : "Make Private"}
            </button>
          </div>

          <div className="rs-security-note">
            <ShieldRoundedIcon />
            <span>Only the repository owner can change these settings.</span>
          </div>
        </section>

        <div className="rs-footer">
          <span>ORBIT</span>
          <span>Repository Settings</span>
        </div>
      </main>
    </div>
  );
}
