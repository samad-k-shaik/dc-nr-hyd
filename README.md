# Document processing backend

A bank receives trade documents (invoices, packing lists and waybills) as one PDF. This backend works out what each page is, reads the values, asks a person to check anything it isn't sure about, and stores the final values in BigQuery.

It is built step by step by trainees, with Python, FastAPI and Google Cloud.

## Start here

1. Read [docs/00-START-HERE.md](docs/00-START-HERE.md). It explains the application, its rules and how to work, for developers and AI agents.
2. Open the [issues](../../issues) and begin with **Task 00**. Do the tasks in order, one at a time.
3. Using an AI agent? Paste the prompt at the end of the task.

**This repository is public.** Never add real documents, values from them, passwords, keys or `.env` files.
