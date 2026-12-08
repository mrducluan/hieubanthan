"""Thu giọng ElevenLabs cho từng cảnh của lô v32–37 (kich-ban.json, trường vo), CÓ MỐC THỜI GIAN TỪNG CHỮ.

python3 giong.py [mã video…]
Giọng Hanh (pGapy9MNHCukzJtjavF0), eleven_v3, stability 0.5, tiếng Việt — như các lô trước.
Khoá lấy từ biến môi trường ELEVENLABS_API_KEY (không ghi khoá vào file nào trong repo).
Kết quả: giong/<mã>-<cảnh>-<băm>.mp3 + giong/giong.json
  {"v32-1": {"tep", "giay", "nghe_lai", "tu": [{"w": "Sinh", "a": 0.12, "b": 0.31}, …]}}
"tu" là từng chữ đọc ra (bỏ thẻ cảm xúc) với giây bắt đầu/kết thúc — bộ dựng dùng để phụ đề sáng đúng chữ đang đọc.
Có tệp đúng mã băm lời đọc rồi thì bỏ qua (chạy lại không tốn ký tự). Sau mỗi tệp nghe lại bằng scribe_v1:
thẻ cảm xúc bị đọc thành tiếng Anh thì tạo lại tối đa 3 lần.
"""
import base64, hashlib, json, os, re, subprocess, sys, time, urllib.request

DIR = os.path.dirname(os.path.abspath(__file__))
RA = os.path.join(DIR, "giong")
chon = sys.argv[1:]
GIONG = os.environ.get("ELEVENLABS_VOICE_ID", "pGapy9MNHCukzJtjavF0")
KHOA = os.environ.get("ELEVENLABS_API_KEY")
if not KHOA:
    sys.exit("Chưa có ELEVENLABS_API_KEY trong môi trường.")
os.makedirs(RA, exist_ok=True)
kb = json.load(open(os.path.join(DIR, "kich-ban.json"), encoding="utf-8"))
DS = os.path.join(RA, "giong.json")
bang = json.load(open(DS, encoding="utf-8")) if os.path.exists(DS) else {}
CHO_PHEP = {"hieu", "ban", "hieuban", "than", "nham", "dinh", "tham", "kinh", "doanh", "comment"}


def tao(tep, van):
    """Gọi bản có mốc thời gian; trả về danh sách chữ [{w,a,b}] (rỗng nếu không có)."""
    than = json.dumps({"text": van, "model_id": "eleven_v3", "language_code": "vi",
                       "voice_settings": {"stability": 0.5}}).encode()
    for lan in range(3):
        try:
            rq = urllib.request.Request(
                f"https://api.elevenlabs.io/v1/text-to-speech/{GIONG}/with-timestamps?output_format=mp3_44100_128",
                data=than, headers={"xi-api-key": KHOA, "Content-Type": "application/json"})
            with urllib.request.urlopen(rq, timeout=180) as r:
                d = json.loads(r.read())
            open(tep, "wb").write(base64.b64decode(d["audio_base64"]))
            return tu_tu_ky_tu(d.get("alignment") or d.get("normalized_alignment") or {})
        except Exception as e:
            print("lỗi tạo giọng", e); time.sleep(3 * (lan + 1))
    sys.exit(1)


def tu_tu_ky_tu(al):
    """Ghép mốc từng ký tự thành từng chữ; bỏ phần trong [ ] (thẻ cảm xúc) và dấu câu đứng riêng."""
    ch, a, b = al.get("characters") or [], al.get("character_start_times_seconds") or [], al.get("character_end_times_seconds") or []
    tu, cur, trong = [], None, False
    for c, s, e in zip(ch, a, b):
        if c == "[":
            trong = True; continue
        if trong:
            if c == "]":
                trong = False
            continue
        if c.isspace():
            if cur: tu.append(cur); cur = None
            continue
        if cur is None:
            cur = {"w": c, "a": round(s, 3), "b": round(e, 3)}
        else:
            cur["w"] += c; cur["b"] = round(e, 3)
    if cur: tu.append(cur)
    return [t for t in tu if re.search(r"[\w]", t["w"])]


def nghe(tep):
    out = subprocess.run(["curl", "-sS", "-m", "90", "-H", f"xi-api-key: {KHOA}", "--form-string", "model_id=scribe_v1",
                          "--form-string", "language_code=vi", "-F", f"file=@{tep}", "https://api.elevenlabs.io/v1/speech-to-text"],
                         capture_output=True, text=True).stdout
    try:
        return json.loads(out).get("text") or ""
    except ValueError:
        return ""


def la(chu, van):
    ky = set(re.findall(r"\w+", re.sub(r"\[[^\]]*\]", " ", van).lower()))
    return [w for w in re.findall(r"\w+", chu) if w.isascii() and w.isalpha() and len(w) >= 4
            and w.lower() not in ky and w.lower() not in CHO_PHEP]


for v in kb["video"]:
    if chon and v["ma"] not in chon:
        continue
    for i, sc in enumerate(v["canh"], 1):
        bam = hashlib.sha1((GIONG + sc["vo"]).encode()).hexdigest()[:10]
        ten = f"{v['ma']}-{i}-{bam}.mp3"; tep = os.path.join(RA, ten)
        cu = bang.get(f"{v['ma']}-{i}")
        if cu and cu["tep"] == ten and os.path.exists(tep) and cu.get("tu"):
            print(v["ma"], i, cu["giay"], "(có sẵn)"); continue
        tu = tao(tep, sc["vo"])
        chu = nghe(tep); loi = la(chu, sc["vo"]); lan = 0
        while loi and lan < 3:
            print("  đọc lộ chữ lạ", loi, "→ tạo lại"); os.remove(tep); lan += 1
            van = sc["vo"] if lan < 2 else re.sub(r"\[[a-z ]+\]\s*", "", sc["vo"])
            tu = tao(tep, van); chu = nghe(tep); loi = la(chu, sc["vo"])
        if loi:
            print("  VẪN LỖI", v["ma"], i, loi)
        dur = float(subprocess.check_output(["zsh", "-lc", f"ffprobe -v error -show_entries format=duration -of csv=p=0 '{tep}'"]).decode())
        bang[f"{v['ma']}-{i}"] = {"tep": ten, "giay": round(dur, 2), "nghe_lai": chu, "tu": tu}
        print(v["ma"], i, round(dur, 2), "chữ:", len(tu), "| nghe lại:", chu)
        json.dump(bang, open(DS, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
json.dump(bang, open(DS, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
