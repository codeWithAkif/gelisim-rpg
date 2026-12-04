#!/usr/bin/env bash
# Tek komutla yayın: test → commit → push → PR → birleştir → ana dalla eşitle → yayın sonucunu bekle → "Sürüm 0.1.N · başarılı".
# Kullanım: tools/yayinla.sh "commit/PR başlığı" ["PR açıklaması"]   (bekleme istemezsen YAYIN_BEKLE=0)
# Ortam: YAYIN_EK="satırlar" commit mesajına eklenecek (örn. Co-Authored-By ve oturum bağlantısı satırları).
set -u; cd "$(dirname "$0")/.." || exit 1
baslik="${1:?Kullanım: tools/yayinla.sh \"başlık\" [\"açıklama\"]}"; aciklama="${2:-$1}"
repo=$(git remote get-url origin | sed -E 's#.*github.com[:/]([^/]+/[^/.]+)(\.git)?$#\1#'); dal=$(git rev-parse --abbrev-ref HEAD)
[ "$dal" = "main" ] && { echo "Ana daldasın; önce bir çalışma dalına geç."; exit 1; }
tools/ozet.sh || exit 1
git add -A
if ! git diff --cached --quiet; then git commit -q -m "$baslik${YAYIN_EK:+

$YAYIN_EK}" || exit 1; fi
git push -q origin "$dal" 2>&1 | tail -1
git fetch -q origin main
if [ "$(git rev-list --count origin/main..HEAD)" = "0" ]; then echo "Yayınlanacak yeni commit yok."; exit 0; fi
sadece_md=1; for f in $(git diff --name-only origin/main...HEAD); do case "$f" in *.md) ;; *) sadece_md=0;; esac; done
n=$(gh api -X POST "repos/$repo/pulls" -f title="$baslik" -f head="$dal" -f base=main -f body="$aciklama${YAYIN_EK:+

$YAYIN_EK}" --jq .number) || { echo "PR açılamadı"; exit 1; }
for i in 1 2 3 4; do sleep 4; m=$(gh api -X PUT "repos/$repo/pulls/$n/merge" -f merge_method=merge --jq .merged 2>/dev/null) && [ "$m" = "true" ] && break; done
[ "${m:-}" = "true" ] || { echo "PR #$n birleştirilemedi"; exit 1; }
git fetch -q origin main && git merge -q --ff-only FETCH_HEAD && git push -q origin "$dal" 2>&1 | tail -1
sha=$(git rev-parse HEAD)
if [ $sadece_md -eq 1 ]; then echo "PR #$n birleşti · yalnız belge: yeni sürüm çıkmaz."; exit 0; fi
if [ "${YAYIN_BEKLE:-1}" = "0" ]; then echo "PR #$n birleşti; yayın akışı başladı (beklenmiyor)."; exit 0; fi
for i in $(seq 1 24); do
  r=$(gh api "repos/$repo/actions/runs?head_sha=$sha&per_page=1" --jq '.workflow_runs[0] | "\(.run_number) \(.status) \(.conclusion)"' 2>/dev/null)
  no=${r%% *}; rest=${r#* }; durum=${rest%% *}; sonuc=${rest#* }
  if [ "$durum" = "completed" ]; then
    [ "$sonuc" = "success" ] && echo "Sürüm 0.1.$no · başarılı (PR #$n)" || echo "Sürüm 0.1.$no · BAŞARISIZ ($sonuc); ayrıntı: gh api repos/$repo/actions/runs/\$(…)/jobs"
    exit 0
  fi
  sleep 15
done
echo "PR #$n birleşti; yayın hâlâ sürüyor (zaman aşımı). Sürüm: 0.1.${no:-?} bekleniyor."
