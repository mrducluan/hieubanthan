# -*- coding: utf-8 -*-
"""HARNESS — repo không chứa liên kết tượng trưng (symlink).

Lỗi lọt 2026-12-09: lệnh `git add engine` gom luôn `engine/ziwei/node_modules` là liên kết sang thư viện của MÁY người
viết; gộp vào nhánh khác thì liên kết ghi đè thư viện thật thành liên kết trỏ vào chính nó → an sao Tử vi hỏng (503).
CI không bắt vì máy CI tự cài thư viện. Cửa: không tệp nào trong git mang chế độ 120000.
"""
from __future__ import annotations

import shutil
import subprocess
from pathlib import Path

import pytest

GOC = Path(__file__).resolve().parents[2]


@pytest.mark.skipif(shutil.which("git") is None or not (GOC / ".git").exists(), reason="không có git")
def test_khong_co_lien_ket_tuong_trung_trong_git():
    r = subprocess.run(["git", "ls-files", "-s"], cwd=GOC, capture_output=True, text=True, check=True)
    lk = [d.split("\t", 1)[1] for d in r.stdout.splitlines() if d.startswith("120000 ")]
    assert not lk, f"liên kết tượng trưng không được vào git: {lk}"
