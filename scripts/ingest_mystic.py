#!/usr/bin/env python3
"""Prepare private, locally reviewable evidence candidates, never auto-publish.
Supports supplied PDF/text/Markdown and source metadata. Requires `pdftotext` for PDF.
Usage: python scripts/ingest_mystic.py source.pdf --title 'Book' --tradition '...' --locator 'edition' --rights 'owner/private' --output /some/private/folder/candidates.json
"""
import argparse, hashlib, json, pathlib, re, subprocess, datetime

def main():
 p=argparse.ArgumentParser(description=__doc__);p.add_argument('source',type=pathlib.Path);p.add_argument('--title',required=True);p.add_argument('--tradition',required=True);p.add_argument('--locator',required=True);p.add_argument('--rights',required=True,help='Rights/licence or explicit private-use status');p.add_argument('--url',default='');p.add_argument('--output',type=pathlib.Path,required=True);a=p.parse_args()
 if a.source.resolve()==a.output.resolve():p.error('Refusing to overwrite source.')
 if a.output.exists():p.error('Choose a new candidate output: existing file will not be overwritten.')
 if a.source.suffix.lower()=='.pdf':
  raw=subprocess.run(['pdftotext','-layout',str(a.source),'-'],capture_output=True,check=True).stdout.decode('utf-8','replace')
 elif a.source.suffix.lower() in ('.md','.txt'):raw=a.source.read_text(encoding='utf-8')
 else:p.error('Supported inputs: PDF, TXT, MD')
 if not raw.strip():p.error('No extractable text. Scanned PDFs require OCR before ingestion.')
 chunks=[];seen=set()
 for page,part in enumerate(raw.split('\f'),1):
  paras=[re.sub(r'\s+',' ',x).strip() for x in re.split(r'\n\s*\n',part) if x.strip()]
  for para in paras:
   # Keep passage offsets and source page rather than pretending a large book was fully interpreted.
   words=para.split();step=180
   for start in range(0,len(words),step):
    value=' '.join(words[start:start+step]);key=hashlib.sha256(value.encode()).hexdigest()
    if len(value)<35 or key in seen:continue
    seen.add(key);chunks.append({'id':key[:16],'page':page if a.source.suffix.lower()=='.pdf' else None,'word_offset':start,'text':value,'review_status':'private-pending','editorial_notes':None,'tags':[]})
 result={'schema_version':1,'created':datetime.datetime.now(datetime.timezone.utc).isoformat(),'status':'private-review-only','source':{'title':a.title,'tradition':a.tradition,'locator':a.locator,'url':a.url,'rights':a.rights,'sha256':hashlib.sha256(a.source.read_bytes()).hexdigest()},'candidates':chunks}
 a.output.parent.mkdir(exist_ok=True,parents=True)
 with a.output.open('x',encoding='utf-8') as f:json.dump(result,f,ensure_ascii=False,indent=2);f.write('\n')
 a.output.chmod(0o600);print(f'{len(chunks)} candidates. Private output; review and write original summaries before including in public corpus.')
if __name__=='__main__':main()
