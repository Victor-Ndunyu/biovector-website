import { writeFileSync } from 'node:fs'
export function statement(services){
 const green='0.08 0.18 0.14',copper='0.54 0.32 0.14'
 let content='0.98 0.97 0.94 rg 0 0 595 842 re f\n'+green+' rg 0 645 595 197 re f\n'
 function line(y,str,size=11,font='A',color=green,x=46){
 const clean=str.replace(/[^\x20-\x7e]/g,' ').replace(/([\\()])/g,'\\$1')
 content+=color+' rg BT /'+font+' '+size+' Tf '+x+' '+y+' Td ('+clean+') Tj ET\n'
 }
 function paragraph(y,t,width=85,x=46){
 let row=''
 for(const word of t.split(' ')){
 if(row.length+word.length>width){line(y,row,11,'A',green,x);row='';y-=16}
 row+=word+' '
 }
 line(y,row,11,'A',green,x)
 }
 line(797,'BIOVECTOR   /   INNOVATIONS                                   NAIROBI, KENYA',11,'B','0.9 0.83 0.66')
 line(739,'Capability statement',39,'C','1 1 1')
 line(699,'Applied vector science, farm biosecurity and scientific training for research',13,'A','1 1 1')
 line(680,'institutions, public programmes and agricultural enterprises in Africa.',13,'A','1 1 1')
 line(604,'AREAS OF EXPERTISE     /     POSSIBLE DELIVERABLES',10,'B',copper)
 services.forEach(([,title,,,,,,out],i)=>{
 const y=559-i*88
 line(y,'0'+(i+1),12,'B',copper);line(y,title,20,'C',green,85)
 paragraph(y-23,out,77,85)
 })
 line(196,'Working together',23,'C')
 paragraph(169,'We start with a question, agree on the setting and define how findings will be reviewed. Ask about grant collaboration or a four to eight week feasibility pilot. Timing and deliverables depend on the agreed scope.',83)
 content+=green+' rg 46 94 503 0.6 re f\n'
 line(70,'contact@biovectorafrica.com       +254 739 821806       biovectorafrica.com',11,'B')
 const obj=['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Kids [3 0 R] /Count 1 >>','<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /A 5 0 R /B 6 0 R /C 7 0 R >> >> >>','<< /Length '+content.length+' >>\nstream\n'+content+'endstream',...['Helvetica','Helvetica-Bold','Times-Roman'].map(f=>'<< /Type /Font /Subtype /Type1 /BaseFont /'+f+' >>')]
 let pdf='%PDF-1.4\n',xref='xref\n0 8\n0000000000 65535 f \n'
 obj.forEach((o,i)=>{xref+=String(pdf.length).padStart(10,'0')+' 00000 n \n';pdf+=(i+1)+' 0 obj\n'+o+'\nendobj\n'})
 writeFileSync('dist/biovector-capabilities.pdf',pdf+xref+'trailer\n<< /Size 8 /Root 1 0 R >>\nstartxref\n'+pdf.length+'\n%%EOF\n')
}