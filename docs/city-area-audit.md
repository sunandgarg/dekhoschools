# City-area directory audit

Audit date: 2026-08-30

Each supported city landing page was opened individually in alphabetical order. Area names were taken from public links whose labels begin with `Schools in` and whose URLs use the city school-directory pattern. Duplicates were removed case-insensitively while preserving the page order.

Result: 38 city pages audited, 3,739 unique area/locality links imported, 0 city pages left unread.

The city homepage discovery sections were also rescanned on 2026-08-30. The generated dataset contains 119 popularity-ranked area cards, 268 popular-locality cards, and 373 most-viewed school references across all 38 cities. Run `scripts/scrape-school-homepage-discovery.mjs` to refresh this data.

| City | Reference page | Areas imported | Result |
| --- | --- | ---: | --- |
| Ahmednagar | /ahmednagar/ | 1 | Imported |
| Aurangabad | /aurangabad/ | 0 | No area links published |
| Bahadurgarh | /bahadurgarh-jhajjar/ | 9 | Imported |
| Bangalore | /bangalore/ | 345 | Imported |
| Bhopal | /bhopal/ | 43 | Imported |
| Chandigarh | /chandigarh/ | 30 | Imported |
| Chennai | /chennai/ | 85 | Imported |
| Dehradun | /dehradun/ | 115 | Imported |
| Delhi | /delhi/ | 348 | Imported |
| Faridabad | /faridabad/ | 157 | Imported |
| Ghaziabad | /ghaziabad/ | 213 | Imported |
| Greater Noida | /greater-noida-gautam-budh-nagar/ | 62 | Imported |
| Gurugram | /gurugram/ | 129 | Imported |
| Hyderabad | /hyderabad/ | 260 | Imported |
| Indore | /indore/ | 53 | Imported |
| Jabalpur | /jabalpur/ | 86 | Imported |
| Jaipur | /jaipur/ | 75 | Imported |
| Jodhpur | /jodhpur/ | 30 | Imported |
| Kolkata | /kolkata/ | 113 | Imported |
| Lucknow | /lucknow/ | 152 | Imported |
| Ludhiana | /ludhiana/ | 112 | Imported |
| Mohali | /mohali/ | 22 | Imported |
| Mumbai | /mumbai/ | 282 | Imported |
| Nagpur | /nagpur/ | 150 | Imported |
| Nashik | /nashik/ | 22 | Imported |
| Navi Mumbai | /navi-mumbai/ | 15 | Imported |
| Noida | /noida-gautam-budh-nagar/ | 123 | Imported |
| Palghar | /palghar/ | 29 | Imported |
| Panipat | /panipat/ | 62 | Imported |
| Patna | /patna/ | 6 | Imported |
| Pune | /pune/ | 197 | Imported |
| Ranchi | /ranchi/ | 102 | Imported |
| Rohtak | /rohtak/ | 41 | Imported |
| Sonipat | /sonipat/ | 34 | Imported |
| Thane | /thane/ | 47 | Imported |
| Udaipur | /udaipur/ | 63 | Imported |
| Vadodara | /vadodara/ | 94 | Imported |
| Visakhapatnam | /visakhapatnam/ | 32 | Imported |

## Exceptions and retries

- Delhi and Dehradun timed out during the first pass and succeeded on a focused retry.
- Aurangabad published no detailed area-directory links at audit time. Its homepage did publish one city-wide popular-area card and ten most-viewed schools, which are now shown without inventing a detailed locality directory.
- No configured city key was missing from the imported dataset, and no unexpected city key was added.
