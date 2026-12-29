import ast,subprocess,json,zlib,base64,pathlib,hashlib
sha='db9fcef87c4162b52980cdeed6c58ef63c535dfd'
rows=[]
for name in subprocess.check_output(['git','ls-tree','-r','--name-only','-z',sha]).decode().split('\0'):
 if not name:continue
 p=pathlib.Path(name)
 if p.is_symlink():rows.append([name,0,None,'link','']);continue
 b=p.read_bytes()
 try:
  if b'\0' in b:raise ValueError
  s=b.decode('utf-8-sig')
 except ValueError:s=None
 status='binary' if s is None else 'text'
 if s is not None:
  try:
   if p.suffix in ['.js','.cjs','.mjs']:
    status='JS' if subprocess.run(['node','--check',name],capture_output=True).returncode==0 else 'JS?'
   elif p.suffix=='.py':ast.parse(s);status='PY'
   elif p.suffix in ['.json','.webmanifest']:json.loads(s);status='JSON'
  except Exception:status='parse?'
 rows.append([name,len(b),len(s.splitlines()) if s is not None else None,status,hashlib.sha256(b).hexdigest()])
for i in range(0,len(rows),55):print('SAYIM62',base64.b64encode(zlib.compress(json.dumps(rows[i:i+55]).encode())).decode())
print('DOSYA',len(rows))
