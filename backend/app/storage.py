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

    def connect(self):
        return closing(sqlite3.connect(self.path, timeout=5))

    def save(self, item: Snapshot):
        with self.connect() as db:
            db.execute(
                "INSERT INTO generations VALUES (?,?,?)",
                (item.id, item.created, item.model_dump_json()),
            )
            db.commit()

    def recent(self, offset=0):
        with self.connect() as db:
            rows = db.execute(
                "SELECT id,created,substr(json_extract(payload,'$.story'),1,100) FROM generations ORDER BY created DESC LIMIT 30 OFFSET ?",
                (offset,),
            )
            return [{"id": i, "created": t, "story": s} for i, t, s in rows]

    def get(self, key):
        with self.connect() as db:
            row = db.execute(
                "SELECT payload FROM generations WHERE id=?", (key,)
            ).fetchone()
            return Snapshot.model_validate_json(row[0]) if row else None
