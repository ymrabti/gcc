import { useEffect, useRef, useState } from 'react';
import useInfiniteRepos from './useInfiniteRepos';
import RepoItem from './RepoItem';
import { thirtyDaysAgo, fetchAppStars, APP_REPO } from './api';

const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });
const since = new Date(thirtyDaysAgo()).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });

// A figure that replays a small rise each time its value changes (keyed remount).
const Tick = ({ value }) => <span key={value} className="tick">{value}</span>;

// Link to this app's repo. The star count only shows once it reaches 100.
function StarLink() {
    const [stars, setStars] = useState(null);
    useEffect(() => { fetchAppStars().then(setStars); }, []);
    const showCount = stars >= 100;

    return (
        <a
            className="star-link"
            href={`https://github.com/${APP_REPO}`}
            target="_blank"
            rel="noreferrer"
            aria-label={`Star ${APP_REPO} on GitHub${showCount ? `, ${stars.toLocaleString('en-US')} stars` : ''}`}
        >
            <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
            </svg>
            <span className="star-label">Star</span>
            {showCount && <span className="star-count">{compact.format(stars)}</span>}
        </a>
    );
}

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
                    <StarLink />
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
