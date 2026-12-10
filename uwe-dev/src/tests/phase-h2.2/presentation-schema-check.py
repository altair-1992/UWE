import json, pathlib, sys
from jsonschema import Draft202012Validator, ValidationError
root=pathlib.Path(__file__).resolve().parents[2]
schema_dir=root/'schemas'/'presentation'
index=json.loads((schema_dir/'schema-index.json').read_text())
valid={
 'theme':{'id':'theme.base','type':'theme','schemaVersion':1,'version':'1.0.0','name':'Base Theme','provenance':{'origin':'test'},'definition':{'mode':'dark','tokens':{'colors':{'surface':'#101010','text':'#ffffff'},'spacing':{'unit':'4px'}}}},
 'icon-set':{'id':'icons.core','type':'icon-set','schemaVersion':1,'version':'1.0.0','name':'Core Icons','provenance':{'origin':'test'},'definition':{'icons':{'story':{'assetId':'icon.story','glyphFallback':'📖','role':'navigation','decorative':False}}}},
 'emblem-set':{'id':'emblems.core','type':'emblem-set','schemaVersion':1,'version':'1.0.0','name':'Core Emblems','provenance':{'origin':'test'},'definition':{'emblems':{'cultivation':{'assetId':'emblem.cultivation','glyphFallback':'☯','role':'identity'}}}},
 'badge-set':{'id':'badges.core','type':'badge-set','schemaVersion':1,'version':'1.0.0','name':'Core Badges','provenance':{'origin':'test'},'definition':{'badges':{'master':{'assetId':'badge.master','glyphFallback':'★','role':'decoration'}}}},
 'terminology':{'id':'terms.cultivation','type':'terminology','schemaVersion':1,'version':'1.0.0','name':'Cultivation Terms','provenance':{'origin':'test'},'definition':{'locale':'en','terms':{'progression.realm':{'label':'Realm','plural':'Realms','aliases':['Stage']}}}},
 'navigation':{'id':'nav.default','type':'navigation','schemaVersion':1,'version':'1.0.0','name':'Default Navigation','provenance':{'origin':'test'},'definition':{'menus':{'primary':[{'id':'story','labelKey':'nav.story','order':0,'icon':{'assetId':'icon.story'}}]}}},
 'status-display':{'id':'status.default','type':'status-display','schemaVersion':1,'version':'1.0.0','name':'Status Display','provenance':{'origin':'test'},'definition':{'indicators':{'health':{'labelKey':'status.health','display':'bar','priority':1,'visibility':'always'}}}},
 'progression-display':{'id':'progression.display','type':'progression-display','schemaVersion':1,'version':'1.0.0','name':'Progression Display','provenance':{'origin':'test'},'definition':{'views':{'primary':{'display':'ladder','showPrerequisites':True,'showBranches':True}},'defaultViewId':'primary'}},
 'resource-display':{'id':'resource.display','type':'resource-display','schemaVersion':1,'version':'1.0.0','name':'Resource Display','provenance':{'origin':'test'},'definition':{'presentations':{'spirit-energy':{'display':'bar','labelKey':'resource.spirit-energy','showCapacity':True}}}},
 'archive-display':{'id':'archive.display','type':'archive-display','schemaVersion':1,'version':'1.0.0','name':'Archive Display','provenance':{'origin':'test'},'definition':{'views':{'chronicle':{'layout':'timeline','sort':'ascending','showProvenance':True}},'defaultViewId':'chronicle'}},
 'presentation-overlay':{'id':'overlay.urban-cultivation','type':'presentation-overlay','schemaVersion':1,'version':'1.0.0','name':'Urban Cultivation Overlay','provenance':{'origin':'test'},'definition':{'layers':[{'sourceId':'foundation.cultivation','layerType':'foundation','priority':100},{'sourceId':'variant.urban-cultivation','layerType':'variant','priority':200}],'operations':[{'target':'/tokens/colors/accent','strategy':'override','value':'#35a3a0','reason':'Urban palette'}],'conflictPolicy':'require-resolution','compositionVersion':1}}
}
assert set(index['categories'])==set(valid), 'schema index category inventory mismatch'
passed=0
for category, package in valid.items():
    schema=json.loads((schema_dir/index['categories'][category]['schema']).read_text())
    Draft202012Validator.check_schema(schema)
    Draft202012Validator(schema).validate(package)
    bad=dict(package); bad['type']='wrong-type'
    try: Draft202012Validator(schema).validate(bad)
    except ValidationError: pass
    else: raise AssertionError(f'{category}: invalid type accepted')
    passed+=1
inherit=json.loads((schema_dir/index['inheritanceContract']).read_text())
Draft202012Validator.check_schema(inherit)
contract={'compositionOrder':['global','foundation','variant','modifier','campaign','user'],'mergeStrategies':{'extend':'deep-merge-objects-and-append-unique-id-arrays','replace':'replace-entire-target-value','override':'set-exact-target-path','disable':'mark-target-disabled-without-deleting-definition','reset':'restore-value-from-next-lower-precedence-layer'},'conflictPolicy':'require-resolution','pathRules':{'absolutePointer':'JSON-Pointer','stableSemanticIds':True,'noGameplayPaths':True},'arrayRules':{'default':'reject-implicit-merge','identityField':'id'},'provenance':True}
Draft202012Validator(inherit).validate(contract)
bad=dict(contract); bad['compositionOrder']=['global','foundation','variant','campaign','modifier','user']
try: Draft202012Validator(inherit).validate(bad)
except ValidationError: pass
else: raise AssertionError('incorrect precedence order accepted')
bad=dict(contract); bad['pathRules']={'absolutePointer':'JSON-Pointer','stableSemanticIds':False,'noGameplayPaths':True}
try: Draft202012Validator(inherit).validate(bad)
except ValidationError: pass
else: raise AssertionError('unstable semantic IDs accepted')
# Explicit override operations have distinct payload requirements.
override_schema=json.loads((schema_dir/'theme.schema.json').read_text())['definitions']['override']
Draft202012Validator(override_schema).validate({'target':'/tokens/colors/accent','strategy':'override','value':'#abcdef'})
Draft202012Validator(override_schema).validate({'target':'/icons/story','strategy':'disable'})
Draft202012Validator(override_schema).validate({'target':'/tokens/colors/accent','strategy':'reset'})
try: Draft202012Validator(override_schema).validate({'target':'/tokens/colors/accent','strategy':'override'})
except ValidationError: pass
else: raise AssertionError('value-less override accepted')
# Generic envelope must not impose a theme-only tokens property.
envelope=json.loads((root/'schemas'/'presentation-package.schema.json').read_text())
for package in valid.values(): Draft202012Validator(envelope).validate(package)
manifest=json.loads((root/'manifest'/'library-index.json').read_text())
manifest_types={item['packageType'] for item in manifest['presentationRegistries']}
assert manifest_types==set(index['categories']), 'presentation manifest and schema catalog package types must match'
print(f'Presentation schema positive/negative tests: {passed*2+8}/{passed*2+8} passed ({passed} package categories + inheritance/envelope/override/manifest checks)')
