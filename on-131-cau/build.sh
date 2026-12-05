cd /home/claude/build && npx esbuild src/main.js --bundle --minify --format=iife --outfile=dist.js >/dev/null 2>&1 && python3 - <<'PY'
t=open('template.html').read().replace('/*IMGS*/',open('imgs.js').read()); b=open('dist.js').read().replace('</script>','<\\/script>')
open('index.html','w').write(t.replace('/*BUNDLE*/',b,1))
PY
