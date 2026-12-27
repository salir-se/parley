from playwright.sync_api import sync_playwright
from pathlib import Path
import base64,os
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox','--disable-gpu'])
 pg=b.new_page()
 pg.route('**/*',lambda r:r.fulfill(path=Path(r.request.url).name))
 pg.goto('https://local.test/film.html');pg.evaluate('init')
 raw=pg.evaluate("""()=>{art(0,1.075,.85,.25);fade(0,1450);emblem(125,115,.92);text('The Question',116,448,145,paper,'B',980,'left');text('I Never Asked',116,602,145,paper,'B',980,'left');box(130,759,193,4,2,gold);star(350,761,16);small('A $50,000 lesson',128,851);return cv.toDataURL('image/jpeg',.98).split(',')[1]}""")
 Path('Parley-Cover.jpg').write_bytes(base64.b64decode(raw))
