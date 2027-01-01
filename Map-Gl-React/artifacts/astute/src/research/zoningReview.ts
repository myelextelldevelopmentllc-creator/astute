// Public record and listing cross-check, December 29, 2026. None of these states authorizes design release.
export const zoningReview:Record<string,{status:'conflict'|'partial'|'unconfirmed',finding:string,next:string,url:string,extra?:string}> = {
  "157 W 24 St": {
    "status": "partial",
    "finding": "BSA 2021-40-BZ ties relief for 12 stories plus a cellar to 13 approved sheets. The resolution requires a certificate of occupancy by April 24, 2027 unless extended. The applicant described 23 homes with balconies. The model shows 22 balconies and leaves the ground-floor condition unresolved.",
    "next": "Obtain the stamped set, any extensions and the DOB record. Check current zoning, balcony projections, ventilation and vapor controls.",
    "url": "https://www.nyc.gov/assets/bsa/downloads/pdf/decisions/2021-40-BZ.pdf#page=13",
    "extra": "https://zola.planning.nyc.gov/"
  },
  "352 West 52nd Street": {
    "status": "partial",
    "finding": "If this R8 lot falls in the Clinton Preservation Area, 2,510 sf × 4.2 gives 10,542 sf of standard residential zoning floor area. Under §96-104, a new ten-home project there would need at least two two-bedroom homes. The present test has ten one-bedroom homes.",
    "next": "Confirm special district boundaries, applicability and exceptions. Redesign the mix and retest light, air, rent and egress before using the floor plans.",
    "url": "https://zoningresolution.planning.nyc.gov/article-ix/chapter-6",
    "extra": "https://zr.planning.nyc.gov/article-ix/chapter-6/96-104"
  },
  "257 E Vernon Avenue": {
    "status": "unconfirmed",
    "finding": "The listing suggests 13 homes. At the city’s general R3 ratio of 800 sf per home, the reported 10,308 sf yields 12.885 before applying any rounding rule.",
    "next": "Verify the mapped zone, combined lot area, rounding rule and corner setbacks with City Planning. Document any incentive or affordability condition.",
    "url": "https://planning.lacity.gov/odocument/eadcb225-a16b-4ce6-bc94-c915408c2b04/Zoning_Code_Summary.pdf",
    "extra": "https://www.majorproperties.com/property/residential-land/"
  },
  "3501 Crenshaw Blvd": {
    "status": "conflict",
    "finding": "The reported application described six stories, a storefront and 15 extremely low-income units. The seven-level Astute study differs. The broker markets 136 homes across three parcels.",
    "next": "Match the latest determination, approved plans and recorded affordability covenant to parcels 5046-001-042, 5046-001-041 and 5046-001-029. The model has no separate allowance for those 15 restricted rents. Reprice them.",
    "url": "https://planning.lacity.gov/pdiscaseinfo/search/encoded/MjY4MjE30",
    "extra": "https://la.urbanize.city/post/sola-impact-plans-136-apartments-and-retail-3501-s-crenshaw-boulevard"
  },
  "1123 West Thorndale Avenue": {
    "status": "conflict",
    "finding": "The offering uses both 15,290 and 76,450 sf in its fields. Only 15,290 sf × 5 reconciles to its stated buildable area. Marketing also references 1000 W Thorndale.",
    "next": "Match 1123 and 1000 to the correct parcel IDs. Verify B3-5, transit eligibility, affordable units and allowable dwelling count on the surveyed site.",
    "url": "https://gisapps.chicago.gov/ZoningMapWeb/",
    "extra": "https://www.crexi.com/properties/2432279/illinois-edgewater-transit-oriented-development-site-b3-5-zoning"
  },
  "6601 S Minerva Avenue": {
    "status": "unconfirmed",
    "finding": "The marketed double lot measures 58.58 × 125.38 ft. Chicago’s standard RT4 test uses 1,000 sf per dwelling, but combined area cannot establish separate buildable lots.",
    "next": "Confirm both legal lots and districts. Test the two flats on each against setbacks, building coverage, access and utility easements.",
    "url": "https://codelibrary.amlegal.com/codes/chicago/latest/chicagozoning_il/0-0-0-48935",
    "extra": "https://www.dreamtown.com/properties/12364921/6601-s-minerva-avenue"
  },
  "2019 Ellington St": {
    "status": "partial",
    "finding": "Houston regulates development through ordinances including Chapter 42. The supplied A2.00 drawing covers Building A. Repeating it for Building B leaves the second building and site layout unverified.",
    "next": "Check review 21026360, both permit sets, the recorded plat, deed restrictions, flood elevation and detention requirements.",
    "url": "https://www.houstontx.gov/planning/developregs",
    "extra": "https://mediahar.harstatic.com/422151225/supplement/422274928.pdf#page=1"
  },
  "2203 Semmes Street": {
    "status": "conflict",
    "finding": "The seller describes a possible replat for six duplexes, or 12 homes. The 20-home study exceeds that description. Houston’s lack of zoning leaves plat and development rules in force.",
    "next": "Confirm the 30,000 sf tract, deed restrictions, Chapter 42 review, stormwater plan and utility capacity for 20 homes.",
    "url": "https://www.houstontx.gov/planning/developregs",
    "extra": "https://www.har.com/homedetail/2203-semmes-st-houston-tx-77026/2986005"
  },
  "338 E Willetta St": {
    "status": "partial",
    "finding": "Phoenix’s January 2025 council agenda ties 338 E Willetta to APN 111-37-041 and file 240091. That record does not establish a 25-home approval or historic clearance.",
    "next": "Overlay the surveyed parcel on map G8. Confirm district and historic boundaries, easements, parking podium, roof deck and design approval.",
    "url": "https://www.phoenix.gov/cityclerksite/City%20Council%20Meeting%20Files/1-15-25%20Formal%20Agenda-FINAL.pdf",
    "extra": "https://www.phoenix.gov/content/dam/phoenix/pddsite/documents/zoning-index-maps/pdd_pz_pdf_00324-g8.pdf"
  },
  "320 E Hatcher Rd": {
    "status": "unconfirmed",
    "finding": "The city publishes a Hatcher Road overlay. The listing describes two distinct schemes, a two-story 20-home plan with ten garages and 21 surface spaces and an earlier three-story 24-home plan.",
    "next": "Match the parcel to R-5 and § 672. Obtain the active decision and parking sheet for the 20-home option, including any expiry or extensions.",
    "url": "https://www.phoenix.gov/content/dam/phoenix/pddsite/documents/planning-zoning-pz/pdd_pz_pdf_00323.pdf",
    "extra": "https://www.crexi.com/properties/1558717/arizona-solara-on-hatcher"
  },
  "5700 Germantown Ave": {
    "status": "partial",
    "finding": "The state funding summary describes conversion of two upper floors to 12 one-bedroom and four two-bedroom affordable homes. Its approximately 16,250 sf exceeds the modeled upper floors by 1,550 sf before circulation. Confirm area definitions. Market rents remain unsupported.",
    "next": "Obtain the rent covenant, current zoning and use permit, historic review and measured storefront plans. Apply unit-level rent limits.",
    "url": "https://www.phfa.org/forms/phare_program_phare_fund/funding_announcements/2024_project_summaries.pdf#page=66",
    "extra": "https://www.phila.gov/services/zoning-planning-development/find-location-and-zoning-information/"
  },
  "1640 Ridge Avenue": {
    "status": "conflict",
    "finding": "Permit index CP-2024-001333 references 1638 Ridge, 12 homes, a shop shell and a roof deck. The target is 1640 Ridge. The permit index also reports a 2026 inspection.",
    "next": "Verify construction status, consolidated deed, zoning permit and stamped plans for 1638–40 before treating 1640 as vacant land.",
    "url": "https://atlas.phila.gov/1638%20RIDGE%20AVE",
    "extra": "https://plannednearby.com/x/phl-1638-ridge-ave"
  },
  "9.82 AC On Holm Rd": {
    "status": "unconfirmed",
    "finding": "The broker reports TOD zoning. The 140-home study on 9.82 acres implies 14.26 homes per gross acre. The parcel boundary and exact transit district are unresolved.",
    "next": "Locate the phase by legal description and property ID. Confirm zoning, street dedications, utility easements and net developable area.",
    "url": "https://www.sa.gov/Directory/Departments/DSD/Resources/Maps",
    "extra": "https://www.crexi.com/properties/2328108/texas-982-ac-on-holm-rd"
  },
  "204 & 210 Hunstock Ave": {
    "status": "conflict",
    "finding": "Ordinance 2025-06-05-0439 took effect June 15, 2025. Attachment A lists parcels 138697 and 138698 as TOD-TR-2.5 with AHOD, replacing MF-33. The city’s Table 342.02-2 shows a five-home cap per platted lot. Eight on a combined lot exceeds that cap.",
    "next": "Verify later amendments, overlays and the recorded plats for lots 2 and 3 of block 4. Four homes on each separate lot meet the numerical test alone. Verify allowable uses, dimensions, demolition and parking before redesign.",
    "url": "https://webapp9.sanantonio.gov/FileNetArchive/%7B880CBF59-7859-408D-9117-97A3C25BC828%7D/%7B880CBF59-7859-408D-9117-97A3C25BC828%7D.pdf#page=4",
    "extra": "https://www.sa.gov/files/assets/main/v/1/transportation/documents/transit-oriented-development/top-framework-appendix.pdf#page=21"
  },
  "4904 El Cajon Blvd": {
    "status": "conflict",
    "finding": "The preliminary brochure uses CCPD-CU-2-3. San Diego’s base-zone legend lists CUPD-CU-2-3. The similar codes cannot establish the parcel’s actual designation.",
    "next": "Confirm the parcel, current base zone and overlays with Development Services. Test the 17 homes and 4,000 sf storefront against the applicable standards.",
    "url": "https://webmaps.sandiego.gov/arcgis/rest/services/DSD/Zoning_Base/MapServer/legend",
    "extra": "https://loopingcloud.com/Assets/ListingAttachments/14712/Doc/4904%20El%20Cajon%20Blvd%20San%20Diego%2C%20California%2092115%20-%20LoopingCloud%204904%20El%20Cajon%20Blvd%20OM.pdf#page=3"
  },
  "5055 University Ave Unit A1": {
    "status": "conflict",
    "finding": "The listing combines APNs 4716221900, 4716221800 and 4716221700 for 64 new homes plus four existing homes. The assembled development boundary is unresolved. The eight levels are unverified.",
    "next": "Reconcile title, parcel map and retained structures. Obtain base and overlay zoning, allowable height, replacement obligations and relocation terms.",
    "url": "https://www.sandiego.gov/development-services/zoning-maps/grid-map",
    "extra": "https://www.crexi.com/properties/2406995/california-5055-university-ave-unit-a1"
  },
  "118 E 12th St": {
    "status": "unconfirmed",
    "finding": "The listing reports MU-1 and APN 00-00026-887-000-0000. The 12,200 sf study on a reported 12,500 sf lot implies about 0.98 gross floor area ratio before zoning adjustments.",
    "next": "Confirm boundaries, MU-1, overlays, residential use and access easements with Dallas. Review demolition, parking and environmental clearance.",
    "url": "https://dallas.gov/departments/pnv/Pages/Zoning-Resources.aspx",
    "extra": "https://www.crexi.com/properties/1823333/texas-118-e-12th-st-in-oak-cliff---urban-residential-redev-opp"
  },
  "Camp Wisdom Rd": {
    "status": "unconfirmed",
    "finding": "The listing identifies PD 521, subdistrict S-9, west of Clark Road. It claims 24 homes per acre. The study uses 19.70 per gross acre. Leaseback terms remain unclear.",
    "next": "Match the deed to the current PD exhibit. Check net density, setbacks, drainage and required dedications. Verify possession before construction.",
    "url": "https://dallas.gov/departments/pnv/Pages/Zoning-Resources.aspx",
    "extra": "https://www.crexi.com/properties/1218483/texas-camp-wisdom"
  },
  "713 E Jefferson Ave": {
    "status": "conflict",
    "finding": "The marketed 30 homes on 0.78 acre imply 38.46 homes per acre. Fort Worth’s general D district limit is 32. The actual district and any site-specific authority remain unconfirmed.",
    "next": "Obtain the zoning case, approved plan and legal acreage supporting 30 homes. Check whether an overlay, exception or different district applies.",
    "url": "https://www.fortworthtexas.gov/files/assets/public/v/5/development-services/documents/zoning-district-summary.pdf",
    "extra": "https://www.visioncommercial.com/listings/713-e-jefferson-ave-fort-worth-sale"
  },
  "8932 Balch St": {
    "status": "conflict",
    "finding": "The 120-home concept on 5.068 acres shows approximately 1.27 acres of open space against its own 2.28-acre requirement. The 1.01-acre gap remains unresolved.",
    "next": "Verify the current district, governing open-space rule, phase boundary and 50 ft gas easement. Obtain a revised plan or documented relief.",
    "url": "https://property-photos-eastwood.s3.us-east-2.amazonaws.com/propdocs/1260801_c2cc8488-e8e4-47fe-937d-737ff2c4d8c6.pdf#page=5",
    "extra": "https://www.fortworthtexas.gov/files/assets/public/v/5/development-services/documents/zoning-district-summary.pdf"
  }
}
