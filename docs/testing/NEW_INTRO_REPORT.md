# New intro film: test report (2026-12-25)

The film: a ship crosses space, descends on the QR city, hovers, an astronaut comes down a blue beam and walks through a door into the portfolio. 21 s, 30 fps, 1080x1920 and 1920x1080. WebM 5.5 MB, MP4 7.0 MB per orientation (the first film was 8.1 to 9.7 MB).

| Check | Tool | Result |
|---|---|---|
| Lint, types, build | ESLint, tsc, Vite | no errors |
| Unit and integration | Vitest 5.1.0 | 136 passed |
| Desktop browser | Playwright 1.64.1, Chromium | 24 passed, 3 skipped (they cover the "intro off" switch) |
| Phone emulation | Playwright 1.64.1, Pixel 7 profile | 23 passed, 4 skipped (same 3, plus the real-time run, done once on desktop) |
| Black-box cases | Playwright 1.64.1, Chromium | 78 of 79 passed; the remaining case is a mistake in the test and its corrected version passes |
| Secrets, code, dependencies | Gitleaks 8.30.1, Semgrep CE, Trivy | 0 findings |

The first black-box round was designed and run by an independent tester who did not see the code. The re-check after the fixes used the same cases, run by the implementer at the owner's request. In that re-check only the way to find Skip was changed, because it is now a link and not a button.

## Found and fixed

| Problem | Fix |
|---|---|
| Skip did nothing if the main script was late or missing | Skip is a real link to the portfolio; the app takes it over once it runs |
| A dropped connection froze the film without a message | after 6 s without movement the visitor goes on to the portfolio, or gets the retry panel if it does not answer |
| Safari may hang on WebM instead of trying MP4 | Safari gets MP4 first |
| Loading text was hard to read over the poster | dark backdrop behind it |
| `?pauseAt=` without a value froze the film | an empty value is ignored |
| Interface text of the portfolio was visible inside the door, and a building blocked the view at 10 s | both removed from the film |

## Not tested, and known limits

- A real iPhone or Android phone, Safari's own video playback (the WebKit build on Windows has no video support, so only its fallback was seen) and Firefox (the test build does not start on the development machine).
- Other sites can show this page in a frame: GitHub Pages cannot send the header that forbids it. The page holds no private data.
- `npm audit` reports 4 advisories in development tools (2 high, 2 critical). None is part of the published site.
