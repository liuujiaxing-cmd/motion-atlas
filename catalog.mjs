import {readFileSync} from 'node:fs'
import {strict as assert} from 'node:assert'
import {runInNewContext} from 'node:vm'
const context={window:{}}
for (const file of ['styles_part1.js','styles_part2.js','styles_part3_pixel.js','styles_part4_pixel_more.js','atlas.js']) {
  runInNewContext(readFileSync(new URL(file,import.meta.url),'utf8'), {...context,structuredClone}, {filename:file,timeout:2000})
}
const styles=context.window.MotionAtlas.list()
const data={version:1,styles}
assert.equal(styles.length,22)
assert.equal(styles.filter(s => s.category==='pixel').length,10)
for(const s of styles){
  assert.ok(/^[a-z0-9-]+$/.test(s.id) && s.name && s.nameEn && s.motion && s.useCases)
  assert.ok(s.palette.length && s.palette.every(c => /^#[a-f0-9]{6}$/i.test(c)))
}
if(process.argv[2]==='--check'){
  assert.deepEqual(JSON.parse(readFileSync(new URL('catalog.json',import.meta.url))),data)
  console.log('22 entries verified')
} else {
  console.log(JSON.stringify(data,null,2))
}
