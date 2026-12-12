import json, pathlib
from jsonschema import Draft202012Validator
root=pathlib.Path(__file__).resolve().parents[2]
schema_dir=root/'schemas'/'presentation'
index=json.loads((schema_dir/'schema-index.json').read_text())
schemas={}
for category,meta in index['categories'].items():
    schema=json.loads((schema_dir/meta['schema']).read_text())
    Draft202012Validator.check_schema(schema)
    schemas[meta['packageType']]=schema
manifest=json.loads((root/'libraries'/'migration'/'H5.3-PRESENTATION-PACKAGE-MANIFEST.json').read_text())
passed=0; errors=[]
for entry in manifest['manifest']:
    package=json.loads((root/entry['path']).read_text())
    try: Draft202012Validator(schemas[package['type']]).validate(package); passed+=1
    except Exception as exc: errors.append((entry['path'],str(exc)))
print(f'JSONSCHEMA_PACKAGES_VALID={passed}')
print(f'JSONSCHEMA_ERRORS={len(errors)}')
for path,error in errors: print(path,error)
if errors: raise SystemExit(1)
