# Document processing backend

A backend that reads a bank's trade documents, pulls out the values, and asks a person to check anything it isn't sure about.

> **Status:** not built yet. Trainees build it one task at a time, starting with [Task 00](https://github.com/samad-k-shaik/dc-nr-hyd/issues/1).

## What it's for

A bank receives trade documents as one PDF: an invoice, a packing list and a waybill, often scanned together. Today a person reads each page and types the values into a system. That is slow, and typing mistakes are easy to make.

| Who uses it | What they get |
|---|---|
| Bank staff who upload | Send a PDF and follow its progress |
| Reviewer | See only the documents that need checking, fix them and approve them |
| Reporting team | Final values in BigQuery |

## How it works

```mermaid
flowchart TD
    A["Upload a PDF"] --> B["Split into pages"]
    B --> C["Classify each page:<br/>which vendor, which type?"]
    C --> D["Extract the values"]
    D --> E["Check the vendor name<br/>and the confidence"]
    E -->|"everything is sure"| F[("BigQuery")]
    E -->|"something is unsure"| G["A person checks,<br/>corrects and approves"]
    G --> F
```

If a value is unsure on the first run, extraction is tried once more before a person is asked.

## Main rules

- **85% rule:** a page label or value below 85% confidence is unsure.
- **15 labels:** 5 vendors x 3 types (`invoice`, `packinglist`, `waybill`), written as `{vendor}_{type}`, e.g. `celestra_invoice`.
- **Never guess:** a wrong value stored silently is worse than a value a person has to check.

The full rules, API and data shapes are in the [START HERE guide](docs/00-START-HERE.md).

## Built with

| Job | Tool |
|---|---|
| API and pipeline | Python 3.12, FastAPI |
| Files | Cloud Storage |
| Reading documents | Document AI |
| Final values | BigQuery |
| Document status | Firestore |
| Background work | Cloud Tasks |
| Running it | Cloud Run, one Docker image |

There is no user interface. Try the API in the browser at `http://localhost:8080/docs`, once Task 00 is done.

## Tasks

Do them in order, one at a time. Each task lists its steps, how to check them, and when it's done.

| Task | What you build |
|---|---|
| 00 | [Set up the project and an app that starts](https://github.com/samad-k-shaik/dc-nr-hyd/issues/1) |
| 01 | [Upload a PDF, list it and open it](https://github.com/samad-k-shaik/dc-nr-hyd/issues/2) |
| 02 | [Split the PDF into one file per page](https://github.com/samad-k-shaik/dc-nr-hyd/issues/3) |
| 03 | [Organise private training documents](https://github.com/samad-k-shaik/dc-nr-hyd/issues/4) |
| 04 | [Train the page classifier](https://github.com/samad-k-shaik/dc-nr-hyd/issues/5) |
| 05 | [Classify each page and file it](https://github.com/samad-k-shaik/dc-nr-hyd/issues/6) |
| 06 | [Train the 3 extractors](https://github.com/samad-k-shaik/dc-nr-hyd/issues/7) |
| 07 | [Extract the values with their position](https://github.com/samad-k-shaik/dc-nr-hyd/issues/8) |
| 08 | [Score the values, retry once, or ask a person](https://github.com/samad-k-shaik/dc-nr-hyd/issues/9) |
| 09 | [Check that the printed vendor matches the label](https://github.com/samad-k-shaik/dc-nr-hyd/issues/10) |
| 10 | [Write the final values to BigQuery](https://github.com/samad-k-shaik/dc-nr-hyd/issues/11) |
| 11 | [Let a person correct and approve](https://github.com/samad-k-shaik/dc-nr-hyd/issues/12) |
| 12 | [Keep document status in Firestore](https://github.com/samad-k-shaik/dc-nr-hyd/issues/13) |
| 13 | [Run the pipeline in the background with Cloud Tasks](https://github.com/samad-k-shaik/dc-nr-hyd/issues/14) |
| 14 | [Deploy to Cloud Run](https://github.com/samad-k-shaik/dc-nr-hyd/issues/15) |
| 15 | [Test the whole application with all 5 vendors](https://github.com/samad-k-shaik/dc-nr-hyd/issues/16) |

## How to work

**Developers**

1. Read the [START HERE guide](docs/00-START-HERE.md), then the whole task.
2. Create the branch named in the task.
3. Build one step, run its check, and comment on the issue.
4. Open a pull request. `main` is protected, so a reviewer must approve it.

**AI agents**

1. Read the [START HERE guide](docs/00-START-HERE.md) and follow section 11.
2. Explain each step, show the plan, and wait for "Start" before building.
3. The trainee writes the code; you guide and review.

Each task ends with a prompt you can paste into your agent.

## Data safety

**This repository is public.** Never add real documents, values or screenshots from them, passwords, keys or `.env` files.
