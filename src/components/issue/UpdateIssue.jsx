import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";

import Navbar from "../Navbar.jsx";
import "./UpdateIssue.css";

export default function UpdateIssue() {
  const { id } = useParams();
  const navigate = useNavigate();

  const token = localStorage.getItem("token");
  const currentUserId = localStorage.getItem("id");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [issue, setIssue] = useState(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("open");

  const [error, setError] = useState("");

  useEffect(() => {
    const fetchIssue = async () => {
      if (!token) {
        navigate("/auth");
        return;
      }

      try {
        const response = await axios.get(
          `${import.meta.env.VITE_API_URL}/issue/${id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        const data = response.data;

        const ownerId =
          typeof data.repositoryOwner === "object"
            ? data.repositoryOwner?._id
            : data.repositoryOwner;

        if (!ownerId || ownerId.toString() !== currentUserId?.toString()) {
          setError("Only the repository owner can update this issue.");
          setLoading(false);
          return;
        }

        setIssue(data);
        setTitle(data.title || "");
        setDescription(data.description || "");
        setStatus(data.status || "open");
      } catch (err) {
        console.error("Error fetching issue:", err);

        setError(
          err.response?.data?.message || "Unable to load issue details.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchIssue();
  }, [id, token, currentUserId, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title.trim() || !description.trim()) {
      toast.error("Title and description are required.");
      return;
    }

    if (title.trim().length > 100) {
      toast.error("Title cannot exceed 100 characters.");
      return;
    }

    try {
      setSaving(true);

      await axios.put(
        `${import.meta.env.VITE_API_URL}/issue/update/${id}`,
        {
          title: title.trim(),
          description: description.trim(),
          status,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      toast.success("Issue updated successfully!");

      navigate(`/issue/${id}`);
    } catch (err) {
      console.error("Error updating issue:", err);

      toast.error(err.response?.data?.message || "Unable to update issue.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="update-issue-page">
        <Navbar showSearchBox={false} />

        <div className="update-issue-loading">
          <div className="update-issue-spinner"></div>
          <p>Loading issue details...</p>
        </div>
      </div>
    );
  }

  if (error || !issue) {
    return (
      <div className="update-issue-page">
        <Navbar showSearchBox={false} />

        <div className="update-issue-error">
          <h2>Unable to edit issue</h2>
          <p>{error || "Issue not found."}</p>

          <button type="button" onClick={() => navigate("/dashboard")}>
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="update-issue-page">
      <Navbar showSearchBox={false} />

      <main className="update-issue-container">
        <div className="update-issue-breadcrumb">
          <button
            type="button"
            onClick={() => navigate(`/repo/${issue.repository}`)}
          >
            Repositories
          </button>

          <span>/</span>

          <button type="button" onClick={() => navigate(`/issue/${id}`)}>
            {issue.title}
          </button>

          <span>/</span>
          <span>Edit</span>
        </div>

        <header className="update-issue-heading">
          <div className="update-issue-heading-icon">✎</div>

          <div>
            <span className="update-issue-eyebrow">REPOSITORY MANAGEMENT</span>
            <h1>Edit issue</h1>
            <p>Update the issue details and keep your repository organized.</p>
          </div>
        </header>

        <form className="update-issue-form" onSubmit={handleSubmit}>
          <section className="update-issue-card">
            <div className="update-issue-card-heading">
              <div>
                <h2>Issue information</h2>
                <p>Make changes to the issue title and description.</p>
              </div>

              <span className="update-issue-number">#{id.slice(-6)}</span>
            </div>

            <div className="update-issue-field">
              <label htmlFor="update-issue-title">
                Issue title <span>*</span>
              </label>

              <input
                id="update-issue-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter a descriptive issue title"
                maxLength={100}
                required
              />

              <div className="update-issue-field-footer">
                <small>Keep the title clear and descriptive.</small>
                <small>{title.length}/100</small>
              </div>
            </div>

            <div className="update-issue-field">
              <label htmlFor="update-issue-description">
                Description <span>*</span>
              </label>

              <textarea
                id="update-issue-description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Explain the issue, expected behavior, and steps to reproduce..."
                rows={9}
                required
              />

              <small>
                Provide enough information for others to understand the issue.
              </small>
            </div>
          </section>

          <section className="update-issue-card">
            <div className="update-issue-card-heading">
              <div>
                <h2>Issue status</h2>
                <p>Choose whether this issue is open or closed.</p>
              </div>
            </div>

            <div className="update-issue-status-options">
              <button
                type="button"
                className={`update-status-option ${
                  status === "open" ? "selected open-selected" : ""
                }`}
                onClick={() => setStatus("open")}
              >
                <span className="update-status-dot open-dot"></span>

                <span>
                  <strong>Open</strong>
                  <small>This issue needs attention.</small>
                </span>

                <span className="update-status-check">
                  {status === "open" ? "✓" : ""}
                </span>
              </button>

              <button
                type="button"
                className={`update-status-option ${
                  status === "closed" ? "selected closed-selected" : ""
                }`}
                onClick={() => setStatus("closed")}
              >
                <span className="update-status-dot closed-dot"></span>

                <span>
                  <strong>Closed</strong>
                  <small>This issue has been resolved.</small>
                </span>

                <span className="update-status-check">
                  {status === "closed" ? "✓" : ""}
                </span>
              </button>
            </div>
          </section>

          <div className="update-issue-actions">
            <button
              type="button"
              className="update-issue-cancel"
              onClick={() => navigate(`/issue/${id}`)}
              disabled={saving}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="update-issue-save"
              disabled={saving}
            >
              {saving ? (
                <>
                  <span className="update-button-spinner"></span>
                  Saving changes...
                </>
              ) : (
                "Save changes"
              )}
            </button>
          </div>
        </form>

        <footer className="update-issue-footer">
          <strong>ORBIT</strong>
          <span>Build. Collaborate. Ship.</span>
        </footer>
      </main>
    </div>
  );
}
