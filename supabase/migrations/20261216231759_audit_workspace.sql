create or replace function private.h11_company_indicators(org uuid,actor uuid,input jsonb) returns jsonb
language sql stable security definer set search_path='' as $$
 with rows as materialized(select * from private.h11_deliveries(org,actor,input)
  where required and module in ('tributario','laboral_trabajador','laboral_general')),
 companies as(
  select c.id,c.legal_name from public.companies c where c.organization_id=org
   and coalesce(input->>'scope','all')<>'internal'
   and (input->>'company_id' is null or c.id=(input->>'company_id')::uuid)
   and (coalesce((input->>'include_deleted')::boolean,false) or c.status='active' and c.deleted_at is null)
   and exists(select 1 from unnest(array['tributario','laboral_trabajador','laboral_general']) module
    where (input->>'module' is null or module=input->>'module')
     and private.h07_visible(org,actor,c.id,module,'view',coalesce((input->>'include_deleted')::boolean,false)))),
 grouped as(select c.id company_id,c.legal_name company_name,
  count(distinct r.obligation_id) filter(where r.assigned)::integer required,
  count(distinct r.obligation_id) filter(where r.assigned and r.approved)::integer approved,
  count(r.id) filter(where r.pending)::integer pending,
  count(r.id) filter(where r.submitted and not r.late)::integer on_time,
  count(r.id) filter(where r.late)::integer late
  from companies c left join rows r on r.company_id=c.id group by c.id,c.legal_name)
 select jsonb_build_object('rows',coalesce((select jsonb_agg(to_jsonb(g)) from(
  select g.*, case when exists(select 1 from public.organization_members a
    where a.organization_id=org and a.user_id=actor and a.is_admin and a.active and a.deleted_at is null)
    then (select jsonb_build_object(
       'waiting',count(*) filter(where preparation_pending),
       'paused',count(*) filter(where not active and not preparation_pending),
       'scheduled',count(*) filter(where active and not preparation_pending and control_start_date>(now() at time zone 'America/Lima')::date),
       'ready',count(*) filter(where active and not preparation_pending and control_start_date<=(now() at time zone 'America/Lima')::date))
      from public.requirement_rules where organization_id=org and company_id=g.company_id and deleted_at is null
      and module in ('tributario','laboral_general','laboral_trabajador')
      and (input->>'module' is null or module=input->>'module')) end preparation
    from grouped g order by company_name,company_id
  offset (coalesce((input->>'page')::int,1)-1)*25 limit 25) g),'[]'),
  'count',(select count(*) from grouped),'queried_at',statement_timestamp());
$$;

create or replace function private.h11_delivery_details(org uuid,actor uuid,input jsonb) returns jsonb
language sql stable security definer set search_path='' as $$
 with facts as materialized(select d.*,p.start_date sort_period from private.h11_deliveries(org,actor,input) d join public.obligations o on o.id=d.obligation_id left join public.periods p on p.id=o.period_id),
 selected as(
  select id,obligation_id,company_name,module,title,period,label,worker_name,state,reason,due_date,received_at,sort_period
  from facts where case coalesce(input->>'delivery_indicator','pending')
   when 'pending' then pending when 'on_time' then submitted and not late when 'late' then late else false end
   and (input->>'delivery_indicator' is null or required and module<>'actividades')
  union all
  select distinct obligation_id,obligation_id,company_name,module,title,period,title,worker_name,
   case when approved then 'aprobado' else 'pendiente' end,null::text,obligation_due_date,null::timestamptz,sort_period
  from facts where input->>'delivery_indicator'='compliance' and required and assigned and module<>'actividades')
 select jsonb_build_object('rows',coalesce((select jsonb_agg(to_jsonb(r)-'sort_period'-'sort_due') from(
  select * from selected order by case when input->>'sort'='title' then lower(title) end, case when input->>'sort'='period' then sort_period end desc nulls last, due_date nulls last,title,id
  offset (coalesce((input->>'page')::int,1)-1)*coalesce((input->>'pageSize')::int,25)
  limit coalesce((input->>'pageSize')::int,25)) r),'[]'),
  'count',(select count(*) from selected),'queried_at',statement_timestamp());
