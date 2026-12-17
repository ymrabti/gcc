const DAY = 24 * 60 * 60 * 1000;
const fmt = n => n.toLocaleString('en-US');

const StarIcon = () => (
    <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 3.5l2.6 5.3 5.9.9-4.25 4.1 1 5.85L12 16.9l-5.25 2.75 1-5.85L3.5 9.7l5.9-.9z" />
    </svg>
);
const IssueIcon = () => (
    <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="8.5" />
        <circle cx="12" cy="12" r="1.5" />
    </svg>
);

export default function RepoItem({ repo, rank, now = Date.now() }) {
    const { name, html_url, description, stargazers_count, open_issues_count, created_at, owner } = repo;
    const days = Math.floor((now - new Date(created_at)) / DAY);
    const age = days < 1 ? 'today' : `${days} ${days === 1 ? 'day' : 'days'} ago`;

    return (
        <li className="repo">
            <span className="repo-rank">{rank}</span>
            <a className="repo-avatar" href={owner.html_url} target="_blank" rel="noreferrer">
                <img src={owner.avatar_url} alt={`${owner.login}'s avatar`} width="48" height="48" loading="lazy" />
            </a>
            <div className="repo-body">
                <h2 className="repo-title">
                    <a href={html_url} target="_blank" rel="noreferrer">
                        <span className="repo-owner">{owner.login} / </span>
                        <span>{name}</span>
                    </a>
                </h2>
                {description && <p className="repo-desc">{description}</p>}
                <p className="repo-meta">
                    <span className="stat stat-stars"><StarIcon />{fmt(stargazers_count)} stars</span>
                    <span className="stat"><IssueIcon />{fmt(open_issues_count)} issues</span>
                    <span className="repo-age">
                        Created {age} by{' '}
                        <a href={owner.html_url} target="_blank" rel="noreferrer">{owner.login}</a>
                    </span>
                </p>
            </div>
        </li>
    );
}
