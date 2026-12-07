from pathlib import Path

files = [
    Path(r"C:\Users\Victus\OneDrive\Desktop\studio\Studio_cave\src\components\admin\BlogManager.tsx"),
    Path(r"C:\Users\Victus\OneDrive\Desktop\studio\Studio_cave\src\components\admin\BlogSectionsEditor.tsx"),
]
for p in files:
    t = p.read_text(encoding="utf-8")
    t = t.replace("bg-[#111315]", "bg-[#65503E]")
    t = t.replace("hover:bg-[#0B5E7D]", "hover:bg-[#544232]")
    p.write_text(t, encoding="utf-8")
    print(p.name, "ok")
