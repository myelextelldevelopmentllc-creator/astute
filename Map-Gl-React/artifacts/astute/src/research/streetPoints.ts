// Navigation points only. Street View chooses the nearest available panorama.
// Hunstock uses 210 (BCAD 138698), University uses APN 471-622-17-00 and Balch uses the parent listing.
export const streetPoints:Record<string,{lat:number,lng:number,url:string}>={
  "157 W 24 St": {"lat":40.74423,"lng":-73.99387,"url":"https://buildingcheck.jataniarahul99.workers.dev/building/nyc/1014972"},
  "352 West 52nd Street": {"lat":40.7641,"lng":-73.98711,"url":"https://www.cityrealty.com/nyc/midtown-west/352-west-52nd-street/2765"},
  "257 E Vernon Avenue": {"lat":34.00415,"lng":-118.269893,"url":"https://www.realie.ai/data/CA/LOS-ANGELES/LOS-ANGELES/257-E-VERNON-AVE/06037-5113-017-014"},
  // Zillow Property Details for 3519 Crenshaw Blvd, Los Angeles CA 90016. The linked OM names all three addresses, including 3519.
  "3501 Crenshaw Blvd": {"lat":34.024662,"lng":-118.33526,"url":"https://images1.showcase.com/d2/bQn-2NKxpCJwX51FlwY98CNXEZ_tIVE6N3Pq4qjSlBY/document.pdf#page=5"},
  "1123 West Thorndale Avenue": {"lat":41.989712,"lng":-87.659323,"url":"https://www.realie.ai/data/IL/COOK/CHICAGO/1123-W-THORNDALE-AVE/17031-14-05-400-004-0000"},
  "6601 S Minerva Avenue": {"lat":41.774887,"lng":-87.59695,"url":"https://www.zillow.com/homedetails/6601-S-Minerva-Ave-Chicago-IL-60637/159040366_zpid"},
  "2019 Ellington St": {"lat":29.880545,"lng":-95.44224,"url":"https://www.zillow.com/homedetails/2019-Ellington-St-Houston-TX-77088/2084455751_zpid"},
  "2203 Semmes Street": {"lat":29.781965,"lng":-95.34838,"url":"https://www.zillow.com/homedetails/2203-Semmes-St-Houston-TX-77026/2075533238_zpid"},
  // Zillow Property Details for 1414 N 5th St, Phoenix AZ 85004, parcel 11137041. City Council cross-references the Willetta address and APN.
  "338 E Willetta St": {"lat":33.464287,"lng":-112.06767,"url":"https://www.phoenix.gov/content/dam/phoenix/cityclerksite/city-council-meeting-files/2025/1-15-25%20formal%20agenda-final.pdf#page=86"},
  "320 E Hatcher Rd": {"lat":33.57166,"lng":-112.068436,"url":"https://www.compass.com/homedetails/320-E-Hatcher-Rd-Phoenix-AZ-85020/ZIUZD_pid/"},
  "5700 Germantown Ave": {"lat":40.035857,"lng":-75.174911,"url":"https://www.coordinatesfinder.com/coordinates/848823-5700-germantown-ave-philadelphia-pa"},
  "1640 Ridge Avenue": {"lat":39.969955,"lng":-75.16457,"url":"https://www.zillow.com/homedetails/1640-Ridge-Ave-Philadelphia-PA-19130/2071769138_zpid/"},
  "204 & 210 Hunstock Ave": {"lat":29.401428,"lng":-98.48389,"url":"https://www.zillow.com/homedetails/210-Hunstock-Ave-San-Antonio-TX-78210/168915486_zpid/"},
  "4904 El Cajon Blvd": {"lat":32.756768,"lng":-117.088709,"url":"https://www.compass.com/homedetails/4904-El-Cajon-Blvd-San-Diego-CA-92115/1BV9ZZ_pid/"},
  "5055 University Ave Unit A1": {"lat":32.74853,"lng":-117.085584,"url":"https://www.realie.ai/data/CA/SAN-DIEGO/SAN-DIEGO/5055-UNIVERSITY-AVE/06073-471-622-17-00"},
  "118 E 12th St": {"lat":32.741863,"lng":-96.82181,"url":"https://www.zillow.com/homedetails/118-E-12th-St-Dallas-TX-75203/162197835_zpid/"},
  // MLS 21369079 names 7100 W Camp Wisdom for the same broker, ask, 6.09 acres and S-9/PD 521 description. ZIP differs across portals.
  "Camp Wisdom Rd": {"lat":32.66426,"lng":-96.94818,"url":"https://www.zillow.com/homedetails/7100-W-Camp-Wisdom-Rd-Dallas-TX-75249/353486156_zpid"},
  "713 E Jefferson Ave": {"lat":32.724617,"lng":-97.321073,"url":"https://www.redfin.com/TX/Fort-Worth/713-E-Jefferson-Ave-76104/home/32303093"},
  "8932 Balch St": {"lat":32.62246,"lng":-97.281715,"url":"https://www.zillow.com/homedetails/8932-Balch-St-Fort-Worth-TX-76140/337094666_zpid"},
}