$$;

create or replace function private.h11_documents(org uuid,actor uuid,input jsonb) returns jsonb
language sql stable security definer set search_path='' as $$
 with subject as(select private.h11_assistant(org,actor,input) user_id),
 facts as materialized(select * from private.h11_facts(org,actor,input-'q')),
 rows as(select v.id,v.original_name,v.extension,v.validated_bytes,v.finalized_at,v.version_number,
  f.id obligation_id,f.company_id,f.scope_name company_name,f.module,f.title,f.worker_name,f.worker_identity,
  f.occurrence_key period,f.document_type,f.aggregate_state state,f.record_status,
  coalesce(d.current_version_id=v.id,false) is_current,v.uploaded_by,p.full_name uploader_name,f.period_start sort_period,f.operational_due_date sort_due
  from facts f join public.deliverables d on d.obligation_id=f.id
  join public.document_versions v on v.deliverable_id=d.id join public.profiles p on p.user_id=v.uploaded_by cross join subject
  where (subject.user_id is null or v.uploaded_by=subject.user_id)
  and (coalesce(input->>'q','')='' or position(lower(input->>'q') in lower(concat_ws(' ',
   v.original_name,f.title,f.scope_name,f.ruc,f.worker_name,f.worker_identity,f.document_type,f.occurrence_key)))>0))
 select jsonb_build_object('rows',coalesce((select jsonb_agg(to_jsonb(r)-'sort_period'-'sort_due') from(
  select * from rows order by case when input->>'sort'='title' then lower(title) end,
   case when input->>'sort'='period' then sort_period end desc nulls last,
   case when input->>'sort'='due' then sort_due end nulls last,finalized_at desc,id
  offset (coalesce((input->>'page')::int,1)-1)*coalesce((input->>'pageSize')::int,25)
  limit coalesce((input->>'pageSize')::int,25)) r),'[]'),
  'count',(select count(*) from rows),'queried_at',statement_timestamp());
$$;

create or replace function private.tax_document_query_legacy(p_organization_id uuid,p_resource text,p_input jsonb default '{}') returns jsonb
language plpgsql security definer set search_path='' as $$
declare
  v_result jsonb;
  v_page integer:=greatest(coalesce((p_input->>'page')::integer,1),1);
  v_query text:=lower(trim(coalesce(p_input->>'q','')));
  v_module text:=nullif(p_input->>'module','');
  v_active boolean:=(p_input->>'active')::boolean;
  v_deleted boolean:=coalesce((p_input->>'include_deleted')::boolean,false);
  v_start integer;
