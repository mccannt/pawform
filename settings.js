export const initial={bed:'standard',bedWidth:220,bedDepth:220,name:'Blue',type:'Mountains of Christmas',size:100,bold:.1,lift:0,style:'Snowflake',heart:false,base:'#ff9227',paw:'#ffffff',detail:'#ffffff',width:90,thick:2.4,raise:1,top:1,hole:5.5,loop:true}

export const beds = {
  standard: [256,256],
  mini: [180,180],
  large: [325,320]
}

export function bedSize(s){
  const [width,depth] = s.bed==='custom'
    ? [Number(s.bedWidth),Number(s.bedDepth)]
    : beds[s.bed] || beds.standard
  if(![width,depth].every(n=>Number.isFinite(n)&&n>=1&&n<=5000))return null
  return {width,depth}
}
