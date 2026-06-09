# { "Depends": "py-genlayer:1jb45aa8ynh2a9c9xn3b7qqh8sm5q93hwfp7jqmwsfhh8jpz09h6" }
from genlayer import *
import json


class DraftZero(gl.Contract):
    # State declarations
    owner: Address
    engine_name: str
    last_result_json: TreeMap[Address, str]
    last_debug: TreeMap[Address, str]

    gallery_items: TreeMap[str, str]
    gallery_owner: TreeMap[str, Address]
    gallery_count: i32

    def __init__(self):
        # Only initialize primitives. 
        # GenVM handles the storage descriptors for TreeMaps declared above.
        self.owner = gl.message.sender_address
        self.engine_name = "DraftZero"
        self.gallery_count = i32(0)

    def _clamp(self, s: str, n: int) -> str:
        s = (s or "").strip()
        if len(s) > n:
            return s[:n]
        return s

    def _clean_spaces(self, s: str) -> str:
        s = (s or "").replace("\n", " ").replace("\r", " ").strip()
        while "  " in s:
            s = s.replace("  ", " ")
        return s

    def _extract_json(self, s: str) -> str:
        s = (s or "").strip()
        first = s.find("{")
        last = s.rfind("}")
        if first != -1 and last != -1 and last > first:
            s = s[first:last + 1]
        s = s.replace("\u201c", '"').replace("\u201d", '"').replace("\u2018", "'").replace("\u2019", "'")
        s = s.replace("\n", " ").replace("\r", " ")
        return self._clean_spaces(s)

    def _looks_ru(self, s: str) -> bool:
        for ch in (s or ""):
            o = ord(ch)
            if 0x0400 <= o <= 0x04FF:
                return True
        return False

    def _mode_brief(self, mode: str) -> str:
        m = (mode or "").lower().strip()
        if m == "youtube_script":
            return "Write a YouTube script with a strong hook, clear beats, timestamps, and a concise CTA."
        if m == "x_thread":
            return "Write a punchy X/Twitter thread with 8-12 posts, clear takeaways, and a closing CTA."
        if m == "blog_outline":
            return "Produce a blog outline and a compact draft with short paragraphs that can be expanded."
        if m == "landing_copy":
            return "Write landing page copy: headline, subhead, problem, benefits, features, objections, CTA."
        if m == "image_prompt_pack":
            return "Generate an image prompt pack: 6-10 prompt variations with style, composition, and constraints."
        return "Generate content according to the user's request."

    def _sanitize_list(self, value, max_items: int, max_len: int):
        if not isinstance(value, list):
            return []
        out = []
        for item in value:
            if len(out) >= max_items:
                break
            out.append(self._clamp(str(item), max_len))
        return out

    def _fallback(self, mode: str, topic: str, audience: str, tone: str, constraints: str, sender: Address, err: str, raw_preview: str):
        lang = "ru" if self._looks_ru(topic + " " + audience + " " + tone + " " + constraints) else "en"
        title = self.engine_name
        
        if lang == "ru":
            primary = "00:00 Хук\n00:15 Контекст\n00:35 Суть\n01:20 Пример\n01:50 CTA"
            sections = ["Хук", "Контекст", "Суть", "Пример", "CTA"]
            variants = ["Прямой угол", "Игровой угол", "Экспертный угол"]
            cta = "Сохрани идею."
        else:
            primary = "00:00 Hook\n00:15 Context\n00:35 Core\n01:20 Example\n01:50 CTA"
            sections = ["Hook", "Context", "Core", "Example", "CTA"]
            variants = ["Direct angle", "Playful angle", "Expert angle"]
            cta = "Save the idea."

        result = {
            "title": self._clamp(title, 80),
            "mode": self._clamp(mode, 24),
            "language": lang,
            "primary_output": self._clamp(primary, 2400),
            "sections": [self._clamp(x, 80) for x in sections],
            "variants": [self._clamp(x, 140) for x in variants],
            "cta": self._clamp(cta, 240),
            "tags": ["draft", "genlayer", self._clamp(mode, 20)],
            "fallback": True
        }

        self.last_debug[sender] = json.dumps({
            "error": self._clamp(err, 300),
            "eq": "run_nondet",
            "raw": self._clamp(raw_preview, 900)
        })

        return result

    @gl.public.write
    def generate_content(self, mode: str, topic: str, audience: str, tone: str, constraints: str, seed: str):
        sender = gl.message.sender_address

        m = self._clamp(mode or "youtube_script", 24)
        t = self._clamp(topic or "", 900)
        a = self._clamp(audience or "", 120)
        tn = self._clamp(tone or "", 120)
        c = self._clamp(constraints or "", 240)
        sd = self._clamp(seed or "0", 40)

        lang = "ru" if self._looks_ru(t + " " + a + " " + tn + " " + c) else "en"
        brief = self._mode_brief(m)

        prompt = (
            f"You are {self.engine_name}, an industrial-grade content engine.\n"
            "Create structured, high-fidelity content. Respond in the user's language.\n"
            "Return only strict JSON. No markdown.\n\n"
            f"Mode brief: {brief}\n\n"
            "Input:\n"
            f"- mode: {m}, topic: {t}, audience: {a}, tone: {tn}, constraints: {c}\n\n"
            "Output JSON keys: title, mode, language, primary_output, sections, variants, cta, tags\n"
        )

        raw_preview = ""

        def leader_fn():
            response = gl.nondet.exec_prompt(prompt)
            cleaned = self._extract_json(str(response))
            return json.loads(cleaned)

        def validator_fn(leader_res):
            if not isinstance(leader_res, gl.vm.Return): return False
            data = leader_res.calldata
            if not isinstance(data, dict): return False
            required = ["title", "primary_output"]
            return all(k in data for k in required)

        try:
            data_obj = gl.vm.run_nondet(leader_fn, validator_fn)
            raw_preview = json.dumps(data_obj)

            result_obj = {
                "title": self._clamp(str(data_obj.get("title", "Draft")), 80),
                "mode": self._clamp(str(data_obj.get("mode", m)), 24),
                "language": self._clamp(str(data_obj.get("language", lang)), 8),
                "primary_output": self._clamp(str(data_obj.get("primary_output", "")), 2400),
                "sections": self._sanitize_list(data_obj.get("sections", []), 12, 80),
                "variants": self._sanitize_list(data_obj.get("variants", []), 6, 140),
                "cta": self._clamp(str(data_obj.get("cta", "")), 240),
                "tags": [self._clamp(str(x), 20) for x in self._sanitize_list(data_obj.get("tags", []), 12, 20)],
                "fallback": False
            }

            self.last_debug[sender] = json.dumps({"error": "", "raw": self._clamp(raw_preview, 900)})
        except Exception as e:
            result_obj = self._fallback(m, t, a, tn, c, sender, str(e), raw_preview)

        self.last_result_json[sender] = json.dumps(result_obj)

    @gl.public.write
    def save_last_to_gallery(self):
        sender = gl.message.sender_address
        last = self.last_result_json.get(sender, "")
        if not last: return

        obj = json.loads(last)
        count = int(self.gallery_count)
        new_id = i32(count + 1)
        self.gallery_count = new_id

        item = {
            "id": int(new_id),
            "owner": str(sender),
            "title": self._clamp(str(obj.get("title", "Untitled")), 80),
            "mode": self._clamp(str(obj.get("mode", "")), 24),
            "language": self._clamp(str(obj.get("language", "")), 8),
            "tags": obj.get("tags", [])[:10],
            "preview": self._clamp(str(obj.get("primary_output", "")), 500)
        }

        sid = str(int(new_id))
        self.gallery_items[sid] = json.dumps(item)
        self.gallery_owner[sid] = sender

    @gl.public.write
    def set_engine_name(self, new_name: str):
        assert gl.message.sender_address == self.owner, "Forbidden"
        self.engine_name = self._clamp(new_name, 40)

    @gl.public.view
    def get_config(self) -> str:
        return json.dumps({"owner": str(self.owner), "engine_name": self.engine_name})

    @gl.public.view
    def get_last_result(self, user_address: str) -> str:
        return self.last_result_json.get(Address(user_address), "{}")

    @gl.public.view
    def get_last_debug(self, user_address: str) -> str:
        return self.last_debug.get(Address(user_address), "{}")

    @gl.public.view
    def get_gallery(self, limit: int) -> str:
        lim = min(max(int(limit), 1), 50)
        count = int(self.gallery_count)
        out = []
        for i in range(count, max(0, count - lim), -1):
            row = self.gallery_items.get(str(i), "")
            if row: out.append(json.loads(row))
        return json.dumps(out)
