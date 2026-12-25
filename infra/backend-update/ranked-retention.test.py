"""Finite owner contracts; --postgres explicitly opts into a labelled local fixture."""
import contextlib
import fcntl
import importlib.util
import json
import os
import shutil
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch
from uuid import uuid4
from concurrent.futures import ThreadPoolExecutor

spec = importlib.util.spec_from_file_location('retention', Path(__file__).with_name('ranked-retention.py'))
retention = importlib.util.module_from_spec(spec)
spec.loader.exec_module(retention)
RULES = {
    'cage-rescue': ['rescue-ranked-v2'], 'tower-brake': ['tower-ranked-v2'],
    'night-overwatch': ['night-input-replay-v12', 'night-input-replay-v11'],
    'tetracube': ['tetracube-20261031-1'], 'skybound-odyssey': ['skybound-2'],
    'chase-thief': ['harbor-1'], 'travel-bund': ['bund-photo-v1'],
    'cops-robbers': ['patrol-puzzles-v1'], 'xiangqi-five': ['five-puzzles-v1'],
    'courtyard-chess': ['yard-puzzles-v1'],
    'letters-words2': ['island-route-v1'],
    'ashfall-front': ['ashfall-relay-v1'],
    'vibeJam-myself-nullrange': ['nullrange-dogfight-v1'],
}
CONTRACT = {'version':2,'maxAgeMs':86400000,'rules':RULES}
POSTGRES = '--postgres' in sys.argv
DOCKER = shutil.which('docker.exe') or 'docker'
if POSTGRES:
    sys.argv.remove('--postgres')


def item():
    return {'id': str(uuid4()), 'playerId': str(uuid4()), 'game': 'night-overwatch'}


class Contracts(unittest.TestCase):
    def test_selection_and_compaction_are_exact_bounded_and_preserve_root(self):
        selected = item()
        sql = retention.compact_sql(selected, RULES)
        self.assertIn('FOR UPDATE', sql)
        self.assertIn("data->>'status'='finished'", sql)
        self.assertIn("(data->>'createdAt')::bigint+86400000", sql)
        self.assertIn('a.id = ANY(ARRAY(', sql)
        self.assertIn('generate_series(1,', sql)
        self.assertIn('a.board=r.board', sql)
        self.assertEqual(sql.count('DELETE FROM'), 1)
        self.assertIn("'{state}','null'::jsonb", sql)
        for name in ('competition_results', 'competition_best', 'competition_duels', 'competition_rooms', 'game_control'):
            self.assertNotIn(name, sql)
        self.assertIn('LIMIT 100', retention.selection_sql(RULES))
        for invalid in (dict(selected, id="x';DELETE FROM x;--"), dict(selected, game='unknown'), dict(selected, playerId='bad')):
            with self.assertRaisesRegex(RuntimeError, 'RETENTION_CONTRACT'):
                retention.compact_sql(invalid, RULES)

    def test_live_contract_is_checked_before_any_database_work(self):
        with patch.object(retention, 'container', return_value={'id': 'a'*64}), patch.object(retention, 'runtime', return_value={}), patch.object(retention, 'psql') as db:
            with self.assertRaisesRegex(RuntimeError, 'RETENTION_CONTRACT'):
                retention.sweep()
            db.assert_not_called()

    def test_live_rule_versions_are_dynamic_but_games_and_sql_values_are_strict(self):
        advanced = dict(RULES, **{'night-overwatch': ['night-input-replay-v13', 'night-input-replay-v12']})
        selection = retention.selection_sql(advanced)
        for game, versions in advanced.items():
            for version in versions:
                self.assertIn("'" + version + "'", selection)
                self.assertIn("'" + version + "'", retention.compact_sql(dict(item(), game=game), advanced))
        invalid = [dict(RULES, unknown=['v1']), {key:value for key,value in RULES.items() if key != 'tetracube'}]
        invalid.extend(dict(RULES, **{'night-overwatch': value}) for value in (
            'v1', ["x';DELETE FROM x;--"], [], [''], None, [None], ['v1','v1'], list(map(str, range(17)))))
        for rules in invalid:
            with patch.object(retention, 'container', return_value={'id':'a'*64}), patch.object(retention, 'runtime', return_value=dict(CONTRACT, rules=rules)), patch.object(retention, 'psql') as db:
                with self.assertRaisesRegex(RuntimeError, 'RETENTION_CONTRACT'):
                    retention.sweep()
                db.assert_not_called()

    def test_only_confirmed_terminal_runs_are_compacted_and_unknown_rows_are_counted(self):
        a, b = item(), item()
        facts = {'id': 'a'*64, 'image': 'sha256:'+'b'*64, 'running': True}
        with patch.object(retention, 'container', return_value=facts), patch.object(retention, 'runtime', side_effect=[CONTRACT, {'ready': [a['id']], 'skipped': 1}]), patch.object(retention, 'psql', side_effect=[json.dumps([a,b]), '{"runs":1,"actions":3}']) as db:
            self.assertEqual(retention.sweep(), {'runs':1,'actions':3,'skipped':1})
            self.assertEqual(db.call_count, 2)
            self.assertEqual(db.call_args.args[1], retention.compact_sql(a, RULES))

    def test_same_deployment_lock_is_nonblocking(self):
        with tempfile.TemporaryDirectory() as directory, patch.object(retention, 'ROOT', Path(directory)), patch.object(retention, 'sweep') as sweep:
            with (Path(directory)/'deploy.lock').open('a') as held:
                fcntl.flock(held, fcntl.LOCK_EX | fcntl.LOCK_NB)
                self.assertTrue(retention.main()['maintenanceBusy'])
                sweep.assert_not_called()
            retention.main()
            sweep.assert_called_once()

    def test_timer_uses_same_bounded_script_and_deployment_account(self):
        directory = Path(__file__).parent
        service = (directory/'small-games-ranked-retention.service').read_text()
        timer = (directory/'small-games-ranked-retention.timer').read_text()
        self.assertIn('User=ubuntu', service)
        self.assertIn('/opt/small-games/ranked-retention/ranked-retention.py', service)
        self.assertIn('KillMode=process', service)
        self.assertIn('OnCalendar=hourly', timer)
        self.assertIn('Persistent=true', timer)


