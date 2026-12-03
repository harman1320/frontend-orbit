import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";

import "./DeleteIssueButton.css";

export default function DeleteIssueButton({ issueId, repositoryId }) {
  const navigate = useNavigate();

  const [showModal, setShowModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      toast.error("Please log in to continue.");
      navigate("/auth");
      return;
    }

    try {
      setDeleting(true);

      await axios.delete(
        `${import.meta.env.VITE_API_URL}/issue/delete/${issueId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      toast.success("Issue deleted successfully!");

      setShowModal(false);
      navigate(`/repo/${repositoryId}`);
    } catch (err) {
      console.error("Error deleting issue:", err);

      toast.error(err.response?.data?.message || "Unable to delete issue.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <button
        type="button"
        className="delete-issue-trigger"
        onClick={() => setShowModal(true)}
      >
        <span aria-hidden="true">⌫</span>
        Delete issue
      </button>

      {showModal && (
        <div
          className="delete-issue-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !deleting) {
              setShowModal(false);
            }
          }}
        >
          <div
            className="delete-issue-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-issue-title"
          >
            <div className="delete-issue-icon">!</div>

            <h2 id="delete-issue-title">Delete this issue?</h2>

            <p>
              This action will permanently delete this issue. You won't be able
              to recover it later.
            </p>

            <div className="delete-issue-warning">
              <strong>Warning</strong>
              <span>
                The issue and its repository reference will be removed.
              </span>
            </div>

            <div className="delete-issue-modal-actions">
              <button
                type="button"
                className="delete-issue-cancel"
                onClick={() => setShowModal(false)}
                disabled={deleting}
              >
                Cancel
              </button>

              <button
                type="button"
                className="delete-issue-confirm"
                onClick={handleDelete}
                disabled={deleting}
              >
                {deleting ? "Deleting..." : "Yes, delete issue"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
