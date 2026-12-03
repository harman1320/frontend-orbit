import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";

import Navbar from "../Navbar.jsx";
import DeleteIssueButton from "./DeleteIssueButton.jsx";
import "./IssueDetails.css";

export default function IssueDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [issue, setIssue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const currentUserId = localStorage.getItem("id");
  const token = localStorage.getItem("token");

  const ownerId =
    typeof issue?.repositoryOwner === "object"
      ? issue?.repositoryOwner?._id
      : issue?.repositoryOwner;

  const isOwner =
    ownerId && currentUserId && ownerId.toString() === currentUserId.toString();

  useEffect(() => {
    const fetchIssue = async () => {
      if (!token) {
        setError("Please log in to view this issue.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const response = await axios.get(
          `${import.meta.env.VITE_API_URL}/issue/${id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        setIssue(response.data);
      } catch (err) {
        console.error("Error fetching issue:", err);

        setError(
          err.response?.data?.message ||
            "Unable to load this issue. Please try again.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchIssue();
  }, [id, token]);

  const goToRepository = () => {
    if (issue?.repository) {
      navigate(`/repo/${issue.repository}`);
    }
  };

  const handleDelete = async () => {
    if (!isOwner) return;

    const confirmed = window.confirm(
      "Are you sure you want to permanently delete this issue?",
    );

    if (!confirmed) return;

    try {
      await axios.delete(`${import.meta.env.VITE_API_URL}/issue/delete/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      navigate(`/repo/${issue.repository}`, {
        replace: true,
      });
    } catch (err) {
      console.error("Error deleting issue:", err);

      alert(err.response?.data?.message || "Unable to delete this issue.");
    }
  };

  if (loading) {
    return (
      <div className="issue-details-page">
        <Navbar showSearchBox={false} />

        <div className="issue-details-loading">
          <div className="issue-loader"></div>
          <h3>Loading issue...</h3>
          <p>Preparing issue details for you.</p>
        </div>
      </div>
    );
  }

  if (error || !issue) {
    return (
      <div className="issue-details-page">
        <Navbar showSearchBox={false} />

        <div className="issue-details-error">
          <div className="issue-error-icon">!</div>
          <h2>Issue unavailable</h2>
          <p>{error || "We couldn't find this issue."}</p>

          <button type="button" onClick={() => navigate("/dashboard")}>
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const isClosed = issue.status === "closed";

  return (
    <div className="issue-details-page">
      <Navbar showSearchBox={false} />

      <main className="issue-details-container">
        {/* Breadcrumb */}
        <div className="issue-breadcrumb">
          <button type="button" onClick={goToRepository}>
            Repositories
          </button>

          <span>/</span>

          <button type="button" onClick={goToRepository}>
            {issue.repositoryName || "Repository"}
          </button>

          <span>/</span>
          <span className="breadcrumb-current">Issue #{id.slice(-6)}</span>
        </div>

        {/* Main Header */}
        <section className="issue-details-header">
          <div className="issue-details-title-area">
            <div className="issue-details-title-row">
              <h1>{issue.title}</h1>
            </div>

            <div className="issue-details-meta">
              <span
                className={`issue-status-pill ${isClosed ? "closed" : "open"}`}
              >
                <span className="status-indicator"></span>
                {isClosed ? "Closed" : "Open"}
              </span>

              <span>
                Issue <strong>#{id.slice(-6)}</strong>
              </span>

              <span className="meta-separator">·</span>

              <span>
                in <strong>{issue.repositoryName || "Repository"}</strong>
              </span>

              {isOwner && (
                <button
                  type="button"
                  className="issue-edit-button"
                  onClick={() => navigate(`/issue/${id}/edit`)}
                >
                  ✎ Edit issue
                </button>
              )}

              {isOwner && (
                <DeleteIssueButton
                  issueId={issue._id}
                  repositoryId={issue.repository}
                />
              )}
            </div>
          </div>

          <button
            type="button"
            className="issue-back-button"
            onClick={goToRepository}
          >
            <span>←</span>
            Back to repository
          </button>
        </section>

        {/* Content Layout */}
        <div className="issue-details-layout">
          {/* Description */}
          <section className="issue-description-card">
            <div className="issue-card-header">
              <div>
                <span className="issue-card-label">ISSUE DESCRIPTION</span>
                <h2>Details</h2>
              </div>

              <span className="issue-markdown-label">TEXT</span>
            </div>

            <div className="issue-description-content">{issue.description}</div>
          </section>

          {/* Sidebar */}
          <aside className="issue-details-sidebar">
            {/* Status Card */}
            <section className="issue-sidebar-card">
              <h3>Status</h3>

              <div
                className={`issue-sidebar-status ${isClosed ? "closed" : "open"}`}
              >
                <span className="status-indicator"></span>
                {isClosed ? "Closed issue" : "Open issue"}
              </div>

              <p>
                {isClosed
                  ? "This issue has been marked as closed."
                  : "This issue is currently open and needs attention."}
              </p>
            </section>

            {/* Repository Card */}
            <section className="issue-sidebar-card">
              <h3>Repository</h3>

              <button
                type="button"
                className="issue-repository-link"
                onClick={goToRepository}
              >
                <span className="repository-icon">⌘</span>

                <span>
                  <strong>{issue.repositoryName || "Repository"}</strong>
                  <small>View repository</small>
                </span>

                <span className="repository-arrow">↗</span>
              </button>
            </section>

            {/* Permissions Card */}
            <section className="issue-sidebar-card">
              <h3>Permissions</h3>

              <div className="issue-permission-row">
                <span className="permission-icon">✓</span>

                <div>
                  <strong>View issue</strong>
                  <small>Available to authorized users</small>
                </div>
              </div>

              <div className="issue-permission-row">
                <span className="permission-icon">{isOwner ? "✓" : "–"}</span>

                <div>
                  <strong>Manage issue</strong>
                  <small>
                    {isOwner
                      ? "You own this repository"
                      : "Only the repository owner can manage issues"}
                  </small>
                </div>
              </div>

              {isOwner && (
                <div className="issue-owner-note">
                  You are the repository owner. You can manage this issue.
                </div>
              )}
            </section>
          </aside>
        </div>

        {/* Footer */}
        <footer className="issue-details-footer">
          <span className="issue-footer-brand">ORBIT</span>
          <span>Build. Collaborate. Ship.</span>
        </footer>
      </main>
    </div>
  );
}
