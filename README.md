# Document processing backend (GCP)

Document processing for bank document bundles (invoice, packing list and waybill) using Google Document AI. It reads each document, pulls out the values, and asks a person to check anything it isn't sure about.

> **This repository is public.** Never add real customer or bank documents, values or screenshots from them, passwords, keys or `.env` files.

> **Status:** not built yet. This page describes the design. Trainees build it one task at a time, starting with [Task 00](https://github.com/samad-k-shaik/dc-nr-hyd/issues/1).

## What it's for

A bank receives trade documents as one PDF, often scanned together. Today a person reads each page and types the values into a system. That is slow, and typing mistakes are easy to make.

| Who uses it | What they get |
|---|---|
| Bank staff who upload | Send a PDF and follow its progress |
| Reviewer | See only the documents that need checking, fix them and approve them |
| Reporting team | Final values in BigQuery |

## Architecture

A user uploads a PDF. The backend splits it into pages, asks Document AI what each page is (the **classifier**) and which values it contains (the **extractor**), and checks how sure each answer is. If everything is sure, the results go to **BigQuery**. Otherwise a person checks them first.

```mermaid
flowchart TD
    USER["User"] -->|"upload PDF"| API["FastAPI on Cloud Run"]
    API --> ORIG[("Cloud Storage<br/>originals/")]
    ORIG --> SPLIT["Split into pages<br/>page-0001, page-0002 …"]
    SPLIT --> CLS["Document AI classifier<br/>15 labels: vendor_type"]
    CLS -->|"known label,<br/>85% or more sure"| FOLD[("Cloud Storage<br/>classified/vendor_type/<br/>15 folders")]
    CLS -->|"less sure, or<br/>unknown label"| RVC[("Revalidation bucket<br/>classifier/")]
    CLS -->|"known type"| EXT["Document AI extractor<br/>one per type"]
    EXT --> VALUES["MD: header fields<br/>LOI: line items"]
    VALUES --> VEND{"Printed vendor name<br/>matches the label?"}
    VEND -->|"no"| RVC
    VEND -->|"yes"| SCORE{"Values found, and<br/>all 85% or more?"}
    SCORE -->|"yes, and every<br/>label is sure"| BQ[("BigQuery")]
    SCORE -->|"no, first try:<br/>extract once more"| EXT
    SCORE -->|"no, after the retry"| RVE[("Revalidation bucket<br/>extractor/")]
    RVC --> PERSON["A person fixes it<br/>through the API"]
    RVE --> PERSON
    PERSON -->|"approve"| BQ
```

1. **Upload:** FastAPI stores the PDF in Cloud Storage and answers straight away.
2. **Split:** the PDF becomes one file per page.
3. **Classify:** Document AI decides the vendor and the document type of each page. Sure pages are copied to one of **15 folders**. Unsure pages and unknown labels go to the revalidation bucket.
4. **Extract:** an extractor for the document type reads the **MD** (header fields such as invoice number, date and totals) and the **LOI** (the line-items table). Each value has a confidence and a box showing where it is on the page.
5. **Check:** the vendor name printed on the page must match the label, and every value must be at least 85% confident. If values are low or missing, the extractor tries once more.
6. **Finish:** good documents go to BigQuery. Anything still unsure waits until a person fixes and approves it.

Around the pipeline: everything runs on **Cloud Run**, **Cloud Tasks** runs the pipeline in the background so the upload doesn't wait, and **Firestore** keeps each document's status.

### The 15 folders

Each of **5 vendors** sends **3 document types**: invoice, packing list and waybill. That gives 15 classifier labels, and each label is also a folder name: `{vendor}_{type}`, e.g. `celestra_invoice`, `celestra_packinglist`, `celestra_waybill`.

```
gs://<project>-doc-ai/                                   main bucket
  originals/{documentId}/{fileName}                      the uploaded PDF
  splits/{documentId}/page-0001.pdf                      one file per page
  classified/{vendor}_{type}/{documentId}/page-0001.pdf  the 15 folders
  results/{documentId}/extraction.json                   values, boxes and page numbers

gs://<project>-doc-ai-revalidation/                      waiting for a person
  classifier/{documentId}/page-0001.pdf                  unsure or unknown label, or the vendor name didn't match
  extractor/{vendor}_{type}/{documentId}/page-0001.pdf   values still low or missing after the retry

gs://<project>-doc-ai-training/                          real training documents: private, never in this repository
```

More detail, with every rule, the API and the data shapes: [`docs/00-START-HERE.md`](docs/00-START-HERE.md).

## What's where

Only this README and the guide exist today. The tasks create the rest:

```
dc-nr-hyd/
├── README.md               This page
├── docs/                   START HERE guide; test report (Task 15)
├── AGENTS.md               How AI agents must work here (Task 00)
├── Makefile                Every command: make dev, make test … (Task 00)
├── samples/                Made-up test document (Task 00)
├── backend/                API + Document AI pipeline: FastAPI, code and tests (from Task 00)
├── frontend/               The screens people use: React + TypeScript, one folder per feature
├── infra/                  Google Cloud setup and deploy (from Task 01)
├── scripts/                Prepares training documents (Task 03)
└── Dockerfile              One image for the application (Task 14)
```

## Quick start

These commands work once their task is done. You need Python 3.12 and [Node.js](https://nodejs.org) 24.

| Command | What it does | Added in |
|---|---|---|
| `make install` | Once, and again when packages change: installs the Python and UI packages | Task 00 |
| `make dev` | Runs the UI on http://localhost:5173 and the API on http://localhost:8080 | Task 00 |
| `make test` | Every check: code style and tests, for the backend and the UI | Task 00 |
| `make docker-run` | Runs the application in Docker | Task 14 |
| `make deploy` | Deploys to Cloud Run. Costs money, so ask first | Task 14 |

`make dev` uses offline stand-ins for Google Cloud (`GCP_MODE=fake`), so it needs no Google Cloud account. Open http://localhost:5173 to use the application, or http://localhost:8080/docs to try the API on its own.

## Tasks

Start with the pinned issue [START HERE: all tasks in order](https://github.com/samad-k-shaik/dc-nr-hyd/issues/18), or open the [issue list sorted from Task 00](https://github.com/samad-k-shaik/dc-nr-hyd/issues?q=is%3Aissue+sort%3Acreated-asc). Do the tasks in order, one at a time. Each one lists its steps, how to check them, and when it's done.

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

1. Read the [START HERE guide](docs/00-START-HERE.md), then the whole task. New to Google Cloud? The guide begins with a section for you.
2. Get the newest `main` (`git checkout main && git pull`), then create the branch named in the task.
3. Build one step, run its check, and comment on the issue.
4. Open a pull request. `main` is protected, so a reviewer must approve it.

**AI agents**

1. Read the [START HERE guide](docs/00-START-HERE.md) and follow section 11.
2. Explain each step, show the plan, and wait for "Start" before building.
3. The trainee writes the code; you guide and review.

Each task ends with a prompt you can paste into your agent.
