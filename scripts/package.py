"""Build the single plugin distribution from an explicit Git allowlist."""
import subprocess, zipfile, pathlib, sys
P=pathlib.Path
out=P(sys.argv[1] if len(sys.argv)>1 else '../Urbannexcart-4.1.zip')
paths=subprocess.check_output(['git','ls-files','-z']).decode().split('\0')
files={}
for path in paths:
 if not path:continue
 if path.startswith('wordpress/waris-hub/'):
  dest=path.removeprefix('wordpress/waris-hub/')
 elif path.startswith('docs/release/'):
  dest='docs/'+P(path).name
 elif path=='docs/file-structure.md':dest='docs/file-structure.md'
 elif path.startswith(('app/','api/','public/','components/','lib/','db/','tests/')) or path in ['package.json','package-lock.json','next.config.mjs','vercel.json','.env.example','.gitignore','.vercelignore','README.md','scripts/database.mjs','scripts/seed-roles.mjs','docs/keywords.csv']:
  dest='website/'+path
 else:continue
 if path.startswith('.env') and path!='.env.example':raise ValueError('Secret file')
 if dest in files:raise ValueError(dest)
 files[dest]=P(path).read_bytes()
for needed in ['waris-hub.php','website/db/supabase.sql','website/app/api/market/route.js','docs/Urbannexcart-SRS-4.1.pdf','docs/Urbannexcart-SRS-4.1.docx']:
 assert needed in files,needed
files['website/.htaccess']=b'Require all denied\n'
files['website/index.php']=b'<?php exit;\n'
files['website/web.config']=b'<configuration><system.webServer><security><authorization><clear/><add accessType="Deny" users="*"/></authorization></security></system.webServer></configuration>'
files['START-HERE.txt']=b'Install this ZIP under WordPress Plugins with WooCommerce, or extract the website folder for the Node deployment. Follow README.md and docs/Urbannexcart-SRS-4.1.pdf. Never configure credentials in the WordPress plugin directory. Run website/db/supabase.sql for the Node database. docs/supabase.sql only supports the separate optional WooCommerce sales report.\n'
with zipfile.ZipFile(out,'w',zipfile.ZIP_DEFLATED,compresslevel=8) as z:
 for name,body in sorted(files.items()):
  z.writestr('waris-hub/'+name,body)
with zipfile.ZipFile(out) as z:
 assert z.testzip() is None
 assert len(set(z.namelist()))==len(z.namelist())
 print(out,len(z.namelist()),out.stat().st_size)
