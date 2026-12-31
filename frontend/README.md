# The DocSure UI

The screens people use to upload a PDF and see what happened to it.

Run everything from the main folder: `make install` once, then `make dev`, then open http://localhost:5173.

| Folder in `src/` | What goes there |
|---|---|
| `App.tsx` | The list of pages and their addresses |
| `api/` | Calls to the backend. Pages never call it in any other way |
| `components/` | Small parts used by more than one page |
| `lib/` | Small helpers, such as showing a file size |
| `features/<name>/` | Everything for one feature: its pages, its rules and its tests |

**To add a feature:** make a folder in `features/`, build the page there, then add one line to `App.tsx` and one to `components/Layout.tsx`. One feature must not use files from another feature. If two need the same thing, put it in `components/` or `lib/`.
