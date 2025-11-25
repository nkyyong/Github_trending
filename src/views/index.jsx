import React, { useEffect, useState, useRef, useCallback } from "react";


export default function GithubReposApp() {
const [repos, setRepos] = useState([]);
const [page, setPage] = useState(1);
const [loading, setLoading] = useState(false);
const [hasMore, setHasMore] = useState(true);
const loader = useRef(null);


const fetchRepos = useCallback(async () => {
if (loading) return;
setLoading(true);


const date = new Date();
date.setDate(date.getDate() - 10);
const formattedDate = date.toISOString().split("T")[0];


const response = await fetch(
`https://api.github.com/search/repositories?q=created:>${formattedDate}&sort=stars&order=desc&page=${page}&per_page=20`
);
const data = await response.json();


if (data.items) {
setRepos((prev) => [...prev, ...data.items]);
setHasMore(data.items.length > 0);
}


setLoading(false);
}, [page, loading]);


useEffect(() => {
fetchRepos();
}, [fetchRepos]);


const handleObserver = useCallback((entries) => {
const target = entries[0];
if (target.isIntersecting && hasMore && !loading) {
setPage((prev) => prev + 1);
}
}, [hasMore, loading]);


useEffect(() => {
const observer = new IntersectionObserver(handleObserver, {
root: null,
rootMargin: "20px",
threshold: 1.0,
});


if (loader.current) {
observer.observe(loader.current);
}


return () => {
if (loader.current) observer.unobserve(loader.current);
};
}, [handleObserver]);


return (
<div className="min-h-screen bg-gray-100 p-6 flex flex-col items-center">
<h1 className="text-3xl font-bold mb-6">Most Starred GitHub Repos (Last 10 Days)</h1>
<div className="w-full max-w-3xl space-y-4">
{repos.map((repo) => (
<div
key={repo.id}
className="bg-white shadow rounded-2xl p-4 flex gap-4 items-center hover:shadow-lg transition"
>
<img
src={repo.owner.avatar_url}
alt="avatar"
className="w-16 h-16 rounded-full"
/>
<div className="flex-1">
<h2 className="text-xl font-semibold text-blue-600">{repo.name}</h2>
<p className="text-gray-700 text-sm mb-2">{repo.description}</p>
<div className="text-gray-600 text-sm flex gap-4">
<span>⭐ {repo.stargazers_count}</span>
<span>👤 {repo.owner.login}</span>
</div>
</div>
</div>
))}


{loading && <p className="text-center text-gray-600">Loading...</p>}


<div ref={loader} className="h-10"></div>
</div>
</div>
);
}