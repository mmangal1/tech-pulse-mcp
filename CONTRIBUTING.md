# Contributing to Tech Pulse MCP

Thanks for your interest in contributing! Here's how to get started.

## Development Setup

1. Fork and clone the repo
2. Install dependencies: `npm install`
3. Run the tests: `npm test`
4. Run the type checker: `npm run typecheck`

## Making Changes

1. Create a feature branch: `git checkout -b my-feature`
2. Make your changes
3. Add or update tests as needed
4. Ensure all checks pass:
   ```bash
   npm run typecheck
   npm run lint
   npm test
   ```
5. Commit with a clear message
6. Open a pull request

## Adding a New RSS Feed

Edit `src/feeds.ts` and add a new entry to `DEFAULT_FEEDS`:

```typescript
{
  url: "https://example.com/rss",
  name: "Example Source",
  authority: 0.75,  // 0-1 scale
}
```

## Code Style

- TypeScript strict mode
- ESLint for linting
- Prefer explicit types over `any`
- Write tests for new functionality

## Reporting Issues

Open a GitHub issue with:
- A clear title and description
- Steps to reproduce (if applicable)
- Expected vs. actual behavior
