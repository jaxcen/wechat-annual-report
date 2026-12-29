#!/usr/bin/env python3
"""
WeChat Annual Report — Calendar Bridge (Section 8 of docs/collection.md)
Converts read-only iPhone Mirroring assistant-calendar JSONL marks or a structured
archive (`01_全部结构化数据.json`) into normalized calendar summary metrics.

Python 3.9+ standard library only (zero third-party dependencies).
Does NOT connect to any phone or WeChat process.
"""
import argparse
import json
import sys
from datetime import date, timedelta
from pathlib import Path


def parse_day(s):
    d = date.fromisoformat(s)
    if d.isoformat() != s:
        raise ValueError("日期须使用 YYYY-MM-DD")
    return d


def read_days(args):
    days = {}

    def put(d, v):
        if v is not None and (type(v) is not int or v not in (0, 1)):
            raise ValueError(f"{d} 只允许 0、1 或 null")
        if d in days and days[d] != v:
            raise ValueError(f"{d} 存在相互冲突的记录，请先复核")
        days[d] = v

    if args.archive:
        obj = json.loads(Path(args.archive).read_text(encoding="utf-8-sig"))
        tables = [t for t in obj["表"] if t["表名"] == "助手逐日"]
        if len(tables) != 1 or len(tables[0]["数据"]) != tables[0]["行数"]:
            raise ValueError("助手逐日表缺失、重名或行数不符")
        for row in tables[0]["数据"]:
            put(parse_day(row["日期"]), row["日历有记录"])
    else:
        text = (sys.stdin.read() if args.marks == "-" else
                Path(args.marks).read_text(encoding="utf-8-sig"))
        for n, line in enumerate(text.splitlines(), 1):
            if not line.strip():
                continue
            row = json.loads(line)
            a, b = parse_day(row["start"]), parse_day(row["end"])
            marks = row["marks"]
            if (not isinstance(marks, str) or b < a or
                    len(marks) != (b - a).days + 1 or set(marks) - set("01?")):
                raise ValueError(f"第 {n} 行区间、字符或长度有误")
            for i, ch in enumerate(marks):
                put(a + timedelta(days=i), None if ch == "?" else int(ch))
    if not days:
        raise ValueError("没有日期数据")
    return days


def summarize(days):
    a, b = min(days), max(days)
    span = (b - a).days + 1
    if a.year != b.year:
        raise ValueError("本示例每次处理一个自然年，请按年份拆分")
    values = [days.get(a + timedelta(days=i)) for i in range(span)]
    known = sum(v is not None for v in values)
    hits = values.count(1)
    run = longest = 0
    for v in values:
        run = run + 1 if v == 1 else 0
        longest = max(longest, run)
    return {
        "schema_version": "1.0",
        "metric": "assistant_calendar",
        "start": str(a),
        "end": str(b),
        "window_days": span,
        "observed_days": known,
        "record_days": hits,
        "no_visible_record_days": values.count(0),
        "unknown_days": span - known,
        "record_pct": round(100 * hits / known, 2) if known else None,
        "longest_observed_run": longest if known else None,
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser(
        description="Convert WeChat File Transfer Assistant calendar JSONL or archive JSON to summary metrics."
    )
    source = parser.add_mutually_exclusive_group(required=True)
    source.add_argument("--archive", help="整理后的主 JSON (01_全部结构化数据.json)")
    source.add_argument("--marks", help="按日期标记的 JSONL 文件，- 表示标准输入")
    try:
        print(json.dumps(summarize(read_days(parser.parse_args())),
                         ensure_ascii=False, indent=2))
    except (OSError, ValueError, TypeError, KeyError) as exc:
        parser.error(str(exc))
