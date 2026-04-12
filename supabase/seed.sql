-- Seed file for TaxEase South Africa

-- 1. National Tax Rules (Personal Income Tax 2024/2025)
insert into tax_rules (rule_key, category, effective_from, rule_data, description)
values (
  'pit_brackets_2025',
  'Income Tax',
  '2024-03-01',
  '{
    "brackets": [
      {"min": 0, "max": 237100, "rate": 0.18, "base_amount": 0},
      {"min": 237101, "max": 370500, "rate": 0.26, "base_amount": 42678},
      {"min": 370501, "max": 512800, "rate": 0.31, "base_amount": 77362},
      {"min": 512801, "max": 673000, "rate": 0.36, "base_amount": 121475},
      {"min": 673001, "max": 857900, "rate": 0.39, "base_amount": 179147},
      {"min": 857901, "max": 1817000, "rate": 0.41, "base_amount": 251258},
      {"min": 1817001, "max": null, "rate": 0.45, "base_amount": 644489}
    ],
    "rebates": {
      "primary": 17235,
      "secondary": 9444,
      "tertiary": 3145
    },
    "thresholds": {
      "under_65": 95750,
      "65_to_75": 148217,
      "over_75": 165689
    }
  }',
  'SARS Personal Income Tax rates for the 2024/2025 tax year (starting 1 March 2024).'
);

-- 2. Municipal Rules (City of Johannesburg Property Rates 2024/2025)
insert into municipal_rules (municipality, charge_type, effective_from, formula_config)
values (
  'City of Johannesburg',
  'Property Rates',
  '2024-07-01',
  '{
    "rates": {
      "residential": 0.0084,
      "business": 0.021,
      "vacant_land": 0.033
    },
    "rebates": {
      "residential": 0.0,
      "pensioners": 500.0
    },
    "thresholds": {
      "residential": 300000.0
    }
  }'
);

-- 3. Legal Data Layer (Sample Ingestion)
insert into law_sources (title, category, type, authority, effective_from, version_label)
values (
  'Income Tax Act No. 58 of 1962',
  'national',
  'Act',
  'SARS',
  '1962-01-01',
  '2024 consolidated'
);

with act_id as (select id from law_sources where title = 'Income Tax Act No. 58 of 1962' limit 1)
insert into law_chunks (source_id, chunk, metadata)
values 
((select id from act_id), 'Section 5(1): Subject to the provisions of this Act, there shall be paid annually for the benefit of the National Revenue Fund, an income tax...', '{"section": "5(1)"}'),
((select id from act_id), 'Section 6: In the case of a natural person, there shall be allowed as a rebate against the tax payable...', '{"section": "6"}');
