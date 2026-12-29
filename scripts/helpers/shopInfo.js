/**
 * Amemoba: shop information.
 *
 * Every price page ends with the same block, written in the post itself:
 * a rule (---), a two-column table whose first header cell is empty, and a
 * map button. The theme reads the shop details from that block, so the header,
 * the home page and the footer never hold a second copy that could go stale.
 */

"use strict";

const SHOP_BLOCK =
  /<hr\s*\/?>\s*<table[^>]*>\s*<thead>\s*<tr>\s*<th[^>]*>\s*<\/th>\s*<th[^>]*>([^<]*)<\/th>\s*<\/tr>\s*<\/thead>\s*<tbody>([\s\S]*?)<\/tbody>\s*<\/table>/;
const ROW =
  /<tr>\s*<td[^>]*>([\s\S]*?)<\/td>\s*<td[^>]*>([\s\S]*?)<\/td>\s*<\/tr>/g;
const MAP_BUTTON =
  /<a class="button[^"]*"[^>]*?\shref="([^"]+)"[^>]*>([\s\S]*?)<\/a>/;

const ICONS = {
  住所: "shop",
  最寄駅: "train",
  電話番号: "phone",
  営業時間: "clock",
  定休日: "calendar-xmark",
  保証期間: "shield-check",
  支払い方法: "credit-card",
};

const toText = (html) => html.replace(/<[^>]*>/g, "").trim();

/** Split a rendered post into its own content and the shop block. */
function splitShop(content) {
  const block = SHOP_BLOCK.exec(content || "");
  if (!block) return { body: content, shop: null };

  const rows = [...block[2].matchAll(ROW)].map(([, label, value]) => ({
    label: toText(label),
    value: value.trim(),
    icon: ICONS[toText(label)] || "circle-info",
  }));
  const find = (label) => rows.find((row) => row.label === label) || null;

  let rest = content.slice(block.index + block[0].length);
  const button = MAP_BUTTON.exec(rest);
  if (button) rest = rest.replace(button[0], "");
  rest = rest.replace(/<!--[\s\S]*?-->/g, "").replace(/<p>\s*<\/p>/g, "");

  const phone = find("電話番号");

  return {
    // Anything written after the block stays part of the post.
    body: content.slice(0, block.index) + rest.trim(),
    shop: {
      name: block[1].trim(),
      rows,
      phone: phone && toText(phone.value),
      hours: find("営業時間"),
      holidays: find("定休日"),
      map: button && { url: button[1], text: toText(button[2]) },
    },
  };
}

hexo.extend.helper.register("split_shop", splitShop);

/** Shop details from the most recently updated post that has the block. */
hexo.extend.helper.register("shop_info", function () {
  for (const post of this.site.posts.sort("updated", -1).toArray()) {
    const { shop } = splitShop(post.content);
    if (shop) return shop;
  }
  return null;
});

/**
 * Keep the parts between full-width spaces together ("6-7", "2F", the address
 * itself), so that lines break only between them. Every part starts with its
 * space, and the stylesheet moves that space out of the line, so that a new
 * line does not look indented. The text stays the same.
 */
hexo.extend.helper.register("keep_parts", (html) =>
  html.includes("<") || !html.includes("\u3000")
    ? html
    : `<span class="am-parts">${html.replace(/\u3000*[^\u3000]+/g, '<span class="am-part">$&</span>')}</span>`,
);

/** Whole sentences from the start of a text, up to about `limit` characters. */
hexo.extend.helper.register("lead_sentences", function (text, limit = 80) {
  const sentences = (text || "").match(/[^。！？]+[。！？]?/g) || [];
  let lead = "";
  for (const sentence of sentences) {
    if (lead && lead.length + sentence.length > limit) break;
    lead += sentence;
  }
  return lead;
});
