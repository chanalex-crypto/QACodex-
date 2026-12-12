import csv
import io
import re

from fastapi import Response
from openpyxl import Workbook

from .domain import Snapshot


def safe(value):
    value = re.sub(r"[\x00-\x08\x0b-\x0c\x0e-\x1f]", "", value)
    return "'" + value if value.lstrip().startswith(("=", "+", "-", "@")) else value


def download(item: Snapshot, fmt: str):
    rows = [["ID", "Title", "Type", "Suite", "Steps", "Expected"]]
    for i, c in enumerate(item.cases, 1):
        rows.append(
            list(
                map(
                    safe,
                    [
                        f"TC-{i:03}",
                        c.title,
                        c.kind,
                        c.suite,
                        "\n".join(c.steps),
                        c.expected,
                    ],
                )
            )
        )
    if fmt == "xlsx":
        buf = io.BytesIO()
        book = Workbook()
        for row in rows:
            book.active.append(row)
        book.active.freeze_panes = "A2"
        book.save(buf)
        content = buf.getvalue()
        mime = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    elif fmt == "csv":
        out = io.StringIO(newline="")
        csv.writer(out).writerows(rows)
        content = out.getvalue().encode("utf-8-sig")
        mime = "text/csv"
    elif fmt == "md":
        content = "# Test plan\n\n" + "\n".join(
            "## "
            + r[0]
            + "\n\n"
            + "\n".join(
                "    " + line
                for k, v in zip(rows[0][1:], r[1:])
                for line in (k + ": " + v).splitlines()
            )
            + "\n"
            for r in rows[1:]
        )
        mime = "text/markdown"
    else:
        content = item.script
        mime = "text/plain"
    return Response(
        content,
        media_type=mime,
        headers={
            "Content-Disposition": f'attachment; filename="tests-{item.id}.{fmt}"'
        },
    )
