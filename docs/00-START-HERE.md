# START HERE: what DocSure is and how we build it

The application is called **DocSure**: a value is either sure, or a person checks it. The repository is called `dc-nr-hyd`.

Read this before any task. It is written for **developers and AI agents**. If a task and this file disagree, this file wins: stop and tell the reviewer.

## New here? Read this first

You don't need to know Google Cloud or have built an application before. Each task explains its new words, gives commands to copy, and says what you should see.

**How an application like this works**

1. Someone sends a **request** to our **API**, for example "here is a PDF".
2. Our Python code does the work and sends an **answer** back.
3. Files and data are kept in **Google Cloud**: computers and services we rent from Google.

**First on your laptop, then in the cloud.** You build each part in **fake mode**, where small stand-ins replace Google's services. It's free and you can't break anything. After that you connect the real service.

**Your everyday routine**

```bash
git checkout main && git pull                  # get the newest code
git checkout -b feature/task-01-upload         # your own branch, named in the task
# ... build one step and run its check ...
make test                                      # check everything
git add backend/app/main.py                    # choose the files you changed
git commit -m "Add the upload endpoint"        # save them with a short message
git push -u origin feature/task-01-upload      # send your branch to GitHub
```

Then open GitHub and click **Compare & pull request**. The reviewer reads it and merges it. Run `git status` whenever you're not sure what changed.

**When you're stuck**

1. Read the last lines of the error message: they usually name the problem.
2. Look at "If you get stuck" in the task.
3. Ask your AI agent to **explain** the error, not only to fix it.
4. After 30 minutes, comment on the issue: what you tried, what you expected, what happened. Asking is normal and welcome.

**Don't get a surprise bill.** Fake mode is free. Real Google services can cost money, and training models costs the most. Ask the reviewer before you create anything in Google Cloud, and to set a budget alert on the project.

## 1. What the application is for

**The problem.** A bank receives trade documents as one PDF: an invoice, a packing list and a waybill, often scanned together. Today a person reads each page and types the values into a system. That is slow, and typing mistakes are easy to make.

**What we build.** A backend that reads the PDF, works out what each page is, pulls out the values, and stores them in a database table. When it isn't sure about something, it asks a person instead of guessing.

**Who uses it**

| Who | What they need |
|---|---|
| Bank staff who upload | Send a PDF and see its progress |
| Reviewer | See only the documents that need checking, fix them and approve them |
| Reporting team | Correct, approved values in BigQuery |

**The most important idea:** a wrong value stored silently is worse than a value a person has to check. When in doubt, the document goes to review.

## 2. The journey of one PDF

```
Upload PDF -> Split into pages -> Classify each page -> Extract values -> Check vendor -> Score
  Task 01        Task 02              Task 05             Task 07          Task 09      Task 08
                                                                                          |
                              everything is sure -> BigQuery (Task 10) -> completed <-----+
                              something is unsure -> needs_review -> a person fixes it    |
                                                     and approves (Task 11) -> BigQuery <-+
```

Example, with made-up values:

1. Someone uploads `bundle.pdf`, which has 3 pages. The API answers at once with an id and the status `uploaded`.
2. The PDF is split into 3 one-page files.
3. The classifier says page 1 is `celestra_invoice` (97% sure), page 2 `celestra_packinglist` (95%) and page 3 `celestra_waybill` (93%).
4. The extractor reads the invoice: `invoice_number = INV-0001` (96%), `grand_total = 1,20,500.00` (71%).
5. 71% is below 85%, so extraction runs once more. It is still 71%, so the status becomes `needs_review`.
6. A reviewer compares the value with the PDF, confirms or corrects it, and approves the document.
7. The values are written to BigQuery and the status becomes `completed`.

## 3. Words we use

| Word | Meaning |
|---|---|
| API | The way other programs talk to our application |
| Endpoint | One address in the API, such as `POST /api/documents` |
| Bucket | A storage area for files in Google Cloud |
| Service account | A Google identity for our program |
| Role | A set of permissions |
| Unit test | Small code that checks one piece of our code |
| Bundle | One uploaded PDF that can hold several documents |
| Sub-document | One invoice, packing list or waybill inside the bundle |
| Classifier | A Document AI model that says what a page is |
| Extractor | A Document AI model that reads values from a page |
| Label | The classifier's answer, `{vendor}_{type}`, e.g. `celestra_invoice` |
| MD | Header fields: one value each, such as the invoice number |
| LOI | Line items: the table with one row per item |
| Confidence | How sure the model is, from 0 to 1 |
| Box | Where a value is on the page |
| Revalidation | A person checks something the system wasn't sure about |
| Fake mode | The app runs with stand-ins instead of Google Cloud, so it works offline and free |