begin
  if p_resource not in ('catalog','rules') then
    return private.ux_document_query_legacy(p_organization_id,p_resource,p_input);
  end if;
  perform private.assert_member(p_organization_id,auth.uid(),true);
  perform private.admit_session(p_organization_id);
  if length(v_query)>200 or v_page>1000000 or
    (v_module is not null and v_module not in ('tributario','laboral_trabajador','laboral_general','actividades')) or
    (p_input ? 'active' and jsonb_typeof(p_input->'active') not in ('boolean','null')) then
    perform private.fail('VALIDATION_ERROR');
  end if;
  v_start:=(v_page-1)*25;
  if p_resource='catalog' then
    with visible as (
      select d.* from public.document_types d
      where d.organization_id=p_organization_id and (v_deleted or d.deleted_at is null)
        and (v_module is null or d.module=v_module)
        and (v_active is null or d.active=v_active)
        and (p_input->>'company_id' is null or exists(select 1 from public.companies c
          where c.id=(p_input->>'company_id')::uuid and c.organization_id=p_organization_id and c.deleted_at is null
          and (c.documentary_profile is null or private.h09_applies(c.documentary_profile,d.module,private.h09_condition(d.code,d.module)))))
        and (v_query='' or strpos(lower(d.name||' '||d.code),v_query)>0)
    ) select jsonb_build_object(
      'rows',coalesce((select jsonb_agg(to_jsonb(x)) from (select * from visible order by name,id offset v_start limit 25) x),'[]'::jsonb),
      'count',(select count(*) from visible)) into v_result;
  else
    with visible as (
      select r.*,c.legal_name company_name,to_jsonb(v) configuration,
        (select to_jsonb(a) from public.rule_versions a where a.organization_id=r.organization_id and a.rule_id=r.id
          and a.effective_from<=(now() at time zone 'America/Lima')::date order by a.effective_from desc,a.version_number desc limit 1) effective_configuration
      from public.requirement_rules r
      join public.companies c on c.id=r.company_id and c.organization_id=r.organization_id
      left join public.rule_versions v on v.id=r.current_version_id
      where r.organization_id=p_organization_id and (v_deleted or (r.deleted_at is null and c.deleted_at is null))
        and (p_input->>'company_id' is null or r.company_id=(p_input->>'company_id')::uuid)
        and (v_module is null or r.module=v_module)
        and (v_active is null or r.active=v_active)
        and (v_query='' or strpos(lower(r.title||' '||c.legal_name),v_query)>0)
    ) select jsonb_build_object(
      'rows',coalesce((select jsonb_agg(to_jsonb(x)) from (select * from visible order by created_at desc,id offset v_start limit 25) x),'[]'::jsonb),
      'count',(select count(*) from visible)) into v_result;
  end if;
  return jsonb_build_object('ok',true,'data',v_result);
exception
  when raise_exception then return jsonb_build_object('ok',false,'error',jsonb_build_object('code',sqlerrm));
  when invalid_text_representation or numeric_value_out_of_range then
    return jsonb_build_object('ok',false,'error',jsonb_build_object('code','VALIDATION_ERROR'));
