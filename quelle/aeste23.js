// One strong bough on every tree, low enough for a cat to reach along the trunk and too high for a dog.
const climbs23=[];
{
 const old=meshMaterial;meshMaterial=M_BARK;
 for(const [i,t] of [...r94bTrees,...apWood].entries()){
  const h=t.h??t.tall,base=r94bSurface(t.x,t.z),y=base+Math.min(4.7,Math.max(2.7,.38*h)),a=rand(i*17+5)*TAU,c=Math.cos(a),s=Math.sin(a),len=2.25;
  r94bTube([t.x,y-.28,t.z],[t.x+c*.75,y-.06,t.z+s*.75],.17,.145,7,i+61000);
  r94bTube([t.x+c*.7,y-.075,t.z+s*.7],[t.x+c*len,y-.02,t.z+s*len],.145,.085,7,i+62000);
  const top={x:t.x+c*(.3+len)/2,z:t.z+s*(.3+len)/2,c,s,a:(len-.3)/2,b:.1,y:y+.075,lo:y-.2,kind:'ast'};
  tops23.push(top);climbs23.push({x:t.x,z:t.z,base,y:y+.075,eye:-1e9,a,R:t.h?.84:.89,top,h})
 }
 meshMaterial=old
}
