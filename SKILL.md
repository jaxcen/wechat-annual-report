---
name: wechat-annual-report
description: End-to-end WeChat Annual Report pipeline for AI agents — read-only iPhone Mirroring data collection, 25-table validation & avatar cleaning, 20-page interactive H5 report generation, offline single-file HTML5 bundling, macOS MP4 video export, and zero-knowledge AES-256-GCM encrypted GitHub Pages deployment.
---

# WeChat Annual Report Skill

Use this skill whenever the user wants to collect their annual WeChat usage data, generate a 20-page interactive mobile-first WeChat Annual Report, export an MP4 video, or deploy a password-protected personal report to GitHub Pages.

## Workflow Summary

1. **Read safety & execution rules**: Follow `AGENTS.md` and `docs/collection.md` strictly. Never mutate WeChat state, never open unread chats, and never commit personal data into the public template repository.
2. **Collect or Import Data**:
   - Fresh collection via macOS iPhone Mirroring: execute modular prompt cards in `prompts/00_common_rules.md` through `prompts/08_resume_checkpoint.md`, validating calendar logs with `scripts/calendar_bridge.py`.
   - Existing structured archive (`01_全部结构化数据.json`): copy `web/` into `private/my-report/web` and run `scripts/build_from_archive.py --archive <DIR> --web private/my-report/web --clean-avatars`.
3. **Personalize & Verify**: Update `private/my-report/web/js/data.js` and `scenes.js` with the user's real metrics while preserving all 20 editorial layouts and animations. Re-subset fonts with `scripts/subset_fonts.py` if new Chinese characters are added.
4. **Bundle, Encrypt & Publish**:
   - Single-file offline HTML5: `python3 scripts/bundle_single_html.py --web private/my-report/web --out private/my-report/report.html`
   - Zero-knowledge GitHub Pages bundle: `node scripts/encrypt_deploy.mjs --input private/my-report/report.html --out private/my-report/gh-pages-deploy --passcode "<PASSCODE>"`
   - Deploy with `gh repo create` + `gh api -X POST repos/<owner>/<repo>/pages -f 'source[branch]=main' -f 'source[path]=/'`
   - Optional MP4 video (macOS): `bash scripts/export_video/export.sh private/my-report/web private/my-report/report.mp4`
