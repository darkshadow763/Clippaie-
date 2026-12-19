import { and, desc, eq } from 'drizzle-orm';
import { db } from '@/lib/db/drizzle';
import { brands, campaigns, clips } from '@/lib/db/schema';
import { getTeamForUser } from '@/lib/db/queries';
import { createClip } from './actions';
import {
  Video,
  Plus,
  ExternalLink,
  CalendarDays,
} from 'lucide-react';

const platforms = ['TikTok', 'Instagram', 'YouTube', 'Facebook'];

function formatDate(date: Date | null) {
  if (!date) return 'Non renseignée';

  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export default async function ClipsPage({
  searchParams,
}: {
  searchParams: Promise<{ created?: string; error?: string }>;
}) {
  const params = await searchParams;
  const team = await getTeamForUser();

  if (!team) {
    return <p className="text-slate-400">Aucun espace de travail trouvé.</p>;
  }

  const [brandOptions, campaignOptions, clipList] = await Promise.all([
    db.select({ id: brands.id, name: brands.name })
      .from(brands)
      .where(eq(brands.teamId, team.id))
      .orderBy(brands.name),

    db.select({
      id: campaigns.id,
      name: campaigns.name,
      brandId: campaigns.brandId,
    })
      .from(campaigns)
      .where(and(eq(campaigns.teamId, team.id), eq(campaigns.status, 'active')))
      .orderBy(campaigns.name),

    db.select({
      id: clips.id,
      title: clips.title,
      platform: clips.platform,
      videoUrl: clips.videoUrl,
      publishedAt: clips.publishedAt,
      brandName: brands.name,
      campaignName: campaigns.name,
    })
      .from(clips)
      .innerJoin(brands, eq(clips.brandId, brands.id))
      .leftJoin(campaigns, eq(clips.campaignId, campaigns.id))
      .where(eq(clips.teamId, team.id))
      .orderBy(desc(clips.createdAt)),
  ]);

  const errors: Record<string, string> = {
    invalid: 'Vérifie le titre et la marque sélectionnée.',
    platform: 'La plateforme sélectionnée est invalide.',
    url: 'Le lien vidéo doit être une adresse HTTP ou HTTPS valide.',
    brand: 'La marque sélectionnée est introuvable.',
    campaign: 'La campagne sélectionnée ne correspond pas à cette marque.',
    date: 'La date de publication est invalide.',
  };

  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm text-violet-400">Gestion du contenu</p>
        <h1 className="mt-1 text-3xl font-bold text-white">Mes clips</h1>
        <p className="mt-2 text-sm text-slate-400">
          Enregistre et organise les vidéos de tes différentes marques.
        </p>
      </div>

      {params.created === '1' && (
        <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm text-emerald-300">
          Clip enregistré avec succès !
        </div>
      )}

      {params.error && errors[params.error] && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
          {errors[params.error]}
        </div>
      )}

      <section className="rounded-2xl border border-white/[0.07] bg-[#151521] p-5 sm:p-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl bg-violet-500/10 p-3">
            <Plus className="h-5 w-5 text-violet-400" />
          </div>
          <div>
            <h2 className="font-semibold text-white">Ajouter un clip</h2>
            <p className="text-xs text-slate-500">
              Les champs marqués d'un * sont obligatoires.
            </p>
          </div>
        </div>

        {brandOptions.length === 0 ? (
          <div className="rounded-xl border border-dashed border-white/10 p-5">
            <p className="text-sm text-slate-300">
              Tu dois d'abord créer une marque avant d'ajouter un clip.
            </p>
            <p className="mt-2 text-xs text-slate-500">
              La gestion des marques sera notre prochaine fonctionnalité.
            </p>
          </div>
        ) : (
          <form action={createClip} className="grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="title" className="mb-2 block text-sm text-slate-300">
                Titre du clip *
              </label>
              <input
                id="title"
                name="title"
                required
                maxLength={200}
                placeholder="Ex : Présentation du nouveau produit"
                className="w-full rounded-xl border border-white/10 bg-[#0d0d16] px-4 py-3 text-sm text-white outline-none focus:border-violet-500"
              />
            </div>

            <div>
              <label htmlFor="brandId" className="mb-2 block text-sm text-slate-300">
                Marque *
              </label>
              <select
                id="brandId"
                name="brandId"
                required
                defaultValue=""
                className="w-full rounded-xl border border-white/10 bg-[#0d0d16] px-4 py-3 text-sm text-white"
              >
                <option value="" disabled>Choisir une marque</option>
                {brandOptions.map((brand) => (
                  <option key={brand.id} value={brand.id}>{brand.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="campaignId" className="mb-2 block text-sm text-slate-300">
                Campagne (facultatif)
              </label>
              <select
                id="campaignId"
                name="campaignId"
                defaultValue=""
                className="w-full rounded-xl border border-white/10 bg-[#0d0d16] px-4 py-3 text-sm text-white"
              >
                <option value="">Aucune campagne</option>
                {campaignOptions.map((campaign) => (
                  <option
                    key={campaign.id}
                    value={campaign.id}
                    data-brand-id={campaign.brandId}
                  >
                    {campaign.name}
                  </option>
                ))}
              </select>
              <p className="mt-1 text-xs text-slate-500">
                La campagne doit appartenir à la marque choisie.
              </p>
            </div>

            <div>
              <label htmlFor="platform" className="mb-2 block text-sm text-slate-300">
                Plateforme *
              </label>
              <select
                id="platform"
                name="platform"
                required
                defaultValue=""
                className="w-full rounded-xl border border-white/10 bg-[#0d0d16] px-4 py-3 text-sm text-white"
              >
                <option value="" disabled>Choisir une plateforme</option>
                {platforms.map((platform) => (
                  <option key={platform} value={platform}>{platform}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="publishedAt" className="mb-2 block text-sm text-slate-300">
                Date de publication
              </label>
              <input
                id="publishedAt"
                name="publishedAt"
                type="date"
                className="w-full rounded-xl border border-white/10 bg-[#0d0d16] px-4 py-3 text-sm text-white"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="videoUrl" className="mb-2 block text-sm text-slate-300">
                Lien de la vidéo (facultatif)
              </label>
              <input
                id="videoUrl"
                name="videoUrl"
                type="url"
                placeholder="https://..."
                className="w-full rounded-xl border border-white/10 bg-[#0d0d16] px-4 py-3 text-sm text-white outline-none focus:border-violet-500"
              />
            </div>

            <div className="sm:col-span-2">
              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-500 sm:w-auto"
              >
                <Plus className="h-4 w-4" />
                Enregistrer le clip
              </button>
            </div>
          </form>
        )}
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-white">Clips enregistrés</h2>
          <span className="rounded-full bg-violet-500/10 px-3 py-1 text-xs text-violet-300">
            {clipList.length} clip(s)
          </span>
        </div>

        {clipList.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/10 bg-[#151521] px-5 py-12 text-center">
            <Video className="mx-auto h-9 w-9 text-slate-600" />
            <p className="mt-3 font-medium text-white">Aucun clip pour le moment</p>
            <p className="mt-1 text-sm text-slate-500">
              Tes clips apparaîtront ici après leur enregistrement.
            </p>
          </div>
        ) : (
          <div className="grid gap-3">
            {clipList.map((clip) => (
              <article
                key={clip.id}
                className="rounded-2xl border border-white/[0.07] bg-[#151521] p-5"
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div className="min-w-0">
                    <h3 className="font-semibold text-white">{clip.title}</h3>
                    <p className="mt-1 text-sm text-slate-400">
                      {clip.brandName}
                      {clip.campaignName ? ` · ${clip.campaignName}` : ''}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                      <span className="rounded-full bg-violet-500/10 px-2.5 py-1 text-violet-300">
                        {clip.platform}
                      </span>
                      <span className="flex items-center gap-1">
                        <CalendarDays className="h-3.5 w-3.5" />
                        {formatDate(clip.publishedAt)}
                      </span>
                    </div>
                  </div>
                  {clip.videoUrl && (
                    <a
                      href={clip.videoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex shrink-0 items-center gap-2 text-sm text-violet-400 hover:text-violet-300"
                    >
                      Voir la vidéo
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
