# From requirement to automation

1. Open the app and check the mode badge. **AI** uses the configured provider. **Local templates** runs on the server without external calls.
2. Choose **Try example** or enter a user story and one testable acceptance rule per line. Include preconditions, limits, error behavior and API details when known. Use synthetic data.
3. Select **Generate test cases**. Local mode creates five cases per nonblank line for the first eight lines. It uses the first 150 characters of the story and 320 per rule. Split long requirements. AI can return 5–40 cases.
4. Expand a case for steps and expected behavior. Review **Smoke** for essential paths, **Sanity** for focused checks and **Regression** for wider risks. Compare boundary values against the original requirement. Check proposed status codes and endpoints against the API contract.
5. Download CSV or Excel for review, Markdown for a ticket or Playwright TS for automation. Downloads include all cases regardless of filter.
6. Copy the .spec.ts file into the target application's Playwright suite. Replace TODO comments with application-specific fixtures, actions, locators and assertions. Add expect to the import when needed. Change each completed test.fixme to test. Run against a disposable test environment with `npx playwright test`.
7. Open **History** to restore the original inputs and files. Editing clears the preview. Generating again saves a separate entry. Clearing the form leaves saved records intact.

## Troubleshooting

If the button is disabled, check that the trimmed story has at least five characters and the criteria at least three. For a provider error, check the server key, model, base URL and JSON response support. For storage errors, check free space and permissions on the database directory. Ask the workspace operator to manage retention. There is no automatic expiry.
