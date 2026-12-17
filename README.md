# Trending GitHub repositories

A React app that lists the most-starred GitHub repositories created in the last 30 days. Scroll down to load more.

Built as the Gemography frontend coding challenge.

## Run it

```bash
npm install
npm start     # http://localhost:3000
npm test      # runs the test suite once with CI=true, otherwise in watch mode
```

## Structure

| File | Role |
|------|------|
| `src/api.js` | Builds the GitHub search query and calls it. Turns any non-2xx response into an error with a readable message. Works out whether more pages exist. |
| `src/useInfiniteRepos.js` | Hook that holds the list, the loading and error state, and the page counter. `loadMore()` is safe to call repeatedly. |
| `src/App.js` | Renders the list and an `IntersectionObserver` sentinel that calls `loadMore()` when it nears the viewport. |
| `src/RepoItem.js` | One row: avatar, name, description, stars, issues, and "submitted N days ago by owner". |
| `src/App.test.js` | Rendering and the rate-limit and retry path, with `fetch` mocked. |

## Decisions

- **IntersectionObserver instead of a scroll listener.** It doesn't fire on every scroll event or read layout, and it needs no throttling. The same sentinel also triggers the first load.
- **Synchronous guards in refs.** `busy` and `done` are refs rather than state, so two triggers arriving close together can't fetch the same page twice.
- **The page counter only advances on success.** A failed page is retried, never skipped.
- **Rate limits.** Without a login, the GitHub search API allows about 10 requests per minute. A 403 or 429 response shows a message and a Retry button, and the list already loaded stays on screen.
- **The 1,000-result cap.** GitHub search never returns more than 1,000 results. Loading stops at `min(total_count, 1000)` with an end-of-list message, instead of making requests that return 422.
- **"Submitted N days ago"** is based on `created_at`, which matches the search filter.
- **No extra dependencies.** It uses `fetch`, hooks and CSS only. The list is a semantic `<ul>`, and the layout stacks on narrow screens.
