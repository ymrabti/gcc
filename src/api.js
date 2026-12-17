export const PER_PAGE = 30;
const MAX_RESULTS = 1000; // GitHub search never returns more than 1000 results
const DAY = 24 * 60 * 60 * 1000;

export const thirtyDaysAgo = (now = Date.now()) =>
    new Date(now - 30 * DAY).toISOString().slice(0, 10);

// Resolves to { items, hasMore }; rejects with a readable message on any non-2xx.
export async function fetchRepos(page, since = thirtyDaysAgo()) {
    const url = `https://api.github.com/search/repositories?q=created:>${since}&sort=stars&order=desc&per_page=${PER_PAGE}&page=${page}`;
    const res = await fetch(url);
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
        throw new Error(res.status === 403 || res.status === 429
            ? "GitHub's rate limit kicked in. Give it a minute, then try again."
            : `GitHub couldn't send the next page (${body.message || res.status}). Try again in a moment.`);
    }
    return {
        items: body.items,
        hasMore: page * PER_PAGE < Math.min(body.total_count, MAX_RESULTS),
    };
}
