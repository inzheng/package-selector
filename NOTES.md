# NOTES

## Answers

### Assumptions

- I treated `selectedDocuments: null` as "no saved selection yet", so the default state is all eligible documents selected.
- Shared documents are included in both buyer and seller packages.
- Required documents are enforced in both the UI and the API.
- I used an in-memory `Map` for persistence, which works across page reloads as long as the server is still running.
- The generate step is simulated with `alert` and `console.log`, as allowed in the prompt.

### What I would improve with more time

I have those three improvement: 
1. Add integration tests for the API routes and UI interaction tests for the our flow.
2. Add some toast feedback after save and improve the generate flow so we do not need to use  `alert` that is more readable.
3. Add client abstractions so fetch logic and validation contracts are easier to reuse if the feature grows.

### How long I actually spent

- About 8 hours.
