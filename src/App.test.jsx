import { act, render, screen, fireEvent } from '@testing-library/react';
import App from './App';

const repo = {
    id: 1,
    name: 'cool-repo',
    html_url: 'https://github.com/alice/cool-repo',
    description: 'Does cool things',
    stargazers_count: 42,
    open_issues_count: 3,
    created_at: new Date(Date.now() - 5 * 864e5).toISOString(),
    owner: { login: 'alice', avatar_url: 'a.png', html_url: 'https://github.com/alice' },
};
const reply = (status, body) => Promise.resolve({ ok: status < 300, status, json: () => Promise.resolve(body) });
// Route by URL: `search` answers the repo search, everything else is the app-repo star count.
const mockFetch = (search, stars = 42) =>
    vi.fn(url => (url.includes('/search/') ? search(url) : reply(200, { stargazers_count: stars })));

let triggerScroll;
beforeEach(() => {
    // jsdom has no IntersectionObserver: report "visible" on observe, and let tests re-trigger it.
    window.IntersectionObserver = class {
        constructor(cb) { triggerScroll = () => cb([{ isIntersecting: true }]); }
        observe() { triggerScroll(); }
        disconnect() {}
    };
});

test('renders a repo with its stats, owner and created-at age', async () => {
    global.fetch = mockFetch(() => reply(200, { items: [repo], total_count: 1 }));
    render(<App />);

    expect(await screen.findByText('cool-repo')).toBeInTheDocument();
    expect(screen.getByText('42 stars')).toBeInTheDocument();
    expect(screen.getByText('3 issues')).toBeInTheDocument();
    expect(screen.getByText(/Created 5 days ago by/)).toBeInTheDocument();
    expect(screen.getByAltText("alice's avatar").closest('a')).toHaveAttribute('href', 'https://github.com/alice');
    expect(screen.getByText('repos').nextSibling).toHaveTextContent('1'); // live header count
    expect(await screen.findByText(/That's everything for this month/)).toBeInTheDocument(); // total_count reached: no more pages
    expect(screen.getByRole('link', { name: 'Star ymrabti/gcc on GitHub' })).toBeInTheDocument(); // 42 stars: count hidden
});

test('rate limit shows an error instead of crashing, and retry loads the same page', async () => {
    const search = vi.fn()
        .mockReturnValueOnce(reply(200, { items: [repo], total_count: 500 }))
        .mockReturnValueOnce(reply(403, { message: 'API rate limit exceeded' }))
        .mockReturnValueOnce(reply(200, { items: [{ ...repo, id: 2, name: 'second-repo' }], total_count: 500 }));
    global.fetch = mockFetch(search);
    render(<App />);
    await screen.findByText('cool-repo');

    act(() => { triggerScroll(); });
    expect(await screen.findByText(/rate limit kicked in/)).toBeInTheDocument();
    expect(screen.getByText('cool-repo')).toBeInTheDocument(); // list survived

    fireEvent.click(screen.getByText('Try again'));
    expect(await screen.findByText('second-repo')).toBeInTheDocument();
    expect(search.mock.calls[1][0]).toContain('page=2');
    expect(search.mock.calls[2][0]).toContain('page=2'); // failed page retried, not skipped
});

test('app repo star count shows once it reaches 100', async () => {
    global.fetch = mockFetch(() => reply(200, { items: [repo], total_count: 1 }), 1500);
    render(<App />);
    const link = await screen.findByRole('link', { name: 'Star ymrabti/gcc on GitHub, 1,500 stars' });
    expect(link).toHaveAttribute('href', 'https://github.com/ymrabti/gcc');
    expect(link).toHaveTextContent('1.5K');
});
