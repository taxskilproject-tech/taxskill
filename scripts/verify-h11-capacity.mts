import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";

import { loadH11LabEnvironment } from "./utils/h11-lab-environment";

loadH11LabEnvironment();
const container = "supabase_db_tax-skill-h11";
const port = execFileSync("docker", ["port", container, "5432/tcp"], {
  encoding: "utf8",
});
if (!port.includes(":54632") || process.argv.length !== 2)
  throw new Error("LOCAL_H11_REQUIRED");
const actor = randomUUID();
const fixture = readFileSync("scripts/fixtures/h07-capacity.psql", "utf8")
  .replaceAll("__ACTOR__", actor)
  .replace(/^begin;\s*/m, "")
  .split(/^commit;/m)[0];
if (/\bcommit\b/i.test(fixture)) throw new Error("ROLLBACK_REQUIRED");
const input = `begin;
${readFileSync("supabase/tests/helpers/auth-session.psql", "utf8")}
insert into auth.users(id,email) values ('${actor}','${actor}@example.test');
insert into public.profiles(user_id,email,full_name,provisioning_status)
values ('${actor}','${actor}@example.test','H11 Docker','ready');
${fixture}
update public.organization_members set member_type='client'
 where organization_id='a7070000-0000-4000-8000-000000000001' and user_id=(select user_id from public.profiles where email='h07-capacity-1@example.test');
update public.obligations set delivery_responsible_id=(select user_id from public.profiles where email='h07-capacity-1@example.test'), assignment_issue=false
 where organization_id='a7070000-0000-4000-8000-000000000001' and occurrence_key='2026-02';
analyze public.obligations;
analyze public.deliverables;
analyze public.submission_cycles;
analyze public.document_versions;
analyze public.workers;
analyze public.employment_periods;
set local statement_timeout='180s';
do $$
declare org uuid:='a7070000-0000-4000-8000-000000000001'; resource text; started timestamptz; response jsonb;
 samples numeric[]; args jsonb; company public.companies;
begin
 if (select count(*) from public.obligations where organization_id=org)<>12000 then raise exception 'UNEXPECTED_VOLUME'; end if;
 perform pg_temp.authenticate(jsonb_build_object('sub','${actor}','role','authenticated','session_id',gen_random_uuid())::text,true);
 foreach resource in array array['company_indicators','documents','pending_deliveries','document_assistants'] loop
   samples:='{}';
   args:=case when resource='document_assistants' then '{}'::jsonb when resource='documents' then '{"document_month":"2026-01"}'::jsonb else '{"document_month":"2026-02"}'::jsonb end;
   for n in 0..20 loop
     started:=clock_timestamp();
     response:=public.h07_query(org,resource,args);
     if response->>'ok' is distinct from 'true' then raise exception 'H11 query failed % %',resource,response#>>'{error,code}'; end if;
     if n>0 then samples:=array_append(samples,round(extract(epoch from clock_timestamp()-started)*1000,1)); end if;
   end loop;
   if coalesce(jsonb_array_length(response#>'{data,rows}'),0)=0 then raise exception 'EMPTY_RESOURCE %',resource; end if;
   raise notice '% first page % rows, p95 ms %',resource,jsonb_array_length(response#>'{data,rows}'),(select x from unnest(samples) x order by x offset 18 limit 1);
 end loop;
 insert into public.companies(organization_id,ruc,legal_name,control_start_date,deleted_at,deleted_by,deletion_reason)
 select org,'2080800'||lpad(i::text,4,'0'),'Historial '||i,current_date,now()-i*interval '1 minute','${actor}','Auditoría local' from generate_series(1,101) i;
 select * into company from public.companies where organization_id=org and deleted_at is not null order by deleted_at desc,id offset 100 limit 1;
 if company.legal_name is distinct from 'Historial 101' then raise exception 'HISTORY_PAGE_FIVE_FAILED'; end if;
 response:=public.h02_command(org,gen_random_uuid(),'RestoreEntity',jsonb_build_object('entity','companies','id',company.id,'expected_revision',company.revision));
 if response->>'ok' is distinct from 'true' or not exists(select 1 from public.companies where id=company.id and deleted_at is null) then raise exception 'RESTORE_101_FAILED'; end if;
 raise notice 'Historial 101 restaurado en transacción local';
end $$;
rollback;`;
execFileSync(
  "docker",
  [
    "exec",
    "-i",
    container,
    "psql",
    "-U",
    "postgres",
    "-d",
    "postgres",
    "-v",
    "ON_ERROR_STOP=1",
    "-q",
  ],
  { input, stdio: ["pipe", "inherit", "inherit"] },
);
