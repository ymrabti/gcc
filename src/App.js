import { useEffect, useRef } from 'react';
import useInfiniteRepos from './useInfiniteRepos';
import RepoItem from './RepoItem';

export default function App() {
    const { repos, loading, error, hasMore, loadMore } = useInfiniteRepos();
    const sentinel = useRef(null);

    // Load the next page when the bottom sentinel comes within 400px of the viewport.
    // This also triggers the first load, since the sentinel is visible on an empty list.
    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => entry.isIntersecting && loadMore(),
            { rootMargin: '400px' }
        );
        observer.observe(sentinel.current);
        return () => observer.disconnect();
    }, [loadMore]);

    return (
        <main>
            <ul className="repoList">
                {repos.map(repo => <RepoItem key={repo.id} repo={repo} />)}
            </ul>
            <div ref={sentinel} className="status" aria-live="polite">
                {loading && 'Loading…'}
                {error && (
                    <span className="error">
                        {error} <button onClick={loadMore}>Retry</button>
                    </span>
                )}
                {!hasMore && "That's every repository GitHub returns for this search."}
            </div>
        </main>
    );
}
