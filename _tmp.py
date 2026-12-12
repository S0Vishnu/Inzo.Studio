from pathlib import Path

p = Path("src/pages/Landing.jsx")
t = p.read_text(encoding="utf-8")
if "Reveal" not in t.split("import")[1][:200]:
    t = t.replace(
        'import PolicyNav from "../components/PolicyNav.jsx";',
        'import PolicyNav from "../components/PolicyNav.jsx";\nimport Reveal from "../components/Reveal.jsx";',
    )

# Hero
old_hero = """function Hero() {
  return (
    <section className="card hero" aria-labelledby="hero-title">
      <div className="hero-copy">"""
new_hero = """function Hero() {
  return (
    <section className="card hero" aria-labelledby="hero-title">
      <Reveal className="hero-copy reveal-hero" immediate>"""
t = t.replace(old_hero, new_hero)
t = t.replace(
    """      </div>
      <div className="hero-actions">""",
    """      </Reveal>
      <Reveal className="hero-actions" immediate delay={120}>""",
    1,
)
t = t.replace(
    """        </a>
      </div>
    </section>
  );
}

function Brands()""",
    """        </a>
      </Reveal>
    </section>
  );
}

function Brands()""",
    1,
)

# Brands
t = t.replace(
    """function Brands() {
  return (
    <section className="card brands" aria-label="Brands we've worked with">""",
    """function Brands() {
  return (
    <Reveal as="section" className="card brands" aria-label="Brands we have worked with">""",
)
t = t.replace(
    """      <div className="brand-row">
        <img
          className="brand brand-comforer\"""",
    """      <div className="brand-row">
        <Reveal as="img" className="brand brand-comforer" immediate delay={180}""",
)
# fix brand images - too messy, simpler brands wrap whole section only

# revert brand row if broken - read current state
