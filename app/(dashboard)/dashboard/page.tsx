import Link from 'next/link';
import { and, count, desc, eq, sum } from 'drizzle-orm';
import { db } from '@/lib/db/drizzle';
import {
  activityLogs,
  brands,
  campaigns,
  clips,
  earnings,
  viewSnapshots,
  users,
} from '@/lib/db/schema';
import { getTeamForUser } from '@/lib/db/queries';
import {
  Eye,
  Wallet,
  Video,
  Megaphone,
  Building2,
  ArrowUpRight,
  Activity,
  Plus,
} from 'lucide-react';

function formatNumber(value: number) {
  return new Intl.NumberFormat('fr-FR').format(value);
}

function formatMoney(value: number) {
  return new Intl.NumberFormat('fr-FR', {
    maximumFractionDigits: 0,
  }).format(value) + ' FCFA';
}

function formatAction(action: string) {
  const labels: Record<string, string> = {
    SIGN_UP: 'Inscription',
    SIGN_IN: 'Connexion',
    SIGN_OUT: 'Déconnexion',
    CREATE_TEAM: 'Création d’un espace',
    UPDATE_TEAM: 'Modification de l’espace',
    INVITE_TEAM_MEMBER: 'Invitation d’un membre',
    REMOVE_TEAM_MEMBER: 'Suppression d’un membre',
  };

  return labels[action] || action.replace(/[_-]+/g, ' ').toLowerCase();
}

