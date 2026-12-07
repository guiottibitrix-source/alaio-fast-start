#!/usr/bin/env python3
"""Deploys the app to the VibeCode server. Reads every secret from the environment; nothing is stored in git.
Needs: VIBE_API_KEY (deploy + AI), FAQ_SOURCE_APP_ID, FAQ_SOURCE_KEY. Usage: python3 tools/deploy.py "<changelog>" """
import base64, json, os, secrets, subprocess, sys, tempfile, urllib.request
SID = '396156f8-e8a9-4d2d-b829-adc0ab4b9864'
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
import datetime
rev = subprocess.run(['git', 'describe', '--always', '--dirty'], cwd=root, capture_output=True, text=True).stdout.strip() or 'unknown'
from zoneinfo import ZoneInfo
count = subprocess.run(['git', 'rev-list', '--count', 'HEAD'], cwd=root, capture_output=True, text=True).stdout.strip() or '0'
now = datetime.datetime.now(ZoneInfo('America/Sao_Paulo'))
open(os.path.join(root, 'BUILD'), 'w').write(json.dumps({'commit': rev, 'version': count, 'date': now.strftime('%d/%m/%Y')}))
tgz = tempfile.mktemp(suffix='.tgz')
subprocess.run(['tar', 'czf', tgz, '--exclude=node_modules', '--exclude=data', '--exclude=.env*', '--exclude=.git', '--exclude=test', '--exclude=tools', '--exclude=design',
                'package.json', 'package-lock.json', 'server.js', 'BUILD', 'lib', 'content', 'public'], cwd=root, check=True)
env = {'AUTH_MODE': 'gateway', 'SESSION_SECRET': secrets.token_hex(32), 'DATA_DIR': '/opt/data', 'NODE_ENV': 'production',
       'AI_API_KEY': os.environ['VIBE_API_KEY'], 'FAQ_SOURCE_APP_ID': os.environ['FAQ_SOURCE_APP_ID'], 'FAQ_SOURCE_KEY': os.environ['FAQ_SOURCE_KEY'], **({'WEB_SEARCH_KEY': os.environ['WEB_SEARCH_KEY']} if os.environ.get('WEB_SEARCH_KEY') else {})}
body = {'source': {'content': base64.b64encode(open(tgz, 'rb').read()).decode()}, 'runtime': 'node24', 'install': 'npm ci --omit=dev',
        'start': 'cd /opt/app && node server.js', 'port': 3000, 'extractTo': '/opt/app', 'healthPath': '/healthz', 'displayName': 'Alaio Fast Start',
        'description': 'Onboarding course for new Alaio partners: lessons, checklists and progress.', 'changelog': (sys.argv[1] if len(sys.argv) > 1 else 'Update')[:2000],
        'env': env, 'dataDirs': ['/opt/data']}
req = urllib.request.Request(f'https://vibecode.bitrix24.com/v1/infra/servers/{SID}/deploy', data=json.dumps(body).encode(), method='POST',
                             headers={'X-Api-Key': os.environ['VIBE_API_KEY'], 'content-type': 'application/json'})
os.remove(tgz)
try:
    d = json.load(urllib.request.urlopen(req, timeout=590))
except urllib.error.HTTPError as e:
    d = json.load(e); print('HTTP', e.code)
x = d.get('data') or {}
print('success', d.get('success'), '| status', x.get('status'), '| not ok:', [(s.get('name'), s.get('status')) for s in x.get('steps') or [] if s.get('status') != 'ok'], '| warnings', d.get('warnings'), '| error', d.get('error'))
