import { useCallback, useRef, useState } from 'react';
import { fetchRepos } from './api';

export default function useInfiniteRepos() {
    const [repos, setRepos] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [hasMore, setHasMore] = useState(true);
    // Refs, not state: guards must be synchronous so two scroll triggers can't fetch the same page.
    const page = useRef(1);
    const busy = useRef(false);
    const done = useRef(false);

    const loadMore = useCallback(async () => {
        if (busy.current || done.current) return;
        busy.current = true;
        setLoading(true);
        setError(null);
        try {
            const { items, hasMore } = await fetchRepos(page.current);
            setRepos(prev => prev.concat(items));
            page.current += 1; // only advance on success, so a failed page is retried, not skipped
            done.current = !hasMore;
            setHasMore(hasMore);
        } catch (e) {
            setError(e.message);
        } finally {
            busy.current = false;
            setLoading(false);
        }
    }, []);

    return { repos, loading, error, hasMore, loadMore };
}
