"use server";

import { requireUser } from "@/lib/auth";

type SubscriptionJson = { endpoint?: string; keys?: { p256dh?: string; auth?: string } };

export async function savePushSubscription(sub: SubscriptionJson) {
  const { supabase, user } = await requireUser();
  const { endpoint, keys } = sub;
  if (!endpoint?.startsWith("https://") || !keys?.p256dh || !keys.auth) return { ok: false as const };
  // A plain insert: upsert needs UPDATE rights on this table, which signed-in users don't have, so it always failed.
  const { error } = await supabase
    .from("push_subscriptions")
    .insert({ profile_id: user.id, endpoint, p256dh: keys.p256dh, auth: keys.auth });
  if (!error) return { ok: true as const };
  // 23505 = this device is already saved. That's fine if it's saved for this user.
  if (error.code === "23505") {
    const { data } = await supabase.from("push_subscriptions").select("id").eq("endpoint", endpoint).eq("profile_id", user.id).maybeSingle();
    return { ok: Boolean(data) };
  }
  return { ok: false as const };
}

export async function removePushSubscription(endpoint: string) {
  const { supabase, user } = await requireUser();
  await supabase.from("push_subscriptions").delete().eq("endpoint", endpoint).eq("profile_id", user.id);
  return { ok: true as const };
}
