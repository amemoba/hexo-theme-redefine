/**
 * Amemoba: mark the amounts in tables, so the stylesheet can show them in
 * bold red. It only adds <span> tags; the text itself does not change.
 */

"use strict";

const CELL = /(<td[^>]*>)([\s\S]*?)(<\/td>)/g;
// "¥ 32,980", "7,480円", "3300 ~ 5500 円", "29800 円～"
const AMOUNT = /¥\s*\d[\d,]*|\d[\d,]*(?:\s*[~～]\s*\d[\d,]*)?\s*円～?/g;

hexo.extend.filter.register("after_post_render", function (data) {
  data.content = data.content.replace(
    CELL,
    (match, open, inner, close) =>
      open +
      inner.replace(AMOUNT, '<span class="am-price">$&</span>') +
      close,
  );
  return data;
});
