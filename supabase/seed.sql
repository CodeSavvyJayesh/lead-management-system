-- Optional demo data. Replace the email below with an account you registered in the app,
-- then run in Supabase → SQL Editor (the SQL editor bypasses RLS, so user_id is set explicitly).

with owner as (
  select id from auth.users where email = 'you@example.com' limit 1
)
insert into public.leads (user_id, full_name, email, phone, company, source, status, follow_up_date, remarks, created_at)
select owner.id, v.full_name, v.email, v.phone, v.company, v.source::public.lead_source, v.status::public.lead_status,
       v.follow_up_date::date, v.remarks, now() - (v.days_ago || ' days')::interval
from owner,
(values
  ('Rohan Mehta',      'rohan.mehta@kalpatech.in',    '+91 98200 11223', 'Kalpa Technologies',  'website',        'new',       null,         'Asked for pricing on 3-phase panels.', 1),
  ('Sneha Kulkarni',   'sneha@vardhanbuilders.com',   '+91 98765 40012', 'Vardhan Builders',    'referral',       'follow_up', '2026-12-09', 'Site visit done. Send revised BOQ.', 3),
  ('Imran Shaikh',     'imran.s@orbitlogistics.co',   '+91 99300 77881', 'Orbit Logistics',     'cold_call',      'contacted', null,         'Decision maker is the plant head.', 5),
  ('Priya Nair',       'priya.nair@greenleafhotels.in','+91 90040 55123','Greenleaf Hotels',    'trade_show',     'converted', null,         'PO received for phase 1.', 12),
  ('Aditya Joshi',     'aditya@joshi-associates.in',  '+91 98190 33442', 'Joshi & Associates',  'email_campaign', 'lost',      null,         'Went with a cheaper vendor.', 20),
  ('Fatima Ansari',    'fatima.ansari@medisure.in',   '+91 97690 21890', 'Medisure Hospitals',  'social_media',   'follow_up', '2026-12-05', 'Waiting on budget approval.', 8),
  ('Karan Desai',      'karan.desai@desaitextiles.com','+91 98330 66510','Desai Textiles',      'website',        'new',       null,         null, 0),
  ('Meera Iyer',       'meera@iyerconsult.in',        '+91 99870 44321', null,                  'referral',       'contacted', null,         'Freelance consultant, small order.', 2)
) as v(full_name, email, phone, company, source, status, follow_up_date, remarks, days_ago);
