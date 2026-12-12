# Backend tests

The automated pytest suite uses a fresh in-memory SQLite database for each test.
It does not modify `staybnb.db` or the seeded project data.

## Run on Windows PowerShell

From the `backend` directory:

```powershell
.\.venv\Scripts\Activate.ps1
$env:SECRET_KEY = "use-a-random-secret-with-at-least-32-characters"
python -m pytest -v
```

The older standalone checks are retained as `manual_test_*.py` reference scripts.
They are intentionally excluded from pytest collection because they execute API
requests at module import time and previously reused persistent database records.
