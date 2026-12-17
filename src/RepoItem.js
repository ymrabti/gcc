const DAY = 24 * 60 * 60 * 1000;

export default function RepoItem({ repo, now = Date.now() }) {
    const { name, html_url, description, stargazers_count, open_issues_count, created_at, owner } = repo;
    const days = Math.floor((now - new Date(created_at)) / DAY);

    return (
        <li className="itemRepo">
            <a href={owner.html_url} target="_blank" rel="noreferrer">
                <img src={owner.avatar_url} className="imageUser" alt={`${owner.login}'s avatar`} />
            </a>
            <div>
                <a className="reponame" href={html_url} target="_blank" rel="noreferrer">{name}</a>
                {description && <p className="repodesc">{description}</p>}
                <div className="repouser">
                    <span className="boxed">Stars: {stargazers_count}</span>
                    <span className="boxed">Issues: {open_issues_count}</span>
                    Submitted {days} {days === 1 ? 'day' : 'days'} ago by{' '}
                    <a href={owner.html_url} target="_blank" rel="noreferrer">{owner.login}</a>
                </div>
            </div>
        </li>
    );
}
