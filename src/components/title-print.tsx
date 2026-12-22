// A deterministic frontispiece shared by the editor proof and published chapter.
export function TitlePrint({title}:{title:string}){
  const seed=Array.from(title).reduce((n,c)=>(Math.imul(n,31)+c.codePointAt(0)!)>>>0,17);
  const a=1+seed%5,b=2+(seed>>>5)%5,phase=(seed%628)/100;
  return <svg viewBox="0 0 700 156" className="title-print" aria-hidden="true">
    {Array.from({length:48},(_,i)=>{
      const k=i/47;
      const points=Array.from({length:181},(_,j)=>{
        const t=j/180,angle=Math.PI*t;
        const y=78+Math.sin(angle)*(43*Math.sin(a*angle+phase+k*3)+28*Math.cos(b*angle-k*4));
        return (t*700).toFixed(1)+","+y.toFixed(1);
      });
      return <polyline key={i} points={points.join(" ")} stroke={`hsl(${205+seed%48+65*k} 95% ${62+28*k}%)`} strokeWidth=".8" fill="none"/>;
    })}
  </svg>;
}
