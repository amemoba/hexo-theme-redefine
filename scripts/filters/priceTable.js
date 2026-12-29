/**
 * Amemoba: markup for the cells of the price tables. It only adds tags; the
 * text itself does not change.
 *
 * - Amounts get a class, so the stylesheet can show them in bold red.
 * - A long name may break before its bracket: "ライトニングコネクタ" / "(ドックコネクタ)".
 */

"use strict";

const CELL = /(<td[^>]*>)([\s\S]*?)(<\/td>)/g;
// "¥ 32,980", "7,480円", "3300 ~ 5500 円", "29800 円～"
const AMOUNT = /¥\s*\d[\d,]*|\d[\d,]*(?:\s*[~～]\s*\d[\d,]*)?\s*円～?/g;
const BRACKET = /([^\s>])(?=[(（][^<>]*(?:<|$))/g;

hexo.extend.filter.register("after_post_render", function (data) {
  data.content = data.content.replace(
    CELL,
    (match, open, inner, close) =>
      open +
      inner
        .replace(BRACKET, "$1<wbr>")
        .replace(AMOUNT, '<span class="am-price">$&</span>') +
      close,
  );
  return data;
});
