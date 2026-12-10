import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const py = String.raw`
import json, pathlib, sys
from jsonschema import Draft202012Validator
from referencing import Registry, Resource
root=pathlib.Path(sys.argv[1]); schema_dir=root/'schemas'
files=[schema_dir/'content-package.schema.json',schema_dir/'presentation-package.schema.json',schema_dir/'common-definitions.schema.json',schema_dir/'cross-reference.schema.json',*sorted((schema_dir/'categories').glob('*.schema.json'))]
loaded={}
for p in files:
 d=json.loads(p.read_text()); Draft202012Validator.check_schema(d); loaded[p.name]=d
registry=Registry().with_resources([(d['$id'],Resource.from_contents(d)) for d in loaded.values() if d.get('$id')])
for p in (schema_dir/'categories').glob('*.schema.json'):
 d=json.loads(p.read_text())
 validator=Draft202012Validator(d,registry=registry)
 # generic valid package; category-specific minimal contribution is then populated.
 base={'id':'test.sample','type':d['properties']['type']['const'],'schemaVersion':1,'version':'1.0.0','name':'Sample','provenance':{'origin':'test'},'dependencies':[],'compatibility':{},'contributions':{}}
 contrib=d['properties']['contributions']
 for key in contrib.get('required',[]):
  spec=contrib['properties'][key]
  if key=='parentFoundations': base['contributions'][key]=['foundation.cultivation']
  elif key=='content': base['contributions'][key]={'lore':[]}
  elif key=='foundation': base['contributions'][key]={'worldModel':{'model':'custom'},'capabilities':[]}
  elif key=='worldModel': base['contributions'][key]={'model':'custom'}
  elif key=='capabilities': base['contributions'][key]=[]
  elif key=='contributions': base['contributions'][key]={'lore':[]}
  elif key=='modifier': base['contributions'][key]={'scope':'world','contributions':{'rules':[]}}
  elif key=='framework': base['contributions'][key]={'advancementModel':'custom','tracks':[]}
  elif key=='definition':
   typ=d['properties']['type']['const']; kind=typ if typ in ['species','lineage','skill','ability','profession'] else ('event' if typ=='event-encounter' else 'species'); base['contributions'][key]={'kind':kind,'name':'Sample','description':'Sample definition'}
   extra={'species':{'biology':{'bodyPlan':'humanoid','lifespan':None,'maturity':None,'needs':['rest']}},'lineage':{'inheritance':{'inheritanceModel':'heritable','awakeningStages':['dormant'],'compatibilityPolicy':'explicit'}},'skill':{'proficiency':{'scale':['novice','expert','master'],'advancement':'training','resolution':'check'}},'ability':{'activation':{'mode':'active','targeting':'valid-target','costPolicy':'defined','scaling':'rank'}},'profession':{'career':{'role':'template','advancement':'training','skillModel':'suggested'}}}
   if kind in extra: base['contributions'][key].update(extra[kind])
  elif key=='resourceModel': base['contributions'][key]={'resourceKind':'numeric','name':'Sample'}
  elif key=='organization': base['contributions'][key]={'kind':'faction','name':'Sample'}
  elif key=='rankLadder': base['contributions'][key]={'name':'Sample ranks','kind':'institutional','ranks':[{'id':'sample.rank-1','name':'Member','order':0}]}
  elif key=='entry':
   if d['properties']['type']['const']=='lore-entry': base['contributions'][key]={'key':'sample.entry','title':'Sample','body':'Text'}
   else: base['contributions'][key]={'key':'sample.entry','statement':'Fact','authority':'established'}
  elif key=='rule': base['contributions'][key]={'key':'sample.rule','statement':'Rule','domain':'custom'}
  elif key=='scenario': base['contributions'][key]={'name':'Sample','openingState':{}}
  elif key=='origin': base['contributions'][key]={'name':'Sample','originKind':'social','background':'Sample background'}
  elif key=='profile': base['contributions'][key]={'name':'Sample','voice':'neutral'}
  elif key=='premise': base['contributions'][key]={'name':'Sample','category':'unspecified','categoryGroup':'unspecified'}
  elif key=='location': base['contributions'][key]={'name':'Sample','sourceCollection':'locations','sourceField':'unspecified','customFields':{}}
  elif key=='region': base['contributions'][key]={'name':'Sample','sourceCollection':'regions','sourceField':'unspecified','customFields':{}}
  elif key=='convention': base['contributions'][key]={'kind':'trope','value':'Sample','application':'narrative-only','customFields':{}}
  elif key=='cheatPreset': base['contributions'][key]={'name':'Sample','category':'Systems','limits':'Defined limits','stages':[],'details':{}}
  elif key=='calendar': base['contributions'][key]={'minutesPerDay':1440,'daysPerYear':365,'startYear':2026}
  elif key=='bundle': base['contributions'][key]={'legacyPresetId':'sample','foundationResolution':{'status':'unmapped-by-design','candidates':[]},'sourceFields':[],'fieldDestinations':[],'legacyPayload':{}}
  else: base['contributions'][key]={}
 errs=list(validator.iter_errors(base))
 if errs: raise SystemExit(f'{p.name} valid sample rejected: '+ '; '.join(e.message for e in errs))
 bad=json.loads(json.dumps(base)); bad.pop('id')
 if not list(validator.iter_errors(bad)): raise SystemExit(f'{p.name} invalid sample unexpectedly accepted')
xref=loaded['cross-reference.schema.json']
xv=Draft202012Validator(xref,registry=registry)
assert not list(xv.iter_errors({'id':'ref.test','targetRegistry':'progression','targetId':'progression.cultivation','relation':'uses'}))
assert list(xv.iter_errors({'id':'bad ref','targetRegistry':'x','targetId':'y','relation':'unknown'}))
idx=json.loads((schema_dir/'schema-index.json').read_text())
for registry,slug in idx['registryMappings'].items():
 assert slug in idx['categories'], f'{registry} maps to missing schema {slug}'
 assert (schema_dir/idx['categories'][slug]['schema']).exists()
print(f'{len(files)} schemas structurally valid; {len(list((schema_dir/"categories").glob("*.schema.json")))} category schemas passed positive/negative validation; cross-reference and {len(idx["registryMappings"])} registry mappings verified.')
`
const r=spawnSync('python',['-c',py,root],{encoding:'utf8'});
if(r.status!==0){console.error(r.stdout,r.stderr);process.exit(r.status??1)}
console.log(r.stdout.trim());
