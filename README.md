# CoSpeakLocal

Small, English-only **text/speech → isolated ASL pose** prototype.

## MVP Status

Sprint 1's dictionary-expansion goal is complete. Select **Browse dictionary** beside the input controls to open the searchable sidebar. Click words or phrases to add them to your text, choose **Done — return to text**, then **Generate motion**. Close the sidebar with **Close**, Escape, or a click outside it. The word list comes from the active dictionary rather than a manually maintained list.

Semantic retrieval remains planned. Detached-hand handling has been corrected, the pose bundle cleaned, and selected clips re-extracted. Missing long hand tracks remain hidden rather than fabricated; vocabulary availability is not a guarantee of tracking or linguistic quality.

Speech input uses browser speech recognition; local audio transcription is available with faster-whisper.

## Development checks

Use Python 3.12 and Node.js 24. Install tooling with `python -m pip install -e ".[dev]"` and `npm ci`.

- Python lint: `ruff check app.py src scripts tests docs/draw_diagrams.py`
- Python format: `ruff format app.py src scripts tests docs/draw_diagrams.py` (add `--check` to verify only)
- Web lint: `npm run lint`
- Web format: `npm run format` / `npm run format:check`
- Tests: `python -m pytest -q` and `npm test`

GitHub Actions runs lint, formatting checks, and tests on pushes and pull requests. Frontend tooling is development-only; the website still uses vanilla JavaScript without a build step.

## Documentation

- [Software architecture and diagrams](docs/architecture.md)
- [Sprint 1 results and backlog](SPRINT_01.md)

## Product vision

### What

CoSpeakLocal retrieves sign motions from an expandable dictionary, connects them into a smooth visual sequence, and displays body, hand, and facial landmarks in real time.

### Who

It is for Deaf and hard-of-hearing people, sign-language learners, educators, accessibility-focused teams, and developers building English-to-sign visual communication tools.

### Why

Spoken-language information is often inaccessible or delayed for sign-language users. CoSpeakLocal makes everyday English available as a visual, pose-based representation that can be viewed, studied, and improved without serving raw source video.

### For

- Quick conversion of common English words and phrases into sign motion
- Sign-language learning and demonstration
- Accessible communication prototypes
- Research and development of larger sign-language tools
- A sign dictionary that can grow through new labelled motion clips and NLP-based retrieval
- University, School teaching