## 4. Rules that never change without the reviewer's decision

1. **85% rule.** Below `0.85` is unsure. Exactly `0.85` is sure. This applies to every page label and to every value.
2. **5 vendors x 3 types = 15 labels.** Types are exactly `invoice`, `packinglist` and `waybill`. A vendor is one lowercase word without `_`. Vendor 1 is `celestra`; the reviewer gives you the other four names.
3. **A document finishes on its own only if all of these are true:**
   - every page label is known and sure
   - every sub-document has at least one value
   - every value is sure
   - the vendor name printed on the page matches the label
4. **One automatic retry** of extraction, on the first run only.
5. **Page numbers start at 1** and always refer to the original PDF.
6. **Values are stored as printed**, e.g. `1,20,500.00`. Clean versions go in separate fields.
7. **After approval a document is read-only.**

## 5. What we build it with

| Job | Tool |
|---|---|
| API and pipeline | Python 3.12, FastAPI |
| Files | Cloud Storage |
| Reading documents | Document AI custom classifier and custom extractors |
| Final values | BigQuery |
| Document status | Firestore |
| Background work | Cloud Tasks |
| Running it | Cloud Run, one Docker image |
| Screens (UI) | React, TypeScript, Vite, Tailwind |

Don't replace any of these with another tool. Use the application at `http://localhost:5173`, and try the API on its own at `http://localhost:8080/docs`.

## 6. Project layout

The repository starts with only a README and this guide. Each task says which files to create.

```
AGENTS.md                      tells AI agents to follow section 11 of this file
Makefile  Dockerfile  .gitignore
docs/00-START-HERE.md          this file
samples/sample-bundle.pdf      made-up test document, never a real one
backend/
  requirements.txt  requirements-dev.txt  pyproject.toml  .env.example
  app/main.py                  creates the app
  app/config.py                every setting, read from the environment
  app/dependencies.py          chooses real or fake services
  app/api/documents.py         endpoints for people
  app/api/internal.py          endpoint for Cloud Tasks
  app/models/schemas.py        the data shapes in section 8
  app/pipeline/                the steps, scoring and vendor check
  app/services/                one file per Google service
  tests/
frontend/src/
  App.tsx                      the list of pages and their addresses
  api/                         calls to the backend, and the data types
  components/                  small parts that every page can use
  lib/                         small helpers, and the lists of steps and storage places
  features/upload/             the upload page
  features/documents/          the documents list, and the page for one document
  features/how-it-works/       explains the pipeline and Document AI with a made-up example
infra/                         scripts that create and deploy Google Cloud resources
```

### Who works where

A **conflict** happens when two people change the same lines, and git can't choose which one to keep. If each person works in different files, this happens much less.

| Task | Its own files | UI folder |
|---|---|---|
| 03 | `scripts/split_training_bundles.py` | - |
| 04, 06 | `infra/README.md` | - |
| 05, 07 | `services/docai.py`, `services/docai_mapping.py`, `pipeline/scoring.py` | `features/documents/` |
| 08 | `pipeline/scoring.py` | `features/documents/` |
| 09 | `pipeline/vendor_check.py` | - |
| 10 | `services/bigquery.py`, `infra/bigquery_schema.json` | - |
| 11 | `api/documents.py` | `features/review/` (new) |
| 12 | `services/repository.py` | - |
| 13 | `services/tasks.py`, `api/internal.py` | - |
| 14 | `Dockerfile`, `infra/deploy.sh` | - |

The backend files are in `backend/app/`, and the UI folders are in `frontend/src/`. The task itself has the full list of files.

**Shared files.** Many tasks change these, so conflicts are most likely here: `pipeline/orchestrator.py`, `services/storage.py`, `config.py`, `dependencies.py`, `models/schemas.py`, `backend/requirements.txt`, `backend/.env.example`, `infra/setup.sh`, `frontend/src/App.tsx` and `frontend/src/api/`. Change only the lines you need, and tell the others first.

