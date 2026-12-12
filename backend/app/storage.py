import sqlite3
from contextlib import closing

from .domain import Snapshot


class Repository:
    def __init__(self, path):
        self.path = path
        with self.connect() as db:
            db.executescript("""
            CREATE TABLE IF NOT EXISTS generations(id TEXT PRIMARY KEY, created TEXT NOT NULL,payload TEXT NOT NULL);
            CREATE INDEX IF NOT EXISTS recent ON generations(created DESC);
            """)

            if "owner" not in {
                row[1] for row in db.execute("PRAGMA table_info(generations)")
            }:
                db.execute(
                    "ALTER TABLE generations ADD COLUMN owner TEXT NOT NULL DEFAULT ''"
                )
            db.execute(
                "CREATE INDEX IF NOT EXISTS owner_recent ON generations(owner,created DESC)"
            )

    def connect(self):
        return closing(sqlite3.connect(self.path, timeout=5))

    def save(self, item: Snapshot, owner: str):
        with self.connect() as db:
            db.execute(
                "INSERT INTO generations VALUES (?,?,?,?)",
                (item.id, item.created, item.model_dump_json(), owner),
            )
            db.commit()

    def recent(self, owner, offset=0):
        with self.connect() as db:
            rows = db.execute(
                "SELECT id,created,substr(json_extract(payload,'$.story'),1,100) FROM generations WHERE owner=? ORDER BY created DESC LIMIT 30 OFFSET ?",
                (owner, offset),
            )
            return [{"id": i, "created": t, "story": s} for i, t, s in rows]

    def get(self, key, owner):
        with self.connect() as db:
            row = db.execute(
                "SELECT payload FROM generations WHERE id=? AND owner=?", (key, owner)
            ).fetchone()
            return Snapshot.model_validate_json(row[0]) if row else None
