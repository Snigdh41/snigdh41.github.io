export const precisionInsight = {
  "slug": "sqlite-json-large-id-precision",
  "title": "When Two JSON IDs Become One in SQLite",
  "category": "Data Engineering",
  "date": "Dec 23, 2026",
  "dateISO": "2026-12-23",
  "sourcesChecked": "December 23, 2026",
  "readTime": "4 min read",
  "tags": [
    "SQLite",
    "JSON",
    "Python",
    "Data Quality"
  ],
  "excerpt": "A Python lab shows how two adjacent IDs collapse into one SQL value and why a late cast to text cannot recover the missing digit.",
  "metaDescription": "Reproduce a SQLite JSON precision collision in Python. Compare integer, real and text extraction, then test an ingestion contract for large identifiers.",
  "summary": "Two different events can share a deduplication key before the first INSERT. This in-memory lab isolates where precision disappears and shows how to preserve opaque IDs through JSON extraction.",
  "sources": [
    {
      "title": "SQLite 3.55.0 release notes, December 7, 2026",
      "url": "https://sqlite.org/releaselog/3_55_0.html"
    },
    {
      "title": "SQLite JSON functions and json_extract",
      "url": "https://www.sqlite.org/json1.html"
    },
    {
      "title": "SQLite floating-point numbers",
      "url": "https://www.sqlite.org/floatingpoint.html"
    }
  ],
  "content": [
    {
      "type": "h2",
      "text": "Two events arrive, one key survives"
    },
    {
      "type": "p",
      "text": "Imagine a webhook consumer that keeps one row per external event ID. The first payload carries 9223372036854775808. The next carries 9223372036854775809. A retry filter sees one distinct key and drops the second event. Before changing the retry logic, I’d check the type returned by the JSON parser."
    },
    {
      "type": "p",
      "text": "The December 7 release notes for SQLite 3.55.0 describe how the JSON functions handle integer literals beyond the signed 64-bit range by using the nearest floating-point value. That prompted a smaller question. What happens to two adjacent IDs on the SQLite build already bundled with Python?"
    },
    {
      "type": "h2",
      "text": "Run the experiment without a database file"
    },
    {
      "type": "p",
      "text": "Save this as ids.py and run python ids.py with a Python installation that includes SQLite JSON functions. Each input is a complete JSON scalar. The script constructs the decimal digits directly from Python integers, so the test starts with two distinct inputs and introduces no floating-point conversion in Python."
    },
    {
      "type": "code",
      "language": "Python",
      "text": "import sqlite3\n\ndb = sqlite3.connect(\":memory:\")\nprint(\"SQLite\", sqlite3.sqlite_version)\nfor first in (2**53, 2**63):\n    for quoted in (False, True):\n        docs = [f'\"{n}\"' if quoted else str(n)\n                for n in (first, first + 1)]\n        row = db.execute(\"\"\"\n            WITH src(doc) AS (VALUES (?), (?)),\n            parsed AS (\n              SELECT json_extract(doc, '$') AS id FROM src\n            )\n            SELECT typeof(min(id)), count(DISTINCT id),\n                   count(DISTINCT CAST(id AS TEXT))\n            FROM parsed\n        \"\"\", docs).fetchone()\n        print(first, quoted, *row)"
    },
    {
      "type": "p",
      "text": "The first number on each result line is the smaller ID. True means both IDs were encoded as JSON strings. The next three fields show the extracted SQL type for the minimum value, the number of distinct extracted values, and the number of distinct values after a cast to text."
    },
    {
      "type": "h2",
      "text": "What the local run returned"
    },
    {
      "type": "code",
      "language": "Output",
      "text": "SQLite 3.45.1\n9007199254740992 False integer 2 2\n9007199254740992 True text 2 2\n9223372036854775808 False real 1 1\n9223372036854775808 True text 2 2"
    },
    {
      "type": "p",
      "text": "These results came from Python 3.11.9 with SQLite 3.45.1 on Windows. The older build already exhibited this behavior for these inputs. This experiment does not establish when the behavior first appeared, and I haven’t run it against 3.55.0."
    },
    {
      "type": "p",
      "text": "The first pair is a useful control. At 2^53, a binary64 value cannot distinguish every adjacent integer going upward. SQLite kept this pair as integers, so both survived. The second pair starts at 2^63, one above the largest signed 64-bit integer. SQLite returned REAL for those JSON numbers. Both rounded to the same value before DISTINCT compared them."
    },
    {
      "type": "p",
      "text": "Look at the final column. Once both inputs share a numeric value, casting that value to text produces the same string twice. A TEXT destination column cannot reconstruct the original digits either. Quoting the IDs at the producer changes the result because the single-path json_extract call returns their original digit strings as SQL text."
    },
    {
      "type": "h2",
      "text": "Make the boundary test part of ingestion"
    },
    {
      "type": "p",
      "text": "For an opaque external identifier, I’d require a nonempty JSON string at the first boundary I control. Decide explicitly whether leading zeros are significant. If they are, include both 0012 and 12 as strings in the fixture. Reject or quarantine unexpected numeric tokens before a generic conversion can silently change them."
    },
    {
      "type": "ul",
      "items": [
        "Send both large IDs through the actual producer, queue and consumer. Compare the exact accepted strings with the source values at each boundary.",
        "Replay the first event. Expect two stored identities after three deliveries. Verify that the payload belonging to the second ID is still present.",
        "Try a missing ID, JSON null and a numeric ID. Verify the agreed rejection path and keep a count of each reason.",
        "Repeat the test after changing a JSON library, runtime or storage schema. Record the SQLite version reported by the application."
      ]
    },
    {
      "type": "p",
      "text": "If an upstream contract requires numbers, keep the original JSON available within your retention policy and use a parser that preserves the required integer range before converting to canonical text. Check the earliest transformation first. A consumer cannot recover digits that a producer already rounded."
    },
    {
      "type": "link",
      "text": "Related reading on idempotency and safe retries",
      "href": "/insights/ai-agent-retries-idempotency"
    },
    {
      "type": "p",
      "text": "The local experiment covers extraction and comparison only. The replay and transport checks are proposed integration tests. The distinction matters when investigating a missing event because a correct deduplication algorithm can still receive the wrong key."
    }
  ]
};
