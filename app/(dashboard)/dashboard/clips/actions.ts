'use server';

import { and, eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { db } from '@/lib/db/drizzle';
import { brands, campaigns, clips } from '@/lib/db/schema';
import { getTeamForUser } from '@/lib/db/queries';

export async function createClip(formData: FormData) {
  const team = await getTeamForUser();

  if (!team) {
    redirect('/sign-in');
  }

  const title = String(formData.get('title') || '').trim();
  const brandId = Number(formData.get('brandId'));
  const campaignValue = String(formData.get('campaignId') || '');
  const campaignId = campaignValue ? Number(campaignValue) : null;
  const platform = String(formData.get('platform') || '');
  const videoUrl = String(formData.get('videoUrl') || '').trim();
  const publishedValue = String(formData.get('publishedAt') || '');

  const allowedPlatforms = ['TikTok', 'Instagram', 'YouTube', 'Facebook'];

  if (!title || title.length > 200 || !Number.isInteger(brandId) || brandId < 1) {
    redirect('/dashboard/clips?error=invalid');
  }

  if (!allowedPlatforms.includes(platform)) {
    redirect('/dashboard/clips?error=platform');
  }

  if (videoUrl) {
    try {
      const parsedUrl = new URL(videoUrl);
      if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
        redirect('/dashboard/clips?error=url');
      }
    } catch {
      redirect('/dashboard/clips?error=url');
    }
  }

  const [brand] = await db
    .select({ id: brands.id })
    .from(brands)
    .where(and(eq(brands.id, brandId), eq(brands.teamId, team.id)))
    .limit(1);

  if (!brand) {
    redirect('/dashboard/clips?error=brand');
  }

  if (campaignId !== null) {
    if (!Number.isInteger(campaignId) || campaignId < 1) {
      redirect('/dashboard/clips?error=campaign');
    }

    const [campaign] = await db
      .select({ id: campaigns.id })
      .from(campaigns)
      .where(
        and(
          eq(campaigns.id, campaignId),
          eq(campaigns.teamId, team.id),
          eq(campaigns.brandId, brandId)
        )
      )
      .limit(1);

    if (!campaign) {
      redirect('/dashboard/clips?error=campaign');
    }
  }

  let publishedAt: Date | null = null;

  if (publishedValue) {
    publishedAt = new Date(publishedValue);

    if (Number.isNaN(publishedAt.getTime())) {
      redirect('/dashboard/clips?error=date');
    }
  }

  await db.insert(clips).values({
    teamId: team.id,
    brandId,
    campaignId,
    title,
    platform,
    videoUrl: videoUrl || null,
    publishedAt,
  });

  revalidatePath('/dashboard');
  revalidatePath('/dashboard/clips');

  redirect('/dashboard/clips?created=1');
}