@unittest.skipUnless(POSTGRES, 'explicit isolated PostgreSQL fixture required')
class PostgresContracts(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.container = os.environ.get('RANKED_RETENTION_TEST_CONTAINER', '')
        if not cls.container.startswith('codex-ranked-retention-'):
            raise RuntimeError('ISOLATED_FIXTURE_REQUIRED')
        checked = subprocess.check_output([DOCKER,'inspect','--format','{{index .Config.Labels "io.small-games.ranked-retention-test"}}',cls.container], text=True).strip()
        if checked != 'isolated-competition-test':
            raise RuntimeError('ISOLATED_FIXTURE_REQUIRED')

    def sql(self, query, success=True):
        result = subprocess.run([DOCKER,'exec','-i',self.container,'psql','-X','-qAt','-U','platform_owner','-d','competition_test','-v','ON_ERROR_STOP=1'],input=query,text=True,capture_output=True)
        self.assertEqual(result.returncode == 0, success, result.stderr)
        return result.stdout.strip()

    def test_atomic_precise_deletion_and_concurrent_repeat_preserve_root_and_history(self):
        row = item()
        root = 'ranked-run:'+row['id']
        prefix = 'ranked-action:'+row['id']+':'
        data = dict(row, kind='ranked-run-v1', board='level-corridor-01', boardKey='night:retention-test',
                    version='night-input-replay-v12',status='finished',seq=2,createdAt=1,expiresAt=86400001,
                    state={'large':'checkpoint'},settlement={'accepted':True,'runId':row['id']})
        names = [root,prefix+'1',prefix+'2',prefix+'2extra',prefix+'3','night-asset-event:'+row['id'],prefix+'4']
        for name in names:
            board = 'other-board' if name == prefix+'3' else 'night:retention-test'
            value = data if name == root else {'protected':name}
            self.sql("INSERT INTO runtime.competition_matches VALUES ("+','.join(["'"+name+"'", "'"+board+"'", "'"+json.dumps(value)+"'::jsonb",'1'])+");")
        read = lambda: json.loads(self.sql("SELECT json_object_agg(id,data) FROM runtime.competition_matches WHERE id IN ("+','.join("'"+name+"'" for name in names)+");"))
        before = read()
        # A failed root update must roll the child DELETE back in the same transaction.
        self.sql("CREATE FUNCTION runtime.retention_test_failure() RETURNS trigger LANGUAGE plpgsql AS $$BEGIN RAISE EXCEPTION 'fixture'; END$$; CREATE TRIGGER retention_test_failure BEFORE UPDATE ON runtime.competition_matches FOR EACH ROW EXECUTE FUNCTION runtime.retention_test_failure();")
        try:
            self.sql(retention.compact_sql(row, RULES), success=False)
            self.assertEqual(read(), before)
        finally:
            self.sql('DROP TRIGGER retention_test_failure ON runtime.competition_matches; DROP FUNCTION runtime.retention_test_failure();')
        with ThreadPoolExecutor(max_workers=2) as pool:
            counts = list(pool.map(lambda _: json.loads(self.sql(retention.compact_sql(row, RULES))), range(2)))
        self.assertEqual(sum(value['actions'] for value in counts), 2)
        after = read()
        expected = dict(before[root], state=None,retainedAt=after[root]['retainedAt'])
        self.assertEqual(after[root], expected)
        for name in names[3:]:
            self.assertEqual(after[name], before[name])
        self.assertNotIn(prefix+'1', after)
        self.assertNotIn(prefix+'2', after)
        self.assertEqual(json.loads(self.sql(retention.compact_sql(row, RULES)))['actions'], 0)
        self.assertEqual(read(), after)
        self.assertNotIn(row['id'], [value['id'] for value in json.loads(self.sql(retention.selection_sql(RULES)))])
        # A root reactivated or extended after selection is rechecked under the lock.
        self.sql("UPDATE runtime.competition_matches SET data=jsonb_set(data,'{status}','\"active\"') WHERE id='"+root+"';")
        self.assertEqual(json.loads(self.sql(retention.compact_sql(row, RULES))), {'runs':0,'actions':0})

    def test_only_expired_supported_versions_are_processed_even_with_unknown_backlog(self):
        previous, current = RULES['night-overwatch'][1], RULES['night-overwatch'][0]
        now = int(self.sql('SELECT (extract(epoch from now())*1000)::bigint;'))
        self.sql("""INSERT INTO runtime.competition_matches
            SELECT 'ranked-run:'||id, 'night:retention-test', jsonb_build_object(
              'id',id,'kind','ranked-run-v1','game','night-overwatch','version','unsupported',
              'status','finished','seq',0,'createdAt',1,'expiresAt',2,'state',true),1
            FROM (SELECT '00000000'||substr(gen_random_uuid()::text,9) id FROM generate_series(1,1001)) q;""")
        cases = [(item(), version, expired) for version in (current, previous, 'unknown')
                 for expired in (True, False)]
        for row, version, expired in cases:
            data = dict(row, kind='ranked-run-v1',version=version,status='finished',seq=0,createdAt=now,
                        expiresAt=now-1 if expired else now+86400000,state={'large':'checkpoint'})
            self.sql("INSERT INTO runtime.competition_matches VALUES ('ranked-run:"+row['id']+"','night:retention-test','"+json.dumps(data)+"'::jsonb,1);")
        selected = json.loads(self.sql(retention.selection_sql(RULES)))
        for row, version, expired in cases:
            eligible = expired and version in RULES['night-overwatch']
            self.assertEqual(row['id'] in [s['id'] for s in selected], eligible)
            self.assertEqual(json.loads(self.sql(retention.compact_sql(row,RULES))), {'runs':int(eligible),'actions':0})

    def test_missing_or_invalid_deadlines_never_compact_or_block_valid_rows(self):
        for deadline in [None, 0, -1, 'never', 1.25, 10**30, 86400001]:
            row = item()
            data = dict(row, kind='ranked-run-v1', version=RULES[row['game']][0], status='finished',
                        seq=0, createdAt=1, expiresAt=deadline, state={'large':'checkpoint'})
            self.sql("INSERT INTO runtime.competition_matches VALUES ('ranked-run:"+row['id']+"','night:retention-test','"+json.dumps(data)+"'::jsonb,1);")
            selected = json.loads(self.sql(retention.selection_sql(RULES)))
            self.assertEqual(row['id'] in [s['id'] for s in selected], deadline == 86400001)
            self.assertEqual(json.loads(self.sql(retention.compact_sql(row, RULES)))['runs'], int(deadline == 86400001))

    def test_unknown_sequences_are_preserved_and_deletion_uses_primary_key(self):
        for sequence in ('2', -1, 1.5, 1000000):
            row = item()
            data = dict(row, kind='ranked-run-v1',version=RULES['night-overwatch'][0],status='finished',
                        seq=sequence,createdAt=1,expiresAt=86400001,state={'large':'checkpoint'})
            self.sql("INSERT INTO runtime.competition_matches VALUES ('ranked-run:"+row['id']+"','night:retention-test','"+json.dumps(data)+"'::jsonb,1);")
            self.assertEqual(json.loads(self.sql(retention.compact_sql(row,RULES))), {'runs':0,'actions':0})
            self.assertNotIn(row['id'], [value['id'] for value in json.loads(self.sql(retention.selection_sql(RULES)))])
        row = item()
        data = dict(row, kind='ranked-run-v1',version=RULES['night-overwatch'][0],status='finished',
                    seq=2,createdAt=1,expiresAt=86400001,state={'large':'checkpoint'})
        self.sql("INSERT INTO runtime.competition_matches VALUES ('ranked-run:"+row['id']+"','night:retention-test','"+json.dumps(data)+"'::jsonb,1);")
        prefix = 'retention-plan:'+row['id']+':'
        try:
            self.sql("INSERT INTO runtime.competition_matches SELECT '"+prefix+"'||n,'fixture','{}',1 FROM generate_series(1,25000) n; ANALYZE runtime.competition_matches;")
            plan = self.sql(retention.compact_sql(row,RULES).replace('WITH target AS (','EXPLAIN (FORMAT JSON) WITH target AS ('))
            def nodes(value):
                if isinstance(value,dict):
                    yield value
                    for child in value.values(): yield from nodes(child)
                elif isinstance(value,list):
                    for child in value: yield from nodes(child)
            self.assertTrue(any(node.get('Alias')=='a' and node.get('Index Name')=='competition_matches_pkey'
                                and 'ANY' in node.get('Index Cond','') for node in nodes(json.loads(plan))))
        finally:
            self.sql("DELETE FROM runtime.competition_matches WHERE id LIKE '"+prefix+"%';")


if __name__ == '__main__':
    unittest.main()
