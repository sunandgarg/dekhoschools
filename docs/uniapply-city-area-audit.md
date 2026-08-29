# UniApply city-area audit

Audit date: 2026-08-30

Each supported UniApply city landing page was opened individually in alphabetical order. Area names were taken from public links whose labels begin with `Schools in` and whose URLs use the city school-directory pattern. Duplicates were removed case-insensitively while preserving the page order.

Result: 38 city pages audited, 3,739 unique area/locality links imported, 0 city pages left unread.

The city homepage discovery sections were also rescanned on 2026-08-30. The generated dataset contains 119 popularity-ranked area cards, 268 popular-locality cards, and 373 most-viewed school references across all 38 cities. Run `scripts/scrape-uniapply-homepage-discovery.mjs` to refresh this data.

| City | Reference page | Areas imported | Result |
| --- | --- | ---: | --- |
| Ahmednagar | [/ahmednagar/](https://www.uniapply.com/ahmednagar/) | 1 | Imported |
| Aurangabad | [/aurangabad/](https://www.uniapply.com/aurangabad/) | 0 | No area links published |
| Bahadurgarh | [/bahadurgarh-jhajjar/](https://www.uniapply.com/bahadurgarh-jhajjar/) | 9 | Imported |
| Bangalore | [/bangalore/](https://www.uniapply.com/bangalore/) | 345 | Imported |
| Bhopal | [/bhopal/](https://www.uniapply.com/bhopal/) | 43 | Imported |
| Chandigarh | [/chandigarh/](https://www.uniapply.com/chandigarh/) | 30 | Imported |
| Chennai | [/chennai/](https://www.uniapply.com/chennai/) | 85 | Imported |
| Dehradun | [/dehradun/](https://www.uniapply.com/dehradun/) | 115 | Imported |
| Delhi | [/delhi/](https://www.uniapply.com/delhi/) | 348 | Imported |
| Faridabad | [/faridabad/](https://www.uniapply.com/faridabad/) | 157 | Imported |
| Ghaziabad | [/ghaziabad/](https://www.uniapply.com/ghaziabad/) | 213 | Imported |
| Greater Noida | [/greater-noida-gautam-budh-nagar/](https://www.uniapply.com/greater-noida-gautam-budh-nagar/) | 62 | Imported |
| Gurugram | [/gurugram/](https://www.uniapply.com/gurugram/) | 129 | Imported |
| Hyderabad | [/hyderabad/](https://www.uniapply.com/hyderabad/) | 260 | Imported |
| Indore | [/indore/](https://www.uniapply.com/indore/) | 53 | Imported |
| Jabalpur | [/jabalpur/](https://www.uniapply.com/jabalpur/) | 86 | Imported |
| Jaipur | [/jaipur/](https://www.uniapply.com/jaipur/) | 75 | Imported |
| Jodhpur | [/jodhpur/](https://www.uniapply.com/jodhpur/) | 30 | Imported |
| Kolkata | [/kolkata/](https://www.uniapply.com/kolkata/) | 113 | Imported |
| Lucknow | [/lucknow/](https://www.uniapply.com/lucknow/) | 152 | Imported |
| Ludhiana | [/ludhiana/](https://www.uniapply.com/ludhiana/) | 112 | Imported |
| Mohali | [/mohali/](https://www.uniapply.com/mohali/) | 22 | Imported |
| Mumbai | [/mumbai/](https://www.uniapply.com/mumbai/) | 282 | Imported |
| Nagpur | [/nagpur/](https://www.uniapply.com/nagpur/) | 150 | Imported |
| Nashik | [/nashik/](https://www.uniapply.com/nashik/) | 22 | Imported |
| Navi Mumbai | [/navi-mumbai/](https://www.uniapply.com/navi-mumbai/) | 15 | Imported |
| Noida | [/noida-gautam-budh-nagar/](https://www.uniapply.com/noida-gautam-budh-nagar/) | 123 | Imported |
| Palghar | [/palghar/](https://www.uniapply.com/palghar/) | 29 | Imported |
| Panipat | [/panipat/](https://www.uniapply.com/panipat/) | 62 | Imported |
| Patna | [/patna/](https://www.uniapply.com/patna/) | 6 | Imported |
| Pune | [/pune/](https://www.uniapply.com/pune/) | 197 | Imported |
| Ranchi | [/ranchi/](https://www.uniapply.com/ranchi/) | 102 | Imported |
| Rohtak | [/rohtak/](https://www.uniapply.com/rohtak/) | 41 | Imported |
| Sonipat | [/sonipat/](https://www.uniapply.com/sonipat/) | 34 | Imported |
| Thane | [/thane/](https://www.uniapply.com/thane/) | 47 | Imported |
| Udaipur | [/udaipur/](https://www.uniapply.com/udaipur/) | 63 | Imported |
| Vadodara | [/vadodara/](https://www.uniapply.com/vadodara/) | 94 | Imported |
| Visakhapatnam | [/visakhapatnam/](https://www.uniapply.com/visakhapatnam/) | 32 | Imported |

## Exceptions and retries

- Delhi and Dehradun timed out during the first pass and succeeded on a focused retry.
- Aurangabad published no detailed area-directory links at audit time. Its homepage did publish one city-wide popular-area card and ten most-viewed schools, which are now shown without inventing a detailed locality directory.
- No configured city key was missing from the imported dataset, and no unexpected city key was added.
