-- Private payment destinations and atomic purpose changes. No existing content is rewritten.
alter table public.page_settings add column payment jsonb;

create or replace function public.save_page_with_form(p_account uuid,p_user uuid,p_code uuid,p_version timestamptz,p_content jsonb,p_form jsonb)
returns text language plpgsql set search_path='' as $$
declare result text;
begin
 result := public.save_code_page(p_account,p_user,p_code,p_version,p_content);
 if result in ('conflict','image','denied') or result is null or p_form is null then return result; end if;
 insert into public.page_settings(code_id,account_id,form) values(p_code,p_account,p_form)
 on conflict(code_id) do update set account_id=excluded.account_id,form=excluded.form,
 booking=case when page_settings.account_id=excluded.account_id then page_settings.booking else null end,
 payment=case when page_settings.account_id=excluded.account_id then page_settings.payment else null end;
 return result;
end $$;

create or replace function public.save_page_with_booking(p_account uuid,p_user uuid,p_code uuid,p_version timestamptz,p_content jsonb,p_form jsonb,p_booking jsonb)
returns text language plpgsql set search_path='' as $$
declare result text;
begin
 result := public.save_page_with_form(p_account,p_user,p_code,p_version,p_content,p_form);
 if result in ('conflict','image','denied') or result is null or p_booking is null then return result; end if;
 insert into public.page_settings(code_id,account_id,booking) values(p_code,p_account,p_booking)
 on conflict(code_id) do update set account_id=excluded.account_id,booking=excluded.booking,
 form=case when page_settings.account_id=excluded.account_id then page_settings.form else null end,
 payment=case when page_settings.account_id=excluded.account_id then page_settings.payment else null end;
 return result;
end $$;


create function public.save_code_purpose(p_account uuid,p_user uuid,p_code uuid,p_version timestamptz,p_content jsonb,p_form jsonb,p_booking jsonb,p_payment jsonb)
returns text language plpgsql set search_path='' as $$
declare previous public.code_pages%rowtype;
declare settings public.page_settings%rowtype;
declare image text;
declare field text;
declare purpose text := p_content->>'purpose';
declare form_on boolean := purpose='form' or (purpose='book' and coalesce(p_content->'purposes'->'book'->'show'->>'form','false')='true');
declare book_on boolean := purpose='book';
begin
 perform 1 from public.codes where id=p_code and owner_id=p_account and content_type in ('page','url') and status in ('active','archived') for update;
 if not found or purpose is null or purpose not in ('form','book','news','pay') then return 'denied'; end if;
 select * into previous from public.code_pages where code_id=p_code for update;
 if previous.updated_at is distinct from p_version then return 'conflict'; end if;
 select * into settings from public.page_settings where code_id=p_code and account_id=p_account for update;
 p_form := coalesce(p_form,settings.form);
 p_booking := coalesce(p_booking,settings.booking);
 if (form_on and (p_form is null or coalesce(p_form->>'sendTo','')='')) or
    (book_on and (p_booking is null or coalesce(p_booking->>'label','')='' or (coalesce(p_booking->>'mode','link')='link' and coalesce(p_booking->>'url','')=''))) or
    (purpose='pay' and coalesce(p_payment->>'url','')='') then return 'denied'; end if;
 foreach field in array array['cover','logo'] loop
   image := p_content->field->>'file';
   if image is not null then
     perform 1 from public.page_images where id=image and not deleting and
       (previous.content->field->>'file'=image or exists(select 1 from public.page_image_uploads where image_id=image and account_id=p_account)) for update;
     if not found then return 'image'; end if;
   end if;
 end loop;
 foreach field in array array['cover','logo'] loop
   update public.page_images set used_at=now() where id in (p_content->field->>'file',previous.content->field->>'file');
 end loop;
 if p_form is not null then p_form := jsonb_set(p_form,'{enabled}',to_jsonb(form_on)); end if;
 if p_booking is not null then p_booking := jsonb_set(p_booking,'{enabled}',to_jsonb(book_on)); end if;
 insert into public.code_pages(code_id,content,updated_by) values(p_code,p_content,p_user)
 on conflict(code_id) do update set content=excluded.content,updated_by=excluded.updated_by;
 insert into public.page_settings(code_id,account_id,form,booking,payment) values(p_code,p_account,p_form,p_booking,p_payment)
 on conflict(code_id) do update set account_id=excluded.account_id,form=excluded.form,booking=excluded.booking,payment=excluded.payment;
 update public.codes set content_type='page' where id=p_code and content_type='url';
 return (select updated_at::text from public.code_pages where code_id=p_code);
end $$;

create function public.switch_code_purpose(p_account uuid,p_user uuid,p_code uuid,p_purpose text,p_version timestamptz default null)
returns text language plpgsql set search_path='' as $$
declare previous public.code_pages%rowtype;
declare settings public.page_settings%rowtype;
declare form_on boolean;
declare book_on boolean := p_purpose='book';
begin
 perform 1 from public.codes where id=p_code and owner_id=p_account and content_type='page' and status in ('active','archived') for update;
 if not found or p_purpose is null or p_purpose not in ('form','book','news','pay') then return 'denied'; end if;
 select * into previous from public.code_pages where code_id=p_code for update;
 if p_version is not null and previous.updated_at is distinct from p_version then return 'conflict'; end if;
 if previous.content->'purposes'->p_purpose is null then return 'denied'; end if;
 form_on := p_purpose='form' or (book_on and coalesce(previous.content->'purposes'->'book'->'show'->>'form','false')='true');
 select * into settings from public.page_settings where code_id=p_code and account_id=p_account for update;
 if (form_on and coalesce(settings.form->>'sendTo','')='') or
    (book_on and (coalesce(settings.booking->>'label','')='' or (coalesce(settings.booking->>'mode','link')='link' and coalesce(settings.booking->>'url','')=''))) or
    (p_purpose='pay' and coalesce(settings.payment->>'url','')='') then return 'denied'; end if;
 update public.code_pages set content=jsonb_set(content,'{purpose}',to_jsonb(p_purpose)),updated_by=p_user where code_id=p_code;
 update public.page_settings set form=jsonb_set(form,'{enabled}',to_jsonb(form_on)),booking=jsonb_set(booking,'{enabled}',to_jsonb(book_on))
 where code_id=p_code and account_id=p_account;
 return (select updated_at::text from public.code_pages where code_id=p_code);
end $$;

-- Invalidate a kept page editor when someone switches its code to or from a link.
create function public.invalidate_page_version_on_switch() returns trigger language plpgsql set search_path='' as $$
begin
 if old.content_type is distinct from new.content_type and old.content_type in ('page','url') and new.content_type in ('page','url') then
   update public.code_pages set updated_at=clock_timestamp() where code_id=new.id;
 end if;
 return new;
end $$;
create trigger codes_page_version_on_switch after update of content_type on public.codes for each row execute function public.invalidate_page_version_on_switch();
revoke all on function public.save_code_purpose(uuid,uuid,uuid,timestamptz,jsonb,jsonb,jsonb,jsonb),public.switch_code_purpose(uuid,uuid,uuid,text,timestamptz),public.invalidate_page_version_on_switch() from public,anon,authenticated;
grant execute on function public.save_code_purpose(uuid,uuid,uuid,timestamptz,jsonb,jsonb,jsonb,jsonb),public.switch_code_purpose(uuid,uuid,uuid,text,timestamptz) to service_role;
-- Roll back the application only after use; retain stored purposes and private settings.
