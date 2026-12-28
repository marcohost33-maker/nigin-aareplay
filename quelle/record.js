// Portable, canonical, deliberately unsigned trail note. Neither a credential nor a proof.
const markText=n=>JSON.stringify({type:'NIGIN-Aareplay',revision:1,marks:n});
async function readMarks(file){
 if(!file||file.size<1||file.size>128)throw Error('Bitte eine kleine Aareplay-Datei wählen.');
 const s=await file.text();
 for(let i=0;i<=6;i++)if(s===markText(i))return i;
 throw Error('Unbekannter Uferstand. Bitte den unveränderten Uferstand wählen.')
}
