#!/usr/bin/env python3
"""
WeChat Annual Report — Structured Archive Bridge
Reads a normalized 25-table archive (`01_全部结构化数据.json` or its parent directory)
as defined in `docs/collection.md` Section 7, validates key tables, generates
`web/js/raw.js`, optionally cleans & copies avatars from `03_会话头像/`, and prints
a structured summary JSON that an AI agent (Codex / Claude Code) uses to customize
`web/js/data.js` and `web/js/scenes.js`.

Python 3.9+ standard library only (invokes clean_avatars.py if --clean-avatars is passed).
"""
import argparse
import json
import subprocess
import sys
from collections import Counter
from datetime import date, timedelta
from decimal import Decimal
from pathlib import Path


def table_by_name(obj, name):
    matches = [t for t in obj.get("表", []) if t.get("表名") == name]
    return matches[0]["数据"] if matches else []


def build_bitmask(rows, date_key, predicate, start_day, end_day):
    hits = set()
    for r in rows:
        d = r.get(date_key)
        if not d:
            continue
        if predicate(r):
            hits.add(str(d)[:10])
    out = []
    cur = start_day
    while cur <= end_day:
        out.append("1" if cur.isoformat() in hits else "0")
        cur += timedelta(days=1)
    return "".join(out)


def parse_size(val):
    if val is None:
        return 0.0, "MB"
    s = str(val).strip().upper()
    if s.endswith("GB"):
        return float(s[:-2].strip()), "GB"
    if s.endswith("MB"):
        return float(s[:-2].strip()), "MB"
    if s.endswith("KB"):
        return round(float(s[:-2].strip()) / 1024, 2), "MB"
    return float(s), "MB"


