import { PartyClient } from "@/components/PartyClient";

export default function Home() {
  return (
    <main className="relative mx-auto flex min-h-screen max-w-xl flex-col px-4 py-10">
      {/* subtle color glow in the background */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-64 bg-gradient-to-b from-fuchsia-600/20 to-transparent blur-2xl"
      />

      <header className="text-center">
        <h1 className="bg-gradient-to-r from-fuchsia-300 via-pink-300 to-rose-300 bg-clip-text text-4xl font-extrabold tracking-tight text-transparent sm:text-5xl">
          PartySnap
        </h1>
        <p className="mt-3 text-base text-neutral-400">
          Thanks for sharing your photos with us. 🥳
        </p>
      </header>

      <section className="mt-8">
        <PartyClient />
      </section>

      <footer className="mt-12 px-2 text-center text-xs leading-relaxed text-neutral-500">
        By uploading, you agree that your photos may be shared with
        everyone at the party.
      </footer>
    </main>
  );
}
