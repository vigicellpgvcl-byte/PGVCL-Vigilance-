let fileBytes=null,fileName='';
self.onmessage=async({data})=>{try{
 if(data.action==='open'){
  fileName=data.file.name;if(data.file.size>120*1024*1024)throw Error('Please use an Excel file below 120 MB, or a CSV extract.');
  self.postMessage({type:'progress',message:'Reading workbook and sheet names...'});fileBytes=await data.file.arrayBuffer();
  const wb=XLSX.read(fileBytes,{type:'array',bookSheets:true,raw:true});self.postMessage({type:'sheets',names:wb.SheetNames});
 }else if(data.action==='parse'){
  if(!fileBytes)throw Error('Choose your Excel file first.');self.postMessage({type:'progress',message:'Reading the selected sheet. A large master can take a few minutes...'});
  const wb=XLSX.read(fileBytes,{type:'array',sheets:data.sheetName,dense:true,cellHTML:false,cellText:false,cellFormula:false,cellStyles:false,raw:true});
  const ws=wb.Sheets[data.sheetName];if(!ws)throw Error('The selected sheet was not found.');const range=XLSX.utils.decode_range(ws['!ref']||'A1');const dense=ws['!data']||ws;
  const result=normalizeSheet({getCell:(r,c)=>(Array.isArray(dense)?dense[r]?.[c]:ws[XLSX.utils.encode_cell({r,c})])?.v??null,lastRow:range.e.r,date1904:!!wb.Workbook?.WBProps?.date1904,fileName,sheetName:data.sheetName,onProgress:(r,n)=>self.postMessage({type:'progress',message:'Validating rows... '+Math.round(r/Math.max(1,n)*100)+'%'})});
  self.postMessage({type:'progress',message:'Compressing the dataset...'});
  const json=JSON.stringify(result.payload),compressed=await new Response(new Blob([json]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer();
  result.metadata.compressedBytes=compressed.byteLength;self.postMessage({type:'ready',metadata:result.metadata,compressed},[compressed]);
 }
}catch(e){self.postMessage({type:'error',message:e.message||'The spreadsheet could not be read. Save it as .xlsx or CSV and try again.'});}};