end $$;
create or replace function private.h09_workspace_legacy(org uuid,input jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare
  member public.organization_members;
  company uuid;
  yr integer;
  mn integer;
  page_number integer;
  code text:=nullif(input->>'document_code','');
  mod text:=input->>'module';
  stage text:=coalesce(input->>'employment_stage','');
  scope_filter text:=coalesce(input->>'document_scope','calendar');
  worker uuid; employment uuid;
  state_filter text:=coalesce(input->>'state','');
  first_day date; next_month date; result jsonb;
begin
  member:=private.assert_member(org,auth.uid());
  perform private.admit_session(org);
  company:=(input->>'company_id')::uuid;
  worker:=(input->>'worker_id')::uuid;
  employment:=(input->>'employment_period_id')::uuid;
  yr:=(input->>'year')::integer;
  mn:=(input->>'month')::integer;
  page_number:=coalesce((input->>'page')::integer,1);
  if mod is null or mod not in ('tributario','laboral_general','laboral_trabajador') or
    scope_filter not in ('calendar','periodic','event','checklist') or
    (stage<>'' and stage not in ('ingreso','relacion','cese')) or
    (mod<>'laboral_trabajador' and (worker is not null or employment is not null or stage<>'' or scope_filter<>'calendar')) or
    (employment is not null and worker is null) or
    (scope_filter in ('event','checklist') and (worker is null or employment is null or stage='')) or
    company is null or yr is null or yr not between 1 and 9998 or
    (mn is not null and mn not between 1 and 12) or page_number not between 1 and 1000000 or
    length(code)>60 or (state_filter<>'' and state_filter not in ('pendiente','por_revisar','observado','aprobado','no_aplica','cancelled')) then
    perform private.fail('VALIDATION_ERROR');
  end if;
  if not exists(select 1 from public.companies c where c.organization_id=org and c.id=company and c.deleted_at is null and c.status='active') then
    perform private.fail('NOT_FOUND');
  end if;
  if not member.is_admin and not private.has_permission(org,auth.uid(),company,mod,'view') then
    perform private.fail('FORBIDDEN');
  end if;
  if worker is not null and not exists(select 1 from public.workers w where w.organization_id=org and w.company_id=company and w.id=worker and w.deleted_at is null) then perform private.fail('NOT_FOUND'); end if;
  if employment is not null and not exists(select 1 from public.employment_periods e where e.organization_id=org and e.company_id=company and e.worker_id=worker and e.id=employment) then perform private.fail('NOT_FOUND'); end if;
  if mn is not null then first_day:=make_date(yr,mn,1); next_month:=(first_day+interval '1 month')::date; end if;
  with visible as materialized (
    select r.* from private.document_workspace_rows r where r.organization_id=org and r.company_id=company and r.module=mod
      and (worker is null or r.worker_id=worker) and (employment is null or r.employment_period_id=employment)
      and (stage='' or r.employment_stage=stage)
      and (scope_filter<>'periodic' or r.period_kind not in ('event','unique'))
      and (scope_filter<>'event' or r.period_kind in ('event','unique'))
  ), in_month as materialized (
    select * from visible where scope_filter in ('event','checklist') or (mn is not null and period_start<next_month and period_end>=first_day)
  ), choice as (
    select coalesce(code,(select document_code from in_month order by document_order,document_name,document_code limit 1)) selected_code
  ), selected as materialized (
    select * from in_month where document_code=(select selected_code from choice) and (state_filter='' or aggregate_state=state_filter)
  ), years as (
    select yr value union select extract(year from now() at time zone 'America/Lima')::integer
    union select distinct generate_series(extract(year from period_start)::integer,extract(year from period_end)::integer) from visible
  ), page_rows as (
    select * from selected order by period_start,period_end,title,id offset (page_number-1)*25 limit 25
  )
  select jsonb_build_object(
    'years',(select jsonb_agg(value order by value desc) from years),
    'months',(select jsonb_agg((select jsonb_build_object('month',n,'count',count(*),
       'pending',count(*) filter(where aggregate_state='pendiente'),
       'observed',count(*) filter(where aggregate_state='observado')) from visible where period_start<(make_date(yr,n,1)+interval '1 month')::date and period_end>=make_date(yr,n,1)) order by n) from generate_series(1,12) n),
    'groups',coalesce((select jsonb_agg(to_jsonb(g) order by g.document_order,g.name,g.code) from (
      select document_code code,document_name name,document_order,count(*) count,
        sum(total_count) total_files,sum(approved_count) approved_files
      from in_month group by document_code,document_name,document_order) g),'[]'::jsonb),
    'selected_code',(select selected_code from choice),
    'rows',coalesce((select jsonb_agg(to_jsonb(r)||jsonb_build_object('files',
      (select coalesce(jsonb_agg(jsonb_build_object('id',d.id,'label',d.label,'display_order',d.display_order,'review_state',d.review_state,
        'due_date',(select c.due_date from public.submission_cycles c where c.organization_id=org and c.deliverable_id=d.id order by c.cycle_number desc limit 1),
        'formats',coalesce((select spec->'allowed_formats' from jsonb_array_elements(o.snapshot->'deliverables') spec where spec->>'position_code'=d.position_code),'[]'::jsonb))
        order by d.display_order,d.id),'[]'::jsonb) from public.deliverables d join public.obligations o on o.id=d.obligation_id and o.organization_id=org
        where d.organization_id=org and d.obligation_id=r.id)) order by r.period_start,r.period_end,r.title,r.id) from page_rows r),'[]'::jsonb),
    'count',(select count(*) from selected)
  ) into result;
  return jsonb_build_object('ok',true,'data',result);
exception
  when raise_exception then return jsonb_build_object('ok',false,'error',jsonb_build_object('code',sqlerrm));
  when invalid_text_representation or numeric_value_out_of_range or datetime_field_overflow then
    return jsonb_build_object('ok',false,'error',jsonb_build_object('code','VALIDATION_ERROR'));
end $$;
