# Profile metrics

- The dashboard uses GitHub GraphQL data, not fabricated scores. Public repository count includes forks; stars and primary language counts exclude forks. Language bars count repositories, not lines of code.
- Commits, pull requests, reviews, issues, contribution heatmap and streaks refer to the default past-year contribution collection visible to the GitHub API. They are not lifetime totals. Merged public pull requests use GitHub search and may be indexed with a delay.
- The GitHub Actions workflow runs roughly every six hours and on relevant main changes; it publishes only dashboard.svg to profile-metrics. It uses the repository-scoped GitHub token, no personal token required. If any request fails, the last snapshot is preserved. Check the workflow status badge.
- The external Komarev image counts requests/page hits from when counting begins; it is not a unique visitor counter. GitHub proxies/caches images. No visitor identity is available.
- The existing contribution animation remains on its own output branch. No automated updates to main.
- To trigger an immediate refresh after merging, use Actions → Refresh profile dashboard → Run workflow.

- The recent activity panel shows up to eight public pull requests ordered by latest update; it is not an exhaustive event feed. The displayed state is current as of refresh.

- The minimal README uses a clickable PR list and theme-aware stats/streak SVGs. After merge, the scheduled workflow also commits only the generated activity block to main when it changes. A non-fast-forward push fails rather than overwriting other edits.
