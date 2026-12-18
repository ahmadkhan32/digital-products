import {execFileSync} from 'node:child_process'
import {writeFileSync} from 'node:fs'
const paths=execFileSync('git',['ls-files','-z'],{encoding:'utf8'}).split('\0').filter(Boolean)
const byDir=new Map()
for(const path of paths){
  const split=path.lastIndexOf('/')
  const dir=path.slice(0,split+1)||'./'
  if(!byDir.has(dir))byDir.set(dir,[])
  byDir.get(dir).push(path.slice(split+1))
}
const sections=Array.from(byDir,([folder,files])=>'## '+folder+'\n\n'+files.map(file=>'- `'+file+'`').join('\n'))
writeFileSync('docs/file-structure.md','# Urbannexcart file structure\n\n'+paths.length+' tracked files grouped by directory. Run node scripts/file-structure.mjs after staging new paths. The app, components, lib, api and public directories serve the Next.js deployment. WordPress and Vite are independent distributions.\n\n'+sections.join('\n\n')+'\n')
