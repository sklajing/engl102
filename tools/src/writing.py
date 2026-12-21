"""สร้าง data/writing.json (โจทย์ Writing Test + ตัวอย่างคำตอบ)  รัน: python3 tools/src/writing.py แล้ว python3 tools/make_bundle.py
k = คำที่ใช้ตรวจว่าเขียนครบไหม: แต่ละรายละเอียดเป็น list ของ regex ที่ต้องเจอทุกตัว (ไม่สนตัวพิมพ์เล็ก-ใหญ่)"""
import json, os, re

B = [
 dict(id='colosseum', src='mock', name='The Colosseum',
  notes=dict(location='Rome, Italy', creator='Emperor Vespasian & Emperor Titus', time='72 – 80 AD',
   purpose='a theater where people watched gladiator fights, animal hunts & plays about old myths',
   famous=['massive stone and concrete architecture, symbolizing Roman engineering mastery',
           'historical significance as the largest amphitheater ever built in the Roman Empire',
           'hosting events for up to 50,000 spectators in ancient times',
           'one of the New Seven Wonders of the World'],
   hours='8:30 a.m. – 7:00 p.m.', fee='20 US dollars'),
  k=dict(location=['rome', 'italy'], creator=['vespasian', 'titus'], time=[r'\b72\b', r'\b80\b'],
   purpose=['gladiator', 'animal', 'myth'],
   famous=[['stone|concrete', 'engineer'], ['largest', 'amphitheat(er|re)'], [r'50,?000'], ['seven wonders|7 wonders']],
   hours=[r'8[:.]30', r'\b7\b|7[:.]00|19[:.]00'], fee=[r'\b20\b|\$20', 'dollar|usd|\$']),
  model="The Colosseum is situated in Rome, Italy. It was built by Emperor Vespasian and Emperor Titus. Construction began in 72 AD and was completed in 80 AD. It was originally a theater where people watched gladiator fights, animal hunts and plays about old myths. It is famous for its massive stone and concrete architecture, which symbolizes Roman engineering mastery. It is the largest amphitheater ever built in the Roman Empire, and it hosted events for up to 50,000 spectators in ancient times. It is one of the New Seven Wonders of the World. It is open from 8:30 a.m. to 7:00 p.m., and the entrance fee is 20 US dollars. I would like to visit it because I love history."),
 dict(id='hagia-sophia', src='mock', name='Hagia Sophia',
  notes=dict(location='Istanbul, Turkey', creator='Byzantine emperor Justinian I', time='532 AD – 537 AD',
   purpose='as a Christian church serving as a major cultural & historical site',
   famous=['a center of religious, political & artistic life for the Byzantine world',
           'an architectural & cultural icon of Byzantine & Eastern Orthodox civilization',
           'a park in front of this building'],
   hours='9.00 a.m. – 7.30 p.m.', fee='25 Euros'),
  k=dict(location=['istanbul', 'turkey|türkiye'], creator=['justinian'], time=[r'\b532\b', r'\b537\b'],
   purpose=['church'],
   famous=[['religio', 'politic', 'art'], ['icon|symbol', 'orthodox'], ['park']],
   hours=[r'\b9\b|9[:.]00', r'7[:.]30'], fee=[r'\b25\b', 'euro|€']),
  model="Hagia Sophia is situated in Istanbul, Turkey. It was built by the Byzantine emperor Justinian I. Construction began in 532 AD and was completed in 537 AD. It was originally a Christian church, and it served as a major cultural and historical site. It is famous as a center of religious, political and artistic life for the Byzantine world. It is also an architectural and cultural icon of Byzantine and Eastern Orthodox civilization. There is a park in front of the building. It is open from 9:00 a.m. to 7:30 p.m., and the entrance fee is 25 euros. I would like to visit it because I am interested in history and art, and I want to relax in the park."),
 dict(id='wat-pho', src='mock', name='Wat Pho',
  notes=dict(location='Bangkok, Thailand', creator='King Rama I', time='late 18th century',
   purpose='a place to house the reclining Buddha & to educate people',
   famous=['the reclining Buddha statue which is one of the largest & most well-known in Thailand',
           'the large & majestic pagodas', 'traditional Thai massage & medicine displays'],
   hours='8.00 a.m. – 6.30 p.m.', fee='5 US dollars'),
  k=dict(location=['bangkok', 'thailand'], creator=['rama i\\b|rama 1|rama the first'], time=['18th|eighteenth'],
   purpose=['reclining', 'educat'],
   famous=[['reclining buddha', 'largest|biggest|well-known|famous'], ['pagoda|chedi|stupa'], ['massage', 'medicine']],
   hours=[r'\b8\b|8[:.]00', r'6[:.]30'], fee=[r'\b5\b|\$5|five', 'dollar|usd|\$']),
  model="Wat Pho is a famous temple which is situated in Bangkok, Thailand. It was built by King Rama I in the late 18th century. It was originally a place to house the reclining Buddha and to educate people. It is famous for its reclining Buddha statue, which is one of the largest and most well-known in Thailand. When you go inside, you can see large and majestic pagodas. There are also displays about traditional Thai massage and medicine. The temple is open from 8:00 a.m. to 6:30 p.m., and the entrance fee is only 5 US dollars. I would like to visit Wat Pho because I want to learn about Thai culture and try a Thai massage."),
 dict(id='eiffel', src='extra', name='The Eiffel Tower',
  notes=dict(location='Paris, France', creator="Gustave Eiffel's engineering company", time='1887 – 1889',
   purpose="an entrance arch for the 1889 World's Fair",
   famous=['an iron tower about 330 metres tall',
           'the tallest man-made structure in the world until 1930',
           'restaurants and amazing views of Paris from its three levels'],
   hours='9:30 a.m. – 11:00 p.m.', fee='30 euros'),
  k=dict(location=['paris', 'france'], creator=['eiffel'], time=[r'\b1887\b', r'\b1889\b'],
   purpose=['entrance|gate|arch', "fair|exhibition|exposition"],
   famous=[['iron', r'330'], ['tallest', r'1930'], ['restaurant', 'view']],
   hours=[r'9[:.]30', r'\b11\b|11[:.]00|23[:.]00'], fee=[r'\b30\b', 'euro|€']),
  model="The Eiffel Tower is situated in Paris, France. It was designed and built by Gustave Eiffel's engineering company. Construction began in 1887 and was completed in 1889. It was originally built as an entrance arch for the 1889 World's Fair. It is famous for being an iron tower about 330 metres tall, and it was the tallest man-made structure in the world until 1930. There are three levels with restaurants, and when you go up, you can see amazing views of Paris. It is open from 9:30 a.m. to 11:00 p.m., and the entrance fee is 30 euros. I would like to visit it because I want to see Paris at night from the top."),
 dict(id='taj-mahal', src='extra', name='The Taj Mahal',
  notes=dict(location='Agra, India', creator='Mughal emperor Shah Jahan', time='1632 – 1653',
   purpose='a tomb for his wife, Mumtaz Mahal',
   famous=['white marble that changes colour in the sunlight',
           'beautiful gardens and a long pool that reflects the building',
           'one of the New Seven Wonders of the World'],
   hours='sunrise – sunset (closed on Fridays)', fee='15 US dollars'),
  k=dict(location=['agra', 'india'], creator=['shah jahan'], time=[r'\b1632\b', r'\b1653\b'],
   purpose=['tomb|mausoleum', 'mumtaz|wife'],
   famous=[['marble', 'colou?r'], ['garden', 'pool|water'], ['seven wonders|7 wonders']],
   hours=['sunrise', 'sunset', 'friday'], fee=[r'\b15\b|\$15', 'dollar|usd|\$']),
  model="The Taj Mahal is situated in Agra, India. It was built by the Mughal emperor Shah Jahan as a tomb for his wife, Mumtaz Mahal. Construction began in 1632 and was completed in 1653. It is famous for its white marble, which changes colour in the sunlight. When you go in, you can see beautiful gardens and a long pool that reflects the building. It is also one of the New Seven Wonders of the World. It is open from sunrise to sunset, but it is closed on Fridays. The entrance fee is 15 US dollars. I would like to visit it because I want to see this famous symbol of love with my own eyes."),
 dict(id='sydney-opera-house', src='extra', name='Sydney Opera House',
  notes=dict(location='Sydney, Australia', creator='Danish architect Jørn Utzon', time='1959 – 1973',
   purpose='a performing arts centre for opera, concerts and theatre',
   famous=['its white roof, which looks like the sails of a ship',
           'a UNESCO World Heritage Site since 2007',
           'more than 1,500 performances every year'],
   hours='9:00 a.m. – 5:00 p.m. (guided tours)', fee='45 Australian dollars'),
  k=dict(location=['sydney', 'australia'], creator=['utzon'], time=[r'\b1959\b', r'\b1973\b'],
   purpose=['opera|concert|theat(er|re)|perform'],
   famous=[['roof', 'sail'], ['unesco|world heritage', r'2007'], [r'1,?500', 'performance|show']],
   hours=[r'\b9\b|9[:.]00', r'\b5\b|5[:.]00|17[:.]00'], fee=[r'\b45\b', 'dollar|aud|\$']),
  model="The Sydney Opera House is a world-famous building which is situated in Sydney, Australia. It was designed by the Danish architect Jørn Utzon. Construction began in 1959 and was completed in 1973. It was built as a performing arts centre for opera, concerts and theatre. It is famous for its white roof, which looks like the sails of a ship. It has been a UNESCO World Heritage Site since 2007, and there are more than 1,500 performances there every year. Guided tours are available from 9:00 a.m. to 5:00 p.m., and a ticket costs 45 Australian dollars. I would like to visit it because I love music, and I want to watch a concert in such a special place."),
 dict(id='wat-arun', src='extra', name='Wat Arun',
  notes=dict(location='the west bank of the Chao Phraya River, Bangkok, Thailand',
   creator='King Rama II & King Rama III (the central prang)', time='early 19th century',
   purpose='a royal temple',
   famous=['its tall central prang decorated with colourful Chinese porcelain and seashells',
           'its beautiful view at sunset from the river',
           'its picture on the Thai 10-baht coin'],
   hours='8:00 a.m. – 6:00 p.m.', fee='200 baht'),
  k=dict(location=['chao phraya|river', 'bangkok'], creator=['rama ii\\b|rama 2', 'rama iii|rama 3'], time=['19th|nineteenth'],
   purpose=['royal'],
   famous=[['prang|tower', 'porcelain'], ['sunset'], ['coin']],
   hours=[r'\b8\b|8[:.]00', r'\b6\b|6[:.]00|18[:.]00'], fee=[r'\b200\b', 'baht']),
  model="Wat Arun is a royal temple which is situated on the west bank of the Chao Phraya River in Bangkok, Thailand. Its central prang was built by King Rama II and King Rama III in the early 19th century. It is famous for this tall prang, which is decorated with colourful Chinese porcelain and seashells. There is a beautiful view of the temple at sunset from the river. You can also see its picture on the Thai 10-baht coin. It is open from 8:00 a.m. to 6:00 p.m., and the entrance fee is 200 baht. I would like to visit it because I want to take photos of the temple at sunset."),
 dict(id='doi-suthep', src='extra', name='Wat Phra That Doi Suthep',
  notes=dict(location='Doi Suthep mountain, Chiang Mai, Thailand', creator='King Kue Na of the Lanna Kingdom',
   time='1383 (late 14th century)', purpose='a temple to keep a relic of the Buddha',
   famous=['its shining golden chedi',
           'a long staircase of over 300 steps with naga (serpent) railings',
           'a wonderful view of Chiang Mai city'],
   hours='6:00 a.m. – 6:00 p.m.', fee='30 baht'),
  k=dict(location=['doi suthep|mountain|hill', 'chiang mai'], creator=['kue na|kuena|lanna'], time=[r'1383|14th|fourteenth'],
   purpose=['relic'],
   famous=[['gold', 'chedi|pagoda|stupa'], ['stair|step', 'naga|serpent|snake'], ['view', 'city|chiang mai']],
   hours=[r'\b6\b|6[:.]00', r'\b6\b|6[:.]00|18[:.]00'], fee=[r'\b30\b', 'baht']),
  model="Wat Phra That Doi Suthep is situated on Doi Suthep mountain in Chiang Mai, Thailand. It was built by King Kue Na of the Lanna Kingdom, and construction was completed in 1383. It was originally built to keep a relic of the Buddha. It is famous for its shining golden chedi. To reach the temple, you climb a long staircase of over 300 steps with naga railings. When you get to the top, you can see a wonderful view of Chiang Mai city. The temple is open from 6:00 a.m. to 6:00 p.m., and the entrance fee is 30 baht. I would like to visit it because I want to watch the sunset over the city."),
]

O = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'data') + '/'
bad = []
for b in B:
    n = len(b['model'].split())
    if not 100 <= n <= 120: bad.append((b['id'], n))
    t = b['model'].lower()
    k = b['k']
    for f in ('location', 'creator', 'time', 'purpose', 'hours', 'fee'):
        for r in k[f]:
            if not re.search(r, t): bad.append((b['id'], f, r))
    for i, g in enumerate(k['famous']):
        for r in g:
            if not re.search(r, t): bad.append((b['id'], 'famous', i, r))
    b['words'] = n
json.dump(B, open(O + 'writing.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)
print('writing.json', len(B), [(b['id'], b['words']) for b in B])
print('PROBLEMS', bad)