**Four habits that prevent conflicts**

1. Before each task: `git checkout main`, then `git pull`, then make a new branch.
2. One task, one branch, one small pull request.
3. Don't tidy up or rename files that aren't part of your task.
4. If `main` changed while you were working, run `git pull origin main` on your branch, then `make test`.

**When your task adds a step or stores something new,** update what the UI shows: `frontend/src/lib/steps.ts` and `frontend/src/lib/places.ts`. If it stores files, also add the folder to `document_prefixes` in `backend/app/services/storage.py`.

**One rule for the data shapes:** if you change `backend/app/models/schemas.py`, change `frontend/src/api/types.ts` in the same pull request.

## 7. Where files are stored

```
gs://<project>-doc-ai/                                     main bucket
  originals/{documentId}/{fileName}                        Task 01
  splits/{documentId}/page-0001.pdf                        Task 02
  classified/{vendor}_{type}/{documentId}/page-0001.pdf    Task 05
  results/{documentId}/extraction.json                     Task 07

gs://<project>-doc-ai-revalidation/                        waiting for a person
  classifier/{documentId}/page-0001.pdf                    Tasks 05 and 09
  extractor/{vendor}_{type}/{documentId}/page-0001.pdf     Task 08

gs://<project>-doc-ai-training/                            real documents, private: Task 03
```

## 8. API contract

All paths start with `/api`. JSON keys are `camelCase`. Times are UTC in ISO 8601. Errors look like `{"detail": "Readable message"}`.

| Endpoint | Does | Success | Errors | Task |
|---|---|---|---|---|
| `POST /documents` | Upload, form field `file` | 201 summary | 413 over 20 MB, 415 not a PDF | 01 |
| `GET /documents?status=` | List, newest first | 200 summaries | | 01 |
| `GET /documents/{id}` | Everything about one document | 200 detail | 404 | 01 |
| `GET /documents/{id}/pdf-url` | Link to the PDF, about 15 minutes | 200 `url`, `expiresAt` | 404 | 01 |
| `GET /documents/{id}/files` | Where its files are stored | 200 `mode` (`fake` or `gcp`), `bucket`, `paths` | 404 | 02 |
| `PATCH /documents/{id}/fields/{fieldId}` | Correct or confirm: `{"value": "..."}` | 200 detail | 404, 409 | 11 |
| `PATCH /documents/{id}/sub-documents/{subId}` | Set the label: `{"vendor": "...", "type": "..."}` | 200 summary | 404, 409, 422 | 11 |
| `POST /documents/{id}/reclassify` | Classify and extract again | 200 summary | 404, 409 | 11 |
| `POST /documents/{id}/reextract` | Extract again | 200 summary | 404, 409 | 11 |
| `POST /documents/{id}/approve` | Write to BigQuery and lock | 200 summary | 404, 409 | 11 |

409 means "not allowed in the document's current state".

**Summary**

| Field | Type | Notes |
|---|---|---|
| `id`, `fileName`, `sizeBytes` | text, text, number | |
| `status` | text | See below |
| `pageCount` | number or null | Null until split |
| `documentTypes` | list of text | One label per sub-document |
| `overallConfidence` | number or null | Average of all values |
| `lowConfidenceCount` | number | Unsure values not yet corrected or confirmed |
| `attempts` | number | Extraction runs so far |
| `error` | text or null | Why it failed |
| `uploadedAt`, `updatedAt` | time | |
| `approvedAt`, `exportedAt` | time or null | `exportedAt`: when the current values were written to BigQuery |

**Detail** is the summary plus `subDocuments`:

| Field | Type | Notes |
|---|---|---|
| `id` | text | Unique in the document |
| `vendor`, `type` | text or null | Null when the label isn't one of the 15 |
| `label` | text | e.g. `Celestra - Invoice`, or `Unknown` |
| `pages` | list of numbers | e.g. `[1, 2]` |
| `classifierConfidence` | number | The lowest of its pages |
| `labelConfirmed` | true or false | True after a person sets the label |
| `confidence` | number | Average of its values |
| `warnings` | list of text | Why a person must look |
| `fields` | list of fields | MD |
| `tables` | list of tables | LOI. Each has `id`, `label`, `columns` (`key`, `label`) and `rows` (`id`, `cells`). Every cell is a full field |

