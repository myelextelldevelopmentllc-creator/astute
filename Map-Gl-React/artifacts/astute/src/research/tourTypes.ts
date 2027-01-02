/** Architectural coordinates in feet, x across a plan, y towards the street, z above grade. */
export type Solid={
 x:number;y:number;z:number;w:number;d:number;h:number
 color:string;night?:string;glow?:number;shape?:'box'|'round';unit?:string;role?:string;finish?:'brick'|'stucco'|'siding'|'fabric'
}
