"""Converte um SVG do Notioly para o app: cores viram currentColor e as classes do <style>
viram atributos em cada forma (preserva opacidades e contornos, que dão as sombras)."""
import re, sys

src, out = sys.argv[1], sys.argv[2]
s = open(src).read()
rules = {}
style = re.search(r"<style>(.*?)</style>", s, re.S)
for sel, body in re.findall(r"([^{}]+)\{([^}]*)\}", style.group(1) if style else ""):
    for cls in re.findall(r"\.([\w-]+)", sel):
        for prop, val in re.findall(r"([\w-]+)\s*:\s*([^;]+)", body):
            if re.match(r"#[0-9a-fA-F]{3,6}$", val.strip()):
                val = "currentColor"
            rules.setdefault(cls, {})[prop] = val.strip()

def inline(m):
    tag, attrs = m.group(1), m.group(2)
    classes = re.search(r'\sclass="([^"]*)"', attrs)
    props = {}
    for c in (classes.group(1).split() if classes else []):
        props.update(rules.get(c, {}))
    attrs = re.sub(r'\s(class|id|data-name)="[^"]*"', "", attrs)
    extra = "".join(f' {k}="{v}"' for k, v in props.items() if k != "fill" or v != "currentColor")
    return f"<{tag}{attrs}{extra}"

s = re.sub(r"<title>.*?</title>", "", s)
s = re.sub(r"<defs>.*?</defs>", "", s, flags=re.S)
s = re.sub(r"<(path|circle|ellipse|rect|polygon|polyline|line|g)(\s[^>]*?)(?=/?>)", inline, s)
s = re.sub(r"<svg[^>]*?(viewBox=\"[^\"]+\")[^>]*>", r'<svg xmlns="http://www.w3.org/2000/svg" \1 fill="currentColor" aria-hidden="true">', s, count=1)
s = re.sub(r"<\?xml[^>]*\?>", "", s)
open(out, "w").write(s)
