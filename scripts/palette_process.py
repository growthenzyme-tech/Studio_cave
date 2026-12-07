from pathlib import Path

p = Path(r"C:\Users\Victus\OneDrive\Desktop\studio\Studio_cave\src\components\OurProcess.tsx")
t = p.read_text(encoding="utf-8")
t = t.replace("text-[#E8DFCC]", "text-[#B4A08C]/70")
t = t.replace("text-white/50", "text-[#171815]/55")
t = t.replace("text-white md:text-6xl lg:text-7xl", "text-[#171815] md:text-6xl lg:text-7xl")
t = t.replace("text-[#C7F23A]", "text-[#65503E]")
t = t.replace("text-white/65", "text-[#171815]/70")
p.write_text(t, encoding="utf-8")
print("white left:", t.count("text-white"), "walnut:", t.count("#65503E"))
