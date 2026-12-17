import { useEffect, useRef } from 'react';
import useInfiniteRepos from './useInfiniteRepos';
import RepoItem from './RepoItem';
import { thirtyDaysAgo } from './api';

const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });
const since = new Date(thirtyDaysAgo()).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });

// A figure that replays a small rise each time its value changes (keyed remount).
const Tick = ({ value }) => <span key={value} className="tick">{value}</span>;

const SkeletonRows = () => (
    <ul className="repo-list" aria-hidden="true">
        {[0, 1, 2].map(i => (
            <li key={i} className="repo repo-skeleton">
                <span className="repo-rank" />
                <span className="sk sk-avatar" />
                <div className="repo-body">
                    <span className="sk sk-title" />
                    <span className="sk sk-line" />
                    <span className="sk sk-meta" />
                </div>
            </li>
        ))}
    </ul>
);

export default function App() {
    const { repos, loading, error, hasMore, loadMore } = useInfiniteRepos();
    const sentinel = useRef(null);
    const totalStars = repos.reduce((sum, r) => sum + r.stargazers_count, 0);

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
        <>
            <header className="bar">
                <div className="bar-row">
                    <span className="wordmark">trending<span className="wordmark-dot">.</span></span>
                    <div className="live">
                        <span className={`live-dot${loading ? ' is-loading' : ''}`} aria-hidden="true" />
                        <dl aria-label="Loaded so far">
                            <div><dt>repos</dt><dd><Tick value={repos.length} /></dd></div>
                            <div><dt>stars</dt><dd><Tick value={compact.format(totalStars)} /></dd></div>
                            <div className="live-since"><dt>since</dt><dd>{since}</dd></div>
                        </dl>
                    </div>
                </div>
            </header>

            <main className="page">
                <section className="intro">
                    <h1>New on GitHub, ranked by stars</h1>
                    <p>Repositories created since {since} that people are starring the most. Scroll and we'll keep fetching.</p>
                </section>

                <ol className="repo-list">
                    {repos.map((repo, i) => <RepoItem key={repo.id} repo={repo} rank={i + 1} />)}
                </ol>

                {loading && <SkeletonRows />}

                <div ref={sentinel} className="status" aria-live="polite">
                    {loading && <span className="visually-hidden">Loading more repositories</span>}
                    {error && (
                        <div className="notice notice-error" role="alert">
                            <p>{error}</p>
                            <button type="button" className="btn" onClick={loadMore}>Try again</button>
                        </div>
                    )}
                    {hasMore && !loading && !error && repos.length > 0 && (
                        <button type="button" className="btn btn-quiet" onClick={loadMore}>Load more</button>
                    )}
                    {!hasMore && (
                        <p className="notice">
                            {repos.length
                                ? `That's everything for this month: all ${repos.length} repos. Check back tomorrow for new arrivals.`
                                : 'No starred repos created this month yet. Check back tomorrow.'}
                        </p>
                    )}
                </div>
            </main>
        </>
    );
}
