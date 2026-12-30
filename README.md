# Vendor Invoice Posting: Multi-Agent Orchestration

A demo n8n workflow that receives a vendor invoice, checks it with rules and AI agents, then approves or rejects it.

![Workflow animation](assets/invoice-workflow.gif)

> **Concept demo.** The design is based on a screenshot of an SAP tool, and the animation is drawn over that screenshot. This is not an official SAP project or a production system. SAP and Teams steps are placeholders, vendor and tax data are samples, and the animation is not a recording of a real run.

## Flow

1. **Invoice Received**: webhook (POST).
2. **Validation and Extraction**: required fields, tax, total, vendor and GSTIN rules.
3. **Orchestrator Agent**: uses a vendor validation tool and a Tax Validation Agent.
4. **Parse Decision**: approves only if the rules pass and the agent approves.
5. **Approved**: post invoice, create AP task, notify team (all demo steps).
6. **Rejected**: supervisor alert and HTTP 422 reply.

## Setup

1. In n8n, import `workflow/vendor-invoice-posting.n8n.json`.
2. Create a Google Gemini credential with your own API key and select it in **SAP AI Core 1** and **SAP AI Core**. Pick another Flash model if the default is unavailable.
3. Open **Invoice Received**, copy the Test URL, then click **Execute workflow**.
4. Send a sample (replace `TEST_URL` with the copied URL):

```bash
curl -X POST "TEST_URL" -H "Content-Type: application/json" -d @samples/valid-invoice.json
```

## Tests

Needs Node.js 22 or later. No packages to install.

```bash
npm test
```

The tests cover the two JavaScript Code nodes and check that the workflow JSON matches `src/`. They do not run n8n or the AI agents. If you change a file in `src/`, copy it into the matching Code node.

## Before real use

- Add authentication to the webhook.
- Replace the demo steps and sample data with real systems.
- Keep API keys in n8n credentials, never in this repository.
- Test the full workflow inside n8n.
