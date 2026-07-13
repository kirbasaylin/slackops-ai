# SlackOps AI Recording Checklist

Use this checklist for the final Devpost video and screenshots. Complete one uninterrupted rehearsal before recording.

## Slack Workspace and App Preparation

- [ ] Use a dedicated demo workspace with no customer, employer, or personal data.
- [ ] Confirm the Slack app is installed and named `SlackOps AI`.
- [ ] Confirm Socket Mode, interactivity, and event subscriptions are enabled.
- [ ] Confirm `/slackops` is registered and available in the demo channel.
- [ ] Confirm the app has `app_mentions:read`, `chat:write`, `commands`, `channels:history`, `groups:history`, `im:history`, and `mpim:history` scopes.
- [ ] Use or rename the demo channel to `#eng-platform`, matching the implemented channel argument.
- [ ] Seed the visible channel with only the AeroTech Robotics demo conversation from `data/slack/engineering-channel.json`.
- [ ] Test the four exact inputs in `THREE_MINUTE_DEMO_SCRIPT.md` once before recording.
- [ ] Keep the app invited to `#eng-platform` and verify it can post threaded replies.
- [ ] Do not imply that the app reads live Slack history for analysis. The MVP tools analyze the repository's mock Slack fixture.

## Browser Tabs and Windows to Open

- [ ] Slack workspace open directly to `#eng-platform`.
- [ ] `architecture.png` open full-size in a browser tab.
- [ ] `screenshots/question-answer.svg` open as the Q&A backup.
- [ ] `screenshots/blockers.svg` open as the blocker backup.
- [ ] `screenshots/channel-summary.svg` open as the summary backup.
- [ ] `screenshots/workflow-agent.svg` open as the workflow backup.
- [ ] `http://localhost:8787` open as proof that the local backend is healthy.
- [ ] A prepared terminal or API client with the fallback requests ready, but with secrets and unrelated history hidden.
- [ ] Close unrelated tabs, bookmarks panels, download bars, and developer tools.

## Test Data to Reset

- [ ] Restart `npm run dev` immediately before the final rehearsal so the in-memory task list begins empty.
- [ ] Confirm document ingestion reports 11 chunks in `data/vector-store.json`.
- [ ] Remove previous SlackOps AI demo replies from `#eng-platform` or record in a clean duplicate demo channel.
- [ ] Ensure the AeroTech Robotics source messages remain in chronological order.
- [ ] Confirm the exact ownership lines are visible in the fixture: Maya owns patch behavior, Elena owns validation execution, and the validation sign-off owner is unresolved.
- [ ] Run the owner workflow only once during the final take so the proposed task is `SO-0001` if its ID is shown.
- [ ] Keep `OPENAI_API_KEY` empty for the most deterministic recording unless the configured model path has already passed a full rehearsal.

## Credentials to Verify

- [ ] `SLACK_BOT_TOKEN` is set locally and begins with the expected Slack bot-token prefix.
- [ ] `SLACK_SIGNING_SECRET` is set locally.
- [ ] `SLACK_APP_TOKEN` is set locally and Socket Mode connects successfully.
- [ ] `.env` is present locally and is not displayed during recording.
- [ ] `OPENAI_API_KEY` is optional. If present, verify the configured model is available before recording.
- [ ] `BACKEND_PORT=8787` is free before startup.
- [ ] Run `npm run dev` and wait for both `Backend ready` and the Slack Bolt startup confirmation.
- [ ] Never paste, reveal, or hover over credentials on screen.

## Notification and Privacy Precautions

- [ ] Enable operating-system Do Not Disturb or Focus mode.
- [ ] Pause Slack notifications in every workspace, including the demo workspace.
- [ ] Disable message previews in system notifications.
- [ ] Close email, calendar, password manager, cloud-drive, and personal messaging applications.
- [ ] Hide the bookmarks bar and browser profile details if they contain personal information.
- [ ] Clear terminal scrollback or use a fresh terminal containing only startup and fallback commands.
- [ ] Confirm no `.env`, token, username, home-directory path, or unrelated repository is visible.
- [ ] Use only fictional AeroTech Robotics names and content in the recorded workspace.
- [ ] Turn off camera and microphone monitoring overlays that cover Slack content.

## Screen Resolution and Zoom

- [ ] Record at 1920 x 1080 resolution in 16:9.
- [ ] Use 100% operating-system display scaling when practical.
- [ ] Set Slack or browser zoom to 90% or 100%, whichever keeps the response readable without clipping.
- [ ] Collapse Slack sidebars that expose unrelated channels, but keep `#eng-platform` and the SlackOps AI identity visible.
- [ ] Keep the Slack message column wide enough to show Block Kit fields and source titles without awkward wrapping.
- [ ] Increase terminal font size to at least 16 px for any fallback shown on video.
- [ ] Test that `architecture.png` fills the frame and remains legible at recording resolution.
- [ ] Keep the pointer movement slow and intentional. Do not use rapid zooming while narrating.

## Exact Screenshots to Capture

- [ ] **01-question-answer.png:** Slack channel and thread showing the exact motor-controller question, `Agent Activity`, `search_documents()`, the grounded answer, confidence, and at least two citations.
- [ ] **02-blockers.png:** `/slackops blockers` input and result showing tool names, the high-severity firmware validation ownership blocker, owner signal, suggested next step, and action buttons.
- [ ] **03-channel-summary.png:** `/slackops summarize` input and response showing Agent Activity plus Decisions, Unresolved Questions, Assigned Tasks, and Deadlines.
- [ ] **04-workflow-agent.png:** The exact natural-language ownership prompt and workflow response showing `search_slack_history()`, `create_task()`, likely owner, proposed task fields, confidence, and both action buttons.
- [ ] **05-architecture.png:** Clean capture of the supplied `architecture.png` with all major labels readable.
- [ ] **06-local-fallback.png:** Optional proof image showing `http://localhost:8787` and the safe activity metadata, with no terminal paths or credentials visible.
- [ ] Crop screenshots consistently to 16:9 or the Devpost gallery ratio selected for submission.
- [ ] Replace the SVG placeholders only after all PNG captures have been reviewed for readability and privacy.

## Final Video Review

- [ ] Total duration is 2:50 or less.
- [ ] The problem and value are understandable within the first 20 seconds.
- [ ] The exact engineering question is readable before it is sent.
- [ ] At least one loading state appears briefly without creating dead air.
- [ ] MCP is named aloud and at least two visible MCP tool names are legible.
- [ ] Q&A citations, excerpts, and confidence are readable at normal playback size.
- [ ] The blocker flow visibly shows severity, owner evidence, and a next step.
- [ ] The summary visibly includes decisions, unresolved questions, assignments, and deadlines.
- [ ] The workflow is described as a local proposed task, not an external Jira or Linear action.
- [ ] No claim suggests Slack Real-Time Search API is implemented.
- [ ] No claim suggests Marketplace approval, production deployment, or customer usage.
- [ ] No credentials, personal data, notifications, or unrelated content appear in any frame.
- [ ] Audio is clear, evenly paced, and free of keyboard noise over narration.
- [ ] Cursor movement supports the narration and never obscures key text.
- [ ] There are no loading failures, duplicate posts, clipped blocks, or visible error messages.
- [ ] The final architecture view remains on screen long enough to understand Slack to Bolt to MCP to backend.
- [ ] The closing line states the impact without using an unsupported quantified savings claim.
- [ ] Captions and project title use the exact spelling `SlackOps AI`.
