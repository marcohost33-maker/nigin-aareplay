// One planner per static scene. The supplied callbacks own geometry and clearance tests.
export function makeConnector({anchor,valid,logAt,visible}){
 if([anchor,valid,logAt,visible].some(x=>typeof x!=='function'))throw TypeError('geometry');
 function anchor13(p){const i=anchor(p);if(!Number.isSafeInteger(i)||i< -1)throw RangeError('anchor');return i}
 const visible13=visible;
// Attach off-grid positions in alleys without expanding the world-wide graph.
function connect15(p){
 const first=anchor13(p);
 if(first>=0)return {id:first,via:[]};
 if(!valid(p.x,p.z)||logAt(p.x,p.z))return null;
 const side=193,mid=96,n=side*side,origin=mid*side+mid;
 const seen=new Int32Array(n).fill(-1),queue=new Uint16Array(n);
 function point(i){return {x:p.x+(i%side-mid)/4,z:p.z+((i/side|0)-mid)/4}}
 let head=0,tail=1;queue[0]=origin;seen[origin]=origin;
 while(head<tail){
  const i=queue[head++],x=i%side,z=i/side|0,q=point(i);
  if((x%4===0&&z%4===0)&&i!==origin){
   const id=anchor13(q);
   if(id>=0){
    const via=[];for(let j=i;j!==origin;j=seen[j])via.push(point(j));
    return {id,via:via.reverse()}
   }
  }
  for(const j of [i-1,i+1,i-side,i+side]){
   if(j<0||j>=n||seen[j]!==-1||Math.abs(j%side-x)>1)continue;
   const b=point(j);
   if(!valid(b.x,b.z,.105)||logAt(b.x,b.z)){seen[j]=-2;continue}
   if(!visible13(q,b,.08))continue;
   seen[j]=i;queue[tail++]=j
  }
 }
 return null
}
 return p=>{
  if(!p||![p.x,p.z].every(Number.isFinite))throw RangeError('position');
  if(!valid(p.x,p.z)||logAt(p.x,p.z))return null;
  return connect15(p)
 }
}