function formatDate(date: Date) {
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

async function getDashboardData(teamId: number) {
  const [
    clipsResult,
    brandsResult,
    campaignsResult,
    earningsResult,
    latestSnapshots,
    recentActivity,
  ] = await Promise.all([
    db.select({ total: count() })
      .from(clips)
      .where(eq(clips.teamId, teamId)),

    db.select({ total: count() })
      .from(brands)
      .where(eq(brands.teamId, teamId)),

    db.select({ total: count() })
      .from(campaigns)
      .where(and(eq(campaigns.teamId, teamId), eq(campaigns.status, 'active'))),

    db.select({ total: sum(earnings.amount) })
      .from(earnings)
      .where(eq(earnings.teamId, teamId)),

    db.selectDistinctOn([viewSnapshots.clipId], {
      clipId: viewSnapshots.clipId,
      views: viewSnapshots.views,
    })
      .from(viewSnapshots)
      .where(eq(viewSnapshots.teamId, teamId))
      .orderBy(viewSnapshots.clipId, desc(viewSnapshots.recordedAt), desc(viewSnapshots.id)),

    db.select({
      id: activityLogs.id,
      action: activityLogs.action,
      timestamp: activityLogs.timestamp,
      userName: users.name,
    })
      .from(activityLogs)
      .leftJoin(users, eq(activityLogs.userId, users.id))
      .where(eq(activityLogs.teamId, teamId))
      .orderBy(desc(activityLogs.timestamp))
      .limit(5),
  ]);

  const totalViews = latestSnapshots.reduce(
    (total, snapshot) => total + snapshot.views,
    0
  );

  return {
    totalClips: clipsResult[0]?.total ?? 0,
    totalBrands: brandsResult[0]?.total ?? 0,
    activeCampaigns: campaignsResult[0]?.total ?? 0,
    totalEarnings: Number(earningsResult[0]?.total ?? 0),
    totalViews,
    recentActivity,
  };
}

function StatCard({
  title,
  value,
  description,
  icon: Icon,
}: {
  title: string;
  value: string;
  description: string;
  icon: React.ElementType;
}) {
  return (
    <div className="rounded-2xl border border-white/[0.07] bg-[#151521] p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">{title}</p>
        <div className="rounded-xl bg-violet-500/10 p-2.5">
          <Icon className="h-5 w-5 text-violet-400" />
        </div>
      </div>
      <p className="mt-5 text-2xl font-bold tracking-tight text-white sm:text-3xl">
        {value}
      </p>
      <p className="mt-2 text-xs text-slate-500">{description}</p>
    </div>
  );
}

export default async function DashboardPage() {
  const team = await getTeamForUser();

  if (!team) {
    return (
      <div className="rounded-2xl border border-white/10 bg-[#151521] p-8">
        <h1 className="text-xl font-bold text-white">
          Bienvenue sur ClipPaie
        </h1>
        <p className="mt-2 text-sm text-slate-400">
          Aucun espace de travail n'est associé à ton compte.
        </p>
      </div>
    );
  }

  const data = await getDashboardData(team.id);

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm text-violet-400">Espace de travail</p>
          <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">
            Vue d'ensemble
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Bienvenue dans ton espace ClipPaie.
          </p>
        </div>

        <Link
          href="/dashboard/clips"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-violet-500"
        >
          <Plus className="h-4 w-4" />
          Ajouter un clip
        </Link>
      </div>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Vues totales"
          value={formatNumber(data.totalViews)}
          description="Dernier relevé de chaque clip"
          icon={Eye}
        />
        <StatCard
          title="Revenus enregistrés"
          value={formatMoney(data.totalEarnings)}
          description="Total des revenus saisis"
          icon={Wallet}
        />
        <StatCard
          title="Clips enregistrés"
          value={formatNumber(data.totalClips)}
          description="Toutes plateformes confondues"
          icon={Video}
        />
        <StatCard
          title="Campagnes"
          value={formatNumber(data.activeCampaigns)}
          description="Campagnes actives"
          icon={Megaphone}
        />
      </section>

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="rounded-2xl border border-white/[0.07] bg-[#151521] p-5 xl:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-white">
                Activité récente
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Les dernières actions de ton espace
              </p>
            </div>
            <Activity className="h-5 w-5 text-violet-400" />
          </div>

          {data.recentActivity.length > 0 ? (
            <div className="mt-5 divide-y divide-white/[0.06]">
              {data.recentActivity.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 py-4"
                >
                  <div>
                    <p className="text-sm font-medium text-slate-200">
                      {formatAction(item.action)}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {item.userName || 'Utilisateur'}
                    </p>
                  </div>
                  <span className="shrink-0 text-xs text-slate-500">
                    {formatDate(item.timestamp)}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-6 rounded-xl border border-dashed border-white/10 px-4 py-10 text-center">
              <Activity className="mx-auto h-8 w-8 text-slate-600" />
              <p className="mt-3 text-sm text-slate-300">
                Aucune activité récente
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Les activités apparaîtront ici au fur et à mesure.
              </p>
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-white/[0.07] bg-[#151521] p-5">
          <h2 className="font-semibold text-white">Ton espace</h2>
          <p className="mt-1 text-xs text-slate-500">
            Résumé de ton organisation
          </p>

          <div className="mt-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Building2 className="h-5 w-5 text-violet-400" />
                <span className="text-sm text-slate-300">Marques</span>
              </div>
              <span className="font-semibold text-white">
                {formatNumber(data.totalBrands)}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Megaphone className="h-5 w-5 text-violet-400" />
                <span className="text-sm text-slate-300">Campagnes</span>
              </div>
              <span className="font-semibold text-white">
                {formatNumber(data.activeCampaigns)}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Video className="h-5 w-5 text-violet-400" />
                <span className="text-sm text-slate-300">Clips</span>
              </div>
              <span className="font-semibold text-white">
                {formatNumber(data.totalClips)}
              </span>
            </div>
          </div>

          <div className="mt-6 border-t border-white/[0.07] pt-5">
            <p className="text-xs text-slate-500">Espace de travail</p>
            <p className="mt-1 font-semibold text-white">{team.name}</p>
            <Link
              href="/dashboard/general"
              className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-violet-400 hover:text-violet-300"
            >
              Gérer les paramètres
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
