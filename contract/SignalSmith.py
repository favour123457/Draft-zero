# { "Depends": "py-genlayer:1jb45aa8ynh2a9c9xn3b7qqh8sm5q93hwfp7jqmwsfhh8jpz09h6" }
from genlayer import *
import json


class SignalSmith(gl.Contract):
    last_result_json: TreeMap[Address, str]
    last_debug: TreeMap[Address, str]

    gallery_items: TreeMap[u64, str]
    gallery_owner: TreeMap[u64, Address]
    gallery_count: u64

    def __init__(self):
        self.gallery_count = u64(0)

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
        title = "Creator Draft" if lang == "en" else "Черновик автора"
        if mode == "image_prompt_pack":
            title = "Prompt Pack" if lang == "en" else "Пак промптов"

        if lang == "ru":
            primary = "\n".join([
                "00:00 Хук: сформулируй главный конфликт или обещание.",
                "00:15 Контекст: объясни, почему аудитории важно это сейчас.",
                "00:35 Суть: разложи идею на три конкретных пункта.",
                "01:20 Пример: покажи сценарий, кейс или визуальный образ.",
                "01:50 CTA: попроси сохранить, прокомментировать или попробовать.",
            ])
            sections = ["Хук", "Контекст", "Три пункта", "Пример", "CTA"]
            variants = ["Более прямой угол", "Более игровой угол", "Более экспертный угол"]
            cta = "Сохрани идею и адаптируй под свой канал."
        else:
            primary = "\n".join([
                "00:00 Hook: state the tension or promise in one sentence.",
                "00:15 Context: explain why the audience should care now.",
                "00:35 Core: break the idea into three usable points.",
                "01:20 Example: show a scenario, case, or visual direction.",
                "01:50 CTA: ask viewers to save, comment, or try it.",
            ])
            sections = ["Hook", "Context", "Three points", "Example", "CTA"]
            variants = ["More direct angle", "More playful angle", "More expert angle"]
            cta = "Save the idea and adapt it for your channel."

        result = {
            "title": self._clamp(title, 80),
            "mode": self._clamp(mode, 24),
            "language": lang,
            "primary_output": self._clamp(primary, 2400),
            "sections": [self._clamp(x, 80) for x in sections][:12],
            "variants": [self._clamp(x, 140) for x in variants][:6],
            "cta": self._clamp(cta, 240),
            "tags": ["content", "genlayer", self._clamp(mode.replace(" ", "_"), 20)],
            "fallback": True
        }

        self.last_debug[sender] = json.dumps({
            "error": self._clamp(err, 300),
            "eq": "run_nondet",
            "raw": self._clamp(raw_preview, 900)
        }, separators=(",", ":"))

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
            "You are SignalSmith, a high-signal brief studio for creators and builders.\n"
            "Create structured, publish-ready content. Avoid filler and vague advice.\n"
            "Respond in the same language as the user's input.\n"
            "Return only strict JSON. No markdown. No extra keys.\n"
            "All strings must be single-line.\n\n"
            f"Mode brief: {brief}\n\n"
            "Input:\n"
            f"- mode: {m}\n"
            f"- topic_or_prompt: {t}\n"
            f"- audience: {a}\n"
            f"- tone: {tn}\n"
            f"- constraints: {c}\n"
            f"- seed: {sd}\n\n"
            "Output JSON schema with exact keys:\n"
            "{"
            "\"title\": string <= 80,"
            "\"mode\": string,"
            "\"language\": string,"
            "\"primary_output\": string <= 2400,"
            "\"sections\": [string] (0..12),"
            "\"variants\": [string] (0..6),"
            "\"cta\": string <= 240,"
            "\"tags\": [string] (0..12)"
            "}\n"
        )

        raw_preview = ""

        def leader_fn():
            response = gl.nondet.exec_prompt(prompt)
            if isinstance(response, dict):
                return response
            cleaned = self._extract_json(str(response))
            return json.loads(cleaned)

        def validator_fn(leader_res):
            if not isinstance(leader_res, gl.vm.Return):
                return False
            data = leader_res.calldata
            if not isinstance(data, dict):
                return False
            required = ["title", "mode", "language", "primary_output", "sections", "variants", "cta", "tags"]
            for key in required:
                if key not in data:
                    return False
            if not isinstance(data["title"], str) or len(data["title"]) > 100:
                return False
            if not isinstance(data["primary_output"], str) or len(data["primary_output"]) < 20:
                return False
            if not isinstance(data["sections"], list):
                return False
            if not isinstance(data["variants"], list):
                return False
            if not isinstance(data["tags"], list):
                return False
            return True

        try:
            data_obj = gl.vm.run_nondet(leader_fn, validator_fn)
            raw_preview = json.dumps(data_obj)

            result_obj = {
                "title": self._clamp(str(data_obj.get("title", "Output")), 80),
                "mode": self._clamp(str(data_obj.get("mode", m)), 24),
                "language": self._clamp(str(data_obj.get("language", lang)), 8),
                "primary_output": self._clamp(str(data_obj.get("primary_output", "")), 2400),
                "sections": self._sanitize_list(data_obj.get("sections", []), 12, 80),
                "variants": self._sanitize_list(data_obj.get("variants", []), 6, 140),
                "cta": self._clamp(str(data_obj.get("cta", "")), 240),
                "tags": [self._clamp(str(x).replace("#", ""), 20) for x in self._sanitize_list(data_obj.get("tags", []), 12, 20)],
                "fallback": False
            }

            self.last_debug[sender] = json.dumps({
                "error": "",
                "eq": "run_nondet",
                "raw": self._clamp(raw_preview, 900)
            }, separators=(",", ":"))
        except Exception as e:
            result_obj = self._fallback(m, t, a, tn, c, sender, str(e), raw_preview)

        self.last_result_json[sender] = json.dumps(result_obj, separators=(",", ":"))

    @gl.public.write
    def save_last_to_gallery(self):
        sender = gl.message.sender_address

        try:
            last = self.last_result_json[sender]
        except Exception:
            last = ""

        if not last:
            self.last_debug[sender] = json.dumps({"error": "no last result", "eq": "", "raw": ""}, separators=(",", ":"))
            return

        try:
            obj = json.loads(last)
        except Exception:
            self.last_debug[sender] = json.dumps({"error": "invalid last result json", "eq": "", "raw": self._clamp(last, 400)}, separators=(",", ":"))
            return

        count = int(self.gallery_count)
        new_id = u64(count + 1)
        self.gallery_count = new_id

        tags = obj.get("tags", [])
        if not isinstance(tags, list):
            tags = []
        tags = [self._clamp(str(x).replace("#", ""), 20) for x in tags][:10]

        item = {
            "id": int(new_id),
            "owner": str(sender),
            "title": self._clamp(str(obj.get("title", "Untitled")), 80),
            "mode": self._clamp(str(obj.get("mode", "")), 24),
            "language": self._clamp(str(obj.get("language", "")), 8),
            "tags": tags,
            "preview": self._clamp(str(obj.get("primary_output", "")), 500),
            "created_at": str(int(new_id))
        }

        self.gallery_items[new_id] = json.dumps(item, separators=(",", ":"))
        self.gallery_owner[new_id] = sender

    @gl.public.view
    def get_last_result(self, user_address: str) -> str:
        try:
            addr = Address(user_address)
            return self.last_result_json[addr]
        except Exception:
            return json.dumps({
                "title": "",
                "mode": "",
                "language": "en",
                "primary_output": "",
                "sections": [],
                "variants": [],
                "cta": "",
                "tags": [],
                "fallback": False
            }, separators=(",", ":"))

    @gl.public.view
    def get_last_debug(self, user_address: str) -> str:
        try:
            addr = Address(user_address)
            return self.last_debug[addr]
        except Exception:
            return json.dumps({"error": "no debug", "eq": "", "raw": ""}, separators=(",", ":"))

    @gl.public.view
    def get_gallery(self, limit: int) -> str:
        lim = int(limit)
        if lim < 1:
            lim = 1
        if lim > 50:
            lim = 50

        count = int(self.gallery_count)
        out = []
        i = count
        while i > 0 and len(out) < lim:
            try:
                row = self.gallery_items[u64(i)]
                out.append(json.loads(row))
            except Exception:
                pass
            i -= 1

        return json.dumps(out, separators=(",", ":"))
