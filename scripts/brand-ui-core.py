#!/usr/bin/env python3
"""sunlin-admin-ui 品牌桥接核心脚本（双向、幂等、可重放）。

apply  —— 上游命名 → sunlin 命名（跟版 merge 后重放）
revert —— sunlin 命名 → 上游命名（跟版 merge 前在临时分支执行）

保护机制：上游作者署名注释（"Created by 芋道源码"）不在替换范围（与后端 @author 保留原则一致）。
文件级排除：README.md / AGENTS.md / docs/governance/ / .claude/ —— 这些文档记录映射关系本身，
属于治理与 MIT 出处材料，替换它们等于销毁映射依据（apply 在其上必须零改动，幂等自检项）。
"""
import re
import subprocess
import sys

AUTHOR_MARK = "Created by 芋道源码"
PROTECT = "@@@AUTHOR_KEEP@@@"

# 文件级排除（治理/出处/代理文档，永不替换）
EXCLUDE_PREFIXES = ("docs/governance/", ".claude/")
EXCLUDE_NAMES = {"README.md", "AGENTS.md"}

APPLY = [
    ("yudao.module.im.", "sunlin.module.im."),
    ("yudao.im.", "sunlin.im."),
    ("yudao.admin", "sunlin.admin"),
    ("yudao-module-ai1-springai", "sunlin-module-ai1-springai"),
    ("api-dashboard.yudao.iocoder.cn", "127.0.0.1:48080"),
    ("yudao.iocoder.cn", "sunlin.example.com"),
    ("yudaocode/yudao-ui-admin-vue3", "liaozip/sunlin-admin-ui"),
    ("yudao-ui-admin-vue3", "sunlin-admin-ui"),
    ("yudao-vue-pro", "SunLin-Admin"),
    ("芋道管理系统", "燊霖数智 · SunLin-DIT"),
    ("芋道源码", "燊霖数智"),
    ("芋道", "燊霖数智"),
]
REVERT = [
    ("sunlin.module.im.", "yudao.module.im."),
    ("sunlin.im.", "yudao.im."),
    ("sunlin.admin", "yudao.admin"),
    ("sunlin-module-ai1-springai", "yudao-module-ai1-springai"),
    ("liaozip/sunlin-admin-ui", "yudaocode/yudao-ui-admin-vue3"),
    ("sunlin-admin-ui", "yudao-ui-admin-vue3"),
    ("SunLin-Admin", "yudao-vue-pro"),
    ("127.0.0.1:48080", "api-dashboard.yudao.iocoder.cn"),
    ("sunlin.example.com", "yudao.iocoder.cn"),
    ("燊霖数智 · SunLin-DIT", "芋道管理系统"),
    ("燊霖数智", "芋道"),
]

def git(*args):
    return subprocess.run(["git", *args], capture_output=True, text=True, check=True).stdout

def files():
    from pathlib import Path
    exts = {".vue", ".ts", ".tsx", ".js", ".json", ".html", ".md", ".scss", ".css", ""}
    for line in git("ls-files").splitlines():
        if line.startswith(EXCLUDE_PREFIXES) or Path(line).name in EXCLUDE_NAMES:
            continue
        p = Path(line)
        # .env / .env.dev / .env.prod 等无标准后缀的配置文件必须显式纳入（Path.suffix 会取到 .dev/.prod）
        if p.suffix in exts or p.name.startswith(".env"):
            yield p

def run(direction):
    rules = APPLY if direction == "apply" else REVERT
    n_files = n_hits = 0
    for p in files():
        try:
            s = p.read_text(encoding="utf-8")
        except UnicodeDecodeError:
            continue
        orig = s
        protected = AUTHOR_MARK in s
        if protected:
            s = s.replace(AUTHOR_MARK, PROTECT)
        hits = 0
        for old, new in rules:
            hits += s.count(old)
            s = s.replace(old, new)
        if protected:
            s = s.replace(PROTECT, AUTHOR_MARK)
        if s != orig:
            p.write_text(s, encoding="utf-8")
            n_files += 1
            n_hits += hits
    print(f"[{direction}] files={n_files}, replacements={n_hits}")

if __name__ == "__main__":
    d = sys.argv[1] if len(sys.argv) > 1 else "apply"
    assert d in ("apply", "revert")
    run(d)