def main():
    ap = argparse.ArgumentParser(description="Build web/js/raw.js and summary metrics from 01_全部结构化数据.json")
    ap.add_argument("--archive", required=True, help="Path to 01_全部结构化数据.json or data root directory")
    ap.add_argument("--web", required=True, help="Target web directory (e.g., private/my-web)")
    ap.add_argument("--year", type=int, default=2026, help="Report year (default: 2026)")
    ap.add_argument("--clean-avatars", action="store_true", help="Clean and copy 03_会话头像/ -> <web>/assets/avatars/")
    ap.add_argument("--summary-out", help="Optional path to save computed summary JSON for AI copywriting")
    args = ap.parse_args()

    arch_path = Path(args.archive)
    data_root = arch_path if arch_path.is_dir() else arch_path.parent
    json_path = (arch_path / "01_全部结构化数据.json") if arch_path.is_dir() else arch_path
    if not json_path.exists():
        raise SystemExit(f"Archive JSON not found: {json_path}")

    obj = json.loads(json_path.read_text(encoding="utf-8-sig"), parse_float=Decimal)

    # Determine date window
    snap_str = str(obj.get("数据日期") or f"{args.year}-12-29")[:10]
    start_day = date(args.year, 1, 1)
    end_day = min(date.fromisoformat(snap_str), date(args.year, 12, 31))

    # 1. Daily bitmasks from 按日对照 (Table 23) or fallback to individual tables
    daily_rows = table_by_name(obj, "按日对照")
    if daily_rows:
        assist = build_bitmask(daily_rows, "日期", lambda r: r.get("助手日历") == 1, start_day, end_day)
        family = build_bitmask(daily_rows, "日期", lambda r: r.get("家庭群本人命中") == 1, start_day, end_day)
        family_cal = build_bitmask(daily_rows, "日期", lambda r: r.get("家庭群日历") == 1, start_day, end_day)
        pay = build_bitmask(daily_rows, "日期", lambda r: (r.get("逐笔消费笔数") or 0) > 0, start_day, end_day)
        fav = build_bitmask(daily_rows, "日期", lambda r: (r.get("收藏链接数") or 0) > 0, start_day, end_day)
        moment = build_bitmask(daily_rows, "日期", lambda r: (r.get("本人朋友圈条数") or 0) > 0, start_day, end_day)
    else:
        assist_rows = table_by_name(obj, "助手逐日")
        fam_rows = table_by_name(obj, "家庭群记录")
        pay_rows = table_by_name(obj, "逐笔消费")
        fav_rows = table_by_name(obj, "收藏链接")
        assist = build_bitmask(assist_rows, "日期", lambda r: r.get("日历有记录") == 1, start_day, end_day)
        family = build_bitmask(fam_rows, "日期", lambda r: r.get("本人命中") == 1, start_day, end_day)
        family_cal = build_bitmask(fam_rows, "日期", lambda r: r.get("群日历命中") == 1, start_day, end_day)
        pay = build_bitmask(pay_rows, "日期", lambda r: True, start_day, end_day)
        fav = build_bitmask(fav_rows, "收藏日期", lambda r: True, start_day, end_day)
        moment = "0" * ((end_day - start_day).days + 1)

    # 2. Top 50 sessions from 会话名单 (Table 01)
    top_rows = table_by_name(obj, "会话名单")
    top = []
    for idx, r in enumerate(top_rows[:50], 1):
        rk = int(r.get("排名") or idx)
        name = str(r.get("显示名") or r.get("会话名称") or f"会话 #{rk}")
        if r.get("占用数值") is not None and r.get("占用单位"):
            val, unit = float(r["占用数值"]), str(r["占用单位"])
        else:
            val, unit = parse_size(r.get("占用空间") or r.get("容量"))
        stype = str(r.get("类型") or "单聊")
        top.append({"r": rk, "n": name, "v": val, "u": unit, "t": stype})

    # 3. Itemized payments from 逐笔消费 (Table 07)
    pay_rows = table_by_name(obj, "逐笔消费")
    pay_list = []
    merchant_days = Counter()
    for r in pay_rows:
        d = str(r.get("日期") or "")
        mmdd = d[5:10] if len(d) >= 10 else d
        tm = str(r.get("时刻") or "12:00")[:5]
        amt = float(r.get("消费原额") or r.get("金额") or 0)
        cat = str(r.get("收款方") or r.get("匿名收款方") or r.get("类别") or "消费")
        pay_list.append([mmdd, tm, amt, cat])
        if mmdd:
            merchant_days[(cat, mmdd)] = 1

    # 4. Write web/js/raw.js
    web_dir = Path(args.web)
    raw_js_path = web_dir / "js" / "raw.js"
    raw_js_path.parent.mkdir(parents=True, exist_ok=True)
    raw_obj = {
        "assist": assist,
        "family": family,
        "familyCal": family_cal,
        "pay": pay,
        "fav": fav,
        "moment": moment,
        "top": top,
        "payList": pay_list,
    }
    raw_js_path.write_text(
        "window.RAW=" + json.dumps(raw_obj, ensure_ascii=False) + ";\n",
        encoding="utf-8",
    )

    # 5. Optionally clean & copy avatars
    av_src = data_root / "03_会话头像"
    if args.clean_avatars and av_src.exists():
        cleaner = Path(__file__).parent / "clean_avatars.py"
        subprocess.run(
            [sys.executable, str(cleaner), "--src", str(av_src), "--dst", str(web_dir / "assets" / "avatars")],
            check=True,
        )

    # 6. Compute agent-friendly summary metrics
    monthly_rows = table_by_name(obj, "月度支出")
    monthly_summary = []
    for r in monthly_rows:
        monthly_summary.append({
            "month": r.get("月份"),
            "count": int(r.get("支出笔数") or 0),
            "total": float(r.get("支出总额") or 0),
            "spend": float(r.get("消费") or r.get("支出总额") or 0),
            "transfer": float(r.get("转账") or 0),
            "red": float(r.get("红包") or 0),
        })

    active_any = sum(
        1 for i in range(len(assist))
        if assist[i] == "1" or family[i] == "1" or family_cal[i] == "1" or pay[i] == "1" or fav[i] == "1" or moment[i] == "1"
    )
    merchant_day_counts = Counter(k[0] for k in merchant_days)

    summary = {
        "year": args.year,
        "snapshot_date": snap_str,
        "days_covered": (end_day - start_day).days + 1,
        "active_days_any": active_any,
        "assist_days": assist.count("1"),
        "family_days": sum(1 for a, b in zip(family, family_cal) if a == "1" or b == "1"),
        "top_sessions_count": len(top),
        "top_3": top[:3],
        "pay_items_count": len(pay_list),
        "top_repeat_merchants_by_days": merchant_day_counts.most_common(5),
        "monthly_pay": monthly_summary,
        "raw_js_written": str(raw_js_path),
    }

    out_txt = json.dumps(summary, ensure_ascii=False, indent=2)
    if args.summary_out:
        Path(args.summary_out).write_text(out_txt, encoding="utf-8")
    print(out_txt)


if __name__ == "__main__":
    main()
