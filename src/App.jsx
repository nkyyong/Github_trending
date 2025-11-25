import React, { useEffect, useState } from "react";

export default function App() {
  const [repos, setRepos] = useState([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [totalCount, setTotalCount] = useState(0);
  const [error, setError] = useState("");

  const fetchRepos = async () => {
    setLoading(true);
    setError("");

    const date = new Date();
    date.setDate(date.getDate() - 10);
    const formattedDate = date.toISOString().split("T")[0];

    const url = `https://api.github.com/search/repositories?q=created:>${formattedDate}&sort=stars&order=desc&page=${page}&per_page=10`;

    const response = await fetch(url, {
      headers: { Accept: "application/vnd.github+json" }
    });

    const data = await response.json();

    if (response.status !== 200 || !data.items) {
      setRepos([]);
      setTotalCount(0);
      setError("GitHub API rate limit exceeded. Try again later.");
      setLoading(false);
      return;
    }

    setRepos(data.items);
    setTotalCount(data.total_count);
    setLoading(false);
  };

  useEffect(() => {
    fetchRepos();
  }, [page]);

  const totalPages = Math.ceil(totalCount / 10);

  return (
    <div className="min-vh-100 bg-white d-flex flex-column align-items-center py-5">

      <h1 className="fw-bold mb-4 text-center">
        GitHub Trending Repos
      </h1>

      {error && <p className="text-danger mb-4 text-center">{error}</p>}

      <div className="container d-flex flex-column align-items-center">
        <div className="col-12 col-md-8 col-lg-6">

          {!loading && repos.length === 0 && !error && (
            <p className="text-center text-secondary">No results found.</p>
          )}

          {repos.map((repo) => (
            <div key={repo.id} className="card shadow-sm mb-4">
              <div className="card-body d-flex align-items-center">

                <img
                  src={repo.owner.avatar_url}
                  alt="avatar"
                  className="rounded-circle me-3"
                  width="70"
                  height="70"
                />

                <div>
                  <h5 className="card-title text-primary mb-1">
                    {repo.name}
                  </h5>

                  <p className="card-text text-muted mb-2" style={{ fontSize: "0.9rem" }}>
                    {repo.description || "No description available."}
                  </p>

                  <div className="d-flex gap-4 text-secondary" style={{ fontSize: "0.9rem" }}>
                    <span>⭐ {repo.stargazers_count}</span>
                    <span>👤 {repo.owner.login}</span>
                  </div>
                </div>

              </div>
            </div>
          ))}

          {loading && <p className="text-center text-secondary">Loading…</p>}

          {!loading && repos.length > 0 && (
            <div className="d-flex justify-content-center align-items-center mt-4 gap-3">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="btn btn-secondary"
              >
                Previous
              </button>

              <span className="fw-semibold">Page {page}</span>

              <button
                onClick={() => setPage((p) => p + 1)}
                disabled={page >= totalPages}
                className="btn btn-secondary"
              >
                Next
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
