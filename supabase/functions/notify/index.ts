// Supabase Edge Function: "notify"
// Sends real Web Push notifications to subscribed devices.
// Paste this file's content into: Supabase Dashboard → Edge Functions → notify → Code.
//
// Secrets this function needs (Dashboard → Edge Functions → notify → Secrets, or
// Settings → Edge Functions → Secrets):
//   VAPID_PUBLIC_KEY   (same value as VAPID_PUBLIC_KEY in config.js on the site)
//   VAPID_PRIVATE_KEY  (keep this one secret — never put it in the website code)
//   VAPID_CONTACT_EMAIL  (any email address, e.g. you@example.com)
//   NOTIFY_SECRET      (any long random string — must match app_config.edge_secret in the database)
// SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are provided automatically.

import { createClient } from "npm:@supabase/supabase-js@2";
import webpush from "npm:web-push@3";

const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
);

webpush.setVapidDetails(
  "mailto:" + (Deno.env.get("VAPID_CONTACT_EMAIL") || "admin@example.com"),
  Deno.env.get("VAPID_PUBLIC_KEY")!,
  Deno.env.get("VAPID_PRIVATE_KEY")!
);

async function sendToMembers(memberIds: string[], title: string, body: string) {
  if (!memberIds || !memberIds.length) return;
  const { data: subs } = await supabase.from("push_subscriptions").select("*").in("member_id", memberIds);
  if (!subs) return;
  await Promise.all(subs.map(async (s: any) => {
    try {
      await webpush.sendNotification(
        { endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } },
        JSON.stringify({ title, body })
      );
    } catch (e: any) {
      // Dead subscription (user uninstalled / revoked permission) — clean it up.
      if (e.statusCode === 404 || e.statusCode === 410) {
        await supabase.from("push_subscriptions").delete().eq("id", s.id);
      }
    }
  }));
}

function addMonths(dateStr: string, n: number) {
  const d = new Date(dateStr + "T00:00:00Z");
  d.setUTCMonth(d.getUTCMonth() + n);
  return d.toISOString().slice(0, 10);
}
function daysBetween(a: string, b: string) {
  return Math.round((new Date(b + "T00:00:00Z").getTime() - new Date(a + "T00:00:00Z").getTime()) / 86400000);
}

Deno.serve(async (req) => {
  if (req.headers.get("x-notify-secret") !== Deno.env.get("NOTIFY_SECRET")) {
    return new Response("unauthorized", { status: 401 });
  }
  let payload: any = {};
  try { payload = await req.json(); } catch (_e) { /* ignore */ }

  if (payload.type === "assigned") {
    const { data: entry } = await supabase.from("entries").select("*").eq("id", payload.entry_id).single();
    if (entry && entry.assigned_to && entry.assigned_to.length) {
      await sendToMembers(entry.assigned_to, "مهمة جديدة", entry.title);
    }
  } else if (payload.type === "ordered") {
    const { data: item } = await supabase.from("cart_items").select("*").eq("id", payload.cart_item_id).single();
    if (item) {
      const { data: cart } = await supabase.from("carts").select("*").eq("id", item.cart_id).single();
      if (cart) {
        let ids: string[] = [];
        if (cart.is_public) {
          const { data: members } = await supabase.from("memberships").select("id").eq("family_id", cart.family_id);
          ids = (members || []).map((m: any) => m.id);
        } else {
          ids = cart.participants || [];
        }
        await sendToMembers(ids, "تم الطلب", `${cart.name}: ${item.label}`);
      }
    }
  } else if (payload.type === "daily") {
    const { data: entries } = await supabase.from("entries").select("*").in("category", ["warranty", "maintenance"]);
    const today = new Date().toISOString().slice(0, 10);
    const byFamily: Record<string, string[]> = {};
    for (const e of entries || []) {
      let due: string, remind: number;
      if (e.category === "warranty") {
        due = addMonths(e.entry_date, e.recur_months || 12);
        remind = e.remind_days || 30;
      } else {
        due = e.maint_due || addMonths(e.entry_date || today, e.recur_months || 0);
        remind = e.remind_days || 7;
      }
      const n = daysBetween(today, due);
      if (n === remind || n === 0) {
        (byFamily[e.family_id] ||= []).push(`${e.title} — ${due}`);
      }
    }
    for (const [familyId, lines] of Object.entries(byFamily)) {
      const { data: managers } = await supabase.from("memberships").select("id").eq("family_id", familyId).in("role", ["manager", "asst_manager"]);
      await sendToMembers((managers || []).map((m: any) => m.id), "تذكير", lines.join(" · "));
    }
  }

  return new Response("ok");
});
