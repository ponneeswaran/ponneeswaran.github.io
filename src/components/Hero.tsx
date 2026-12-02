const TAGS = ["#CODER", "#GAMER", "#VLOGGER", "#NUMISMATIST"];

export default function Hero() {
  return (
    <section id="home" className="border-b border-border">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-6 py-20 sm:py-28">
        <div className="flex flex-col gap-6">
          <h1 className="text-5xl font-extrabold tracking-tight sm:text-7xl">
            PONNEESWARAN
            <br />
            NATARAJAN
          </h1>
          <div className="flex flex-wrap gap-3 text-xs font-semibold tracking-wide text-accent">
            {TAGS.map((tag) => (
              <span key={tag} className="rounded-full border border-accent/40 px-3 py-1">
                {tag}
              </span>
            ))}
          </div>
        </div>

        <div className="flex flex-col items-start gap-8 sm:flex-row sm:items-center">
          <div className="flex h-28 w-28 shrink-0 items-center justify-center rounded-full bg-surface text-3xl font-bold text-accent ring-2 ring-accent/40">
            PN
          </div>
          <div className="flex flex-col gap-4">
            <p className="max-w-xl text-lg text-muted">
              Welcome to my portfolio! I&apos;m Ponneeswaran, a coder, gamer,
              vlogger, and numismatist who loves building things, streaming
              gameplay, and collecting coins from around the world.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

