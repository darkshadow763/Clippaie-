import { Activity, BarChart3, Clapperboard, Wallet } from 'lucide-react';

const stats = [
  { label: 'Vues totales', value: '125 400', icon: Activity },
  { label: 'Gains estimés', value: '62 700 F', icon: Wallet },
  { label: 'Clips publiés', value: '18', icon: Clapperboard },
  { label: 'Campagnes actives', value: '3', icon: BarChart3 },
];

export default function HomePage() {
  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
        <div className="text-2xl font-black tracking-tight">
          Clip<span className="text-cyan-400">Paie</span>
        </div>
        <a href="/sign-up" className="rounded-full bg-cyan-400 px-5 py-3 font-bold text-slate-950">
          Commencer gratuitement
        </a>
      </nav>

      <section className="mx-auto grid max-w-7xl gap-12 px-6 py-20 lg:grid-cols-2 lg:items-center">
        <div>
          <p className="mb-5 font-semibold uppercase tracking-widest text-cyan-400">
            Le tableau de bord des clippeurs
          </p>
          <h1 className="text-5xl font-black leading-tight sm:text-6xl">
            Tes vues.
            <span className="block text-cyan-400">Tes gains.</span>
            Tes factures.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-slate-300">
            Suis tes performances TikTok, YouTube Shorts et Instagram Reels.
            Calcule tes gains et garde toutes tes campagnes sous contrôle.
          </p>
          <div className="mt-9 flex flex-wrap gap-4">
            <a href="/sign-up" className="rounded-full bg-cyan-400 px-7 py-4 font-bold text-slate-950">
              Créer mon compte
            </a>
            <a href="/sign-in" className="rounded-full border border-slate-600 px-7 py-4 font-semibold">
              Se connecter
            </a>
          </div>
          <p className="mt-5 text-sm text-slate-400">
            Gratuit pour commencer · Simple · Multi-plateforme
          </p>
        </div>

        <div className="rounded-3xl border border-slate-700 bg-slate-900 p-6 shadow-2xl">
          <div className="mb-7 flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-400">Aperçu du tableau de bord</p>
              <h2 className="mt-1 text-xl font-bold">Tes performances</h2>
            </div>
            <span className="rounded-full bg-cyan-400/10 px-3 py-1 text-xs font-bold text-cyan-400">
              DÉMO
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {stats.map((stat) => (
              <div key={stat.label} className="rounded-2xl border border-slate-700 bg-slate-950 p-4">
                <stat.icon className="mb-4 h-6 w-6 text-cyan-400" />
                <p className="text-2xl font-black">{stat.value}</p>
                <p className="mt-1 text-sm text-slate-400">{stat.label}</p>
              </div>
            ))}
          </div>

          <div className="mt-5 rounded-2xl bg-slate-800 p-4">
            <p className="font-semibold">Toutes tes campagnes au même endroit</p>
            <p className="mt-2 text-sm text-slate-400">
              TikTok · YouTube Shorts · Instagram Reels
            </p>
          </div>
          <p className="mt-4 text-center text-xs text-slate-500">
            Chiffres fictifs utilisés pour illustrer l'interface
          </p>
        </div>
      </section>

      <section className="border-t border-slate-800 px-6 py-12 text-center">
        <h2 className="text-2xl font-bold">Passe de tes vues à tes revenus.</h2>
        <p className="mt-3 text-slate-400">
          ClipPaie t'aide à suivre chaque clip et chaque campagne.
        </p>
      </section>
    </main>
  );
}