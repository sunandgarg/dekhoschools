# School Atlas data contract

School Atlas is a temporary internal name for structured school data. Each area export contains a scope summary and an alphabetically sorted `schools` collection.

Each school record can contain:

- identity, alternate name, city, area and locality;
- postal address, coordinates and public contact details;
- key school and academic statistics;
- available, unavailable and unknown facilities by category;
- class-wise fee components, amounts, frequency and validity;
- academic-year, class and stream-specific admission eligibility;
- awards, student achievers and published results;
- public interest metrics, editorial information and FAQs; and
- counts for gallery, video and virtual-tour material.

The export intentionally omits crawler provenance, directory page URLs, profile page URLs and source-hosted media URLs. Public admission dates that require authentication are represented by `admission.dateAccess: "authentication_required"`; dates are never inferred.

The importer is resumable through ignored files in `work/school-atlas/`. Set `SCHOOL_ATLAS_SOURCE_ORIGIN` at runtime, then run `npm run data:school-atlas`. Use `-- --fresh` to ignore an existing checkpoint.
