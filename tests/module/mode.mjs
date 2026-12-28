// A separate optional activity must never overwrite its caller's state.
export const initial=Object.freeze({mode:'free',goal:null,side:null});
export function next(state,event){
 if(!state||!['free','quest','goal'].includes(state.mode)||!event)throw TypeError('mode');
 const id=event.id;
 switch(event.kind){
  case 'free':return initial;
  case 'quest':return Object.freeze({...initial,mode:'quest'});
  case 'goal':
   if(!Number.isSafeInteger(id)||id<=0)throw RangeError('goal');
   return Object.freeze({mode:'goal',goal:id,side:null});
  case 'side':
   if(!Number.isSafeInteger(id)||id<0)throw RangeError('side');
   return Object.freeze({...state,side:id});
  case 'cancelSide':case 'finishSide':return Object.freeze({...state,side:null});
  case 'arrive':return state.mode==='goal'&&state.side===null&&id===state.goal?initial:state;
  default:throw RangeError('event')
 }
}