**Field**

```json
{
  "id": "invoice-1.invoice_number", "key": "invoice_number", "label": "Invoice number",
  "section": "Invoice details", "value": "INV-0001", "normalizedValue": null,
  "confidence": 0.96, "page": 1,
  "box": {"x": 0.24, "y": 0.16, "width": 0.12, "height": 0.01},
  "corrected": false, "originalValue": null
}
```

Box numbers go from 0 to 1, measured from the top-left corner of the page.

**Status**

| Status | Meaning | Can become |
|---|---|---|
| `uploaded` | Stored, waiting | `splitting` |
| `splitting` | Splitting into pages | `classifying`, `failed` |
| `classifying` | Finding out what each page is | `extracting`, `failed` |
| `extracting` | Reading values | `scoring`, `failed` |
| `scoring` | Applying the rules in section 4 | `completed`, `extracting` (retry), `needs_review`, `failed` |
| `needs_review` | A person must check | `classifying`, `extracting`, `completed` |
| `completed` | Finished | `classifying` or `extracting`, only if not approved |
| `failed` | Stopped; see `error` | `splitting`, `classifying` or `extracting` when a person re-runs it |

## 9. Task order

Do one task at a time, in this order. There are no milestones or dates: a task is finished when its **Done when** list is complete.

| Task | What you build | Needs |
|---|---|---|
| 00 | Project setup and an app that starts | - |
| 01 | Upload, list and open a PDF | 00 |
| 02 | Split the PDF into pages | 01 |
| 03 | Organise private training documents | 02 |
| 04 | Train the classifier | 03 |
| 05 | Classify and file each page | 02, 04 |
| 06 | Train the 3 extractors | 03, 04 |
| 07 | Extract the values | 05, 06 |
| 08 | Score, retry and send to review | 07 |
| 09 | Check the vendor name | 08 |
| 10 | Write to BigQuery | 09 |
| 11 | Review actions and approval | 10 |
| 12 | Keep status in Firestore | 11 |
| 13 | Run in the background with Cloud Tasks | 12 |
| 14 | Deploy to Cloud Run | 13 |
| 15 | Test everything with all vendors | 14 |

Tasks 03, 04 and 06 are mostly done by hand in Google Cloud. If access or cost approval is late, build 05 and 07 in fake mode first and connect the real models later.

## 10. How a developer works on a task

1. Read the whole task.
2. Create a branch, e.g. `feature/task-02-split`.
3. Build one step, run its check, then go to the next step.
4. After each step, comment on the issue: what you built, how you checked it, what's next.
5. Run `make test`.
6. Open a pull request. The reviewer merges it, never you or an agent.

## 11. Rules for AI agents

Your job is to help a trainee **learn while building**.

**Before starting**
1. Read this file and the whole task.
2. Check that the tasks under "Before you start" are finished: their files exist and `make test` passes. If not, stop and say what's missing.
3. Tell the trainee in two sentences what this task adds to the application.

**For every step**
1. **Explain** the step in plain words.
2. **Ask one question** to check the trainee understood, with 2 to 4 answers to choose from.
3. **Plan:** name the files and what will change. Ask "Are you OK for me to start like this?"
4. **Wait for "Start".** Silence isn't a yes, and a yes covers one step only.
5. **Build.** The trainee writes the code and you review it. Write it yourself only when they ask, and explain each part.
6. **Check:** run the step's check and show the real result. Never say it works without running it.
7. **Report** what works, what doesn't and what's next.

**Always ask first** before anything that costs money, changes Google Cloud, adds a dependency, deletes something, commits, pushes or opens a pull request.

**Stop and ask the reviewer when**
- the task and this file disagree
- a rule in section 4 would have to change
- you need a file, setting or command you can't find: never invent one
- the work needs something listed under "Not in this task"

**Never** open, print or copy real bank documents, commit keys or `.env` files, or merge a pull request.

## 12. Data safety

- Real documents stay only in the private training bucket. Never put them, their values or screenshots in code, issues or pull requests.
- Use a development Google Cloud project, never production.
- Don't create service account key files. Sign in with `gcloud`.
