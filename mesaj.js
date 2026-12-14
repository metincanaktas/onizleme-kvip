(function (root) {
  const WA = "905425360948";
  const GUNLER = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
  const AYLAR = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
  const HIZMET = { transfer: "Premium transfer ve taşımacılık", havaalani: "Havaalanı transferi", seyahat: "Yurt içi ve yurt dışı seyahat", dugun: "Düğün, nişan ve özel günler" };
  const GENEL = "Merhaba, Korkmaz VIP ile transfer için rezervasyon yapmak istiyorum.";
  const ALANLAR = "\n\nNereden: \nNereye: \nTarih: \nSaat: \nYolcu sayısı: ";
  const KISA = {
    transfer: "Merhaba, premium transfer için rezervasyon yapmak istiyorum.",
    havaalani: "Merhaba, havaalanı transferi için rezervasyon yapmak istiyorum.",
    seyahat: "Merhaba, yurt içi ya da yurt dışı seyahat için rezervasyon yapmak istiyorum.",
    dugun: "Merhaba, düğün, nişan ya da özel gün için rezervasyon yapmak istiyorum."
  };

  const temiz = s => String(s == null ? "" : s).replace(/[\u0000-\u001f\u007f*_~`]/g, " ").replace(/\s+/g, " ").trim().slice(0, 80);
  const iki = n => String(n).padStart(2, "0");

  function tarihYaz(iso) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || "");
    if (!m) return "";
    const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
    if (d.getUTCMonth() !== +m[2] - 1) return "";
    return `${+m[3]} ${AYLAR[+m[2] - 1]} ${m[1]}, ${GUNLER[d.getUTCDay()]}`;
  }

  function gunIso(cip, bugunIso) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(bugunIso || "");
    if (!m) return "";
    const ek = cip === "bugun" ? 0 : cip === "yarin" ? 1 : null;
    if (ek === null) return "";
    const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3] + ek));
    return `${d.getUTCFullYear()}-${iki(d.getUTCMonth() + 1)}-${iki(d.getUTCDate())}`;
  }

  const kisa = h => KISA[h] || GENEL;
  const hazir = h => kisa(h) + ALANLAR;
  const kisaLink = h => `https://wa.me/${WA}?text=${encodeURIComponent(hazir(h))}`;

  function denetle(v, bugunIso) {
    const h = {};
    if (!temiz(v.nereden)) h.nereden = "Nereden alalım?";
    if (!temiz(v.nereye)) h.nereye = "Nereye gidiyorsunuz?";
    if (!tarihYaz(v.tarih)) h.tarih = "Tarih seçin.";
    else if (bugunIso && v.tarih < bugunIso) h.tarih = "Geçmiş bir tarih seçildi.";
    if (v.saat && !/^([01]\d|2[0-3]):[0-5]\d$/.test(v.saat)) h.saat = "Saat seçin.";
    const y = Number(v.yolcu);
    if (!Number.isInteger(y) || y < 1 || y > 16) h.yolcu = "1 ile 16 arası.";
    const b = Number(v.bavul || 0);
    if (!Number.isInteger(b) || b < 0 || b > 40) h.bavul = "0 ile 40 arası.";
    if (v.ucus && !/^[A-Za-z0-9]{2}\s?\d{1,4}[A-Za-z]?$/.test(String(v.ucus).trim())) h.ucus = "Örnek: TK 2120";
    return { hatalar: h, ok: Object.keys(h).length === 0 };
  }

  function metin(v) {
    const satir = ["Merhaba Korkmaz VIP, rezervasyon talebim:", ""];
    if (HIZMET[v.hizmet]) satir.push(`*Hizmet:* ${HIZMET[v.hizmet]}`);
    satir.push(`*Nereden:* ${temiz(v.nereden)}`, `*Nereye:* ${temiz(v.nereye)}`, `*Tarih:* ${tarihYaz(v.tarih)}`);
    if (v.saat) satir.push(`*Saat:* ${v.saat}`);
    satir.push(`*Yolcu:* ${Number(v.yolcu)}`);
    if (Number(v.bavul || 0) > 0) satir.push(`*Bavul:* ${Number(v.bavul)}`);
    if (v.ucus && temiz(v.ucus)) satir.push(`*Uçuş kodu:* ${temiz(v.ucus).toUpperCase()}`);
    satir.push("", "Uygunluk için dönüşünüzü bekliyorum.");
    return satir.join("\n");
  }

  const link = v => `https://wa.me/${WA}?text=${encodeURIComponent(metin(v))}`;

  const api = { WA, HIZMET, GENEL, KISA, ALANLAR, hazir, temiz, tarihYaz, gunIso, kisa, kisaLink, denetle, metin, link };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.KVMesaj = api;
})(this);
