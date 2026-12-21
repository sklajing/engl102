"""สร้าง data/bundle.js ใหม่จากไฟล์ JSON (ใช้หลังแก้ไฟล์ JSON ด้วยมือ)  รัน: python3 tools/make_bundle.py"""
import json,os
O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','data')+'/'
b={f:json.load(open(O+f+'.json',encoding='utf8')) for f in ['vocab','grammar-cards','questions','readings','exams','writing']}
open(O+'bundle.js','w',encoding='utf8').write('window.DATA='+json.dumps(b,ensure_ascii=False)+';')
print('bundle.js updated')
