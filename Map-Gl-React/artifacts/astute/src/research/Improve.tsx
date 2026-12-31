import {useState} from 'react'
import {actions,planLabels,pilotFactor} from './planbook'
import {usd} from './markets'
export function Improve({name,credit=false}:{name:string;credit?:boolean}){
 const [cost,set]=useState(''),[income,edit]=useState('')
 const plan=actions[name]
 if(!plan)return null
 const valid=cost!==''&&Number.isFinite(+cost)&&+cost>0
 return <details className="compare improve"><summary>{credit?'Collateral and recovery plan':'Upgrade plan and cost test'}</summary>
 <div className="procedure">{plan.map((text,i)=><div key={text}><strong>{['01','02','03','04'][i]}　{(credit?['Collateral','Collections','Servicing','Recovery']:planLabels)[i]}</strong><p>{text}</p></div>)}</div>
 {credit?<small>Confirm lender rights and obtain legal review before any action. Physical work remains under the owner’s control.</small>:<>
 <p>First 30 days · obtain leases, inspection findings and itemized bids. Days 31–90 · test one improvement after approvals. Months 4–12 · check collected income and paid costs against budget before expanding.</p>
 <div className="fields"><label>Additional all-in cost ($)<input type="number" min="0" value={cost} placeholder="Include downtime" onChange={e=>set(e.target.value)}/></label>
 <label>Annual net gain ($)<input type="number" value={income} placeholder="After recurring costs" onChange={e=>edit(e.target.value)}/></label></div>
 <p aria-live="polite">{valid?'Annual gain required at 20% is '+usd(Math.ceil(+cost/pilotFactor))+'. '+(income!==''&&Number.isFinite(+income)?'Incremental NPV at 20% is '+usd(+income*pilotFactor-Number(cost))+'.':''):'Enter a positive project cost to test the hurdle.'}</p>
 <small>Incremental project only. Pay today, receive equal net gains in years 2–5, no resale premium. Base projections include no credit for these actions. Check contracts, permits and local rules before any changes to rents, fees or utility billing.</small></>}
 </details>
}
