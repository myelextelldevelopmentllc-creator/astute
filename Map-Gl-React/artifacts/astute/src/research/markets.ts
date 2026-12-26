export const cities=['New York','Los Angeles','Chicago','Houston','Phoenix','Philadelphia','San Antonio','San Diego','Dallas','Fort Worth']
export const states=['NY','CA','IL','TX','AZ','PA','TX','CA','TX','TX']
export const population=[8584629,3869089,2731585,2397315,1665481,1574281,1548422,1406106,1329491,1028117]
export const census='https://www.census.gov/newsroom/press-releases/2026/vintage-2025-city-town-pop-estimates.html'
export const usd=(n:number)=>n.toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0})
export const pct=(n:number|null)=>n===null?'N/A':(100*n).toFixed(2)+'%'
