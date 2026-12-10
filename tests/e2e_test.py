import asyncio, json, sys
from playwright.async_api import async_playwright
URL='file://'+__import__('os').path.abspath('index.html')+''
res=[]
def check(name,cond,info=''):
    res.append((name,bool(cond),info)); print(('PASS ' if cond else 'FAIL ')+name, info)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':1100,'height':800})
        errs=[]
        emp=await ctx.new_page(); emp.on('pageerror',lambda e:errs.append(str(e))); emp.on('console',lambda m: errs.append(m.text) if m.type=='error' else None)
        await emp.goto(URL); await emp.evaluate('localStorage.clear()'); await emp.reload()
        async def st(pg,id): return await pg.evaluate("id=>window.__app.state.orders.find(o=>o.id===id).status",id)
        async def shot(pg,n): await pg.screenshot(path=f'docs/screenshots/{n}.png',full_page=True)
        # --- validace UC01
        await emp.goto(URL+'#/new'); await emp.click('text=Zákazník nemá účet'); await emp.click('text=Uložit zakázku')
        txt=await emp.inner_text('#errs'); check('UC01 validace povinných polí',('Telefon' in txt and 'Popis závady' in txt and 'servisní úkon' in txt and 'typ kola' in txt),txt.replace('\n',' | '))
        # --- UC01 happy: účet
        await emp.reload(); await emp.goto(URL+'#/new'); await emp.reload()
        await emp.fill('#q','Novák'); await emp.click('button:has-text("Hledat")'); await emp.click('button:has-text("Vybrat")')
        await emp.click('.tile >> nth=0'); await emp.click('[data-act=svcplus][data-id=s3]'); await emp.fill('#defect','Přeskakuje řetěz')
        await shot(emp,'01_nova_zakazka'); await emp.click('text=Uložit zakázku')
        await emp.wait_for_selector('h1:has-text("Z0001")')
        check('UC01 zakázka uložena, stav Přijato',await st(emp,'Z0001')=='Přijato')
        # --- UC02 chybějící díl
        await emp.fill('#dcause','Opotřebovaný řetěz'); await emp.select_option('#dpart','p2'); await emp.fill('#dqty','3'); await emp.click('[data-prefix=d]:has-text("Přidat díl")')
        await emp.fill('#dcause','Opotřebovaný řetěz'); await emp.click('text=Zkontrolovat sklad')
        d=await emp.evaluate("window.__app.state.orders[0].diag.parts[0]"); 
        check('UC02 sklad: 3 požadováno, 2 rezervováno, 1 chybí',d['qty']==3 and d['reserved']==2,json.dumps(d))
        check('UC02 stav Čeká na schválení (standardní)',await st(emp,'Z0001')=='Čeká na schválení')
        await shot(emp,'02_nabidka')
        check('UC02 schválení zablokováno bez hovoru',await emp.is_disabled('text=Zákazník souhlasí s nabídkou'))
        await emp.click('text=Nedovoláno'); check('UC02 A3 nedovoláno – stav zůstává',await st(emp,'Z0001')=='Čeká na schválení')
        await emp.click('button:has-text("Dovoláno")'); await emp.click('text=Zákazník souhlasí')
        check('UC02 po souhlasu Připraveno k převzetí',await st(emp,'Z0001')=='Připraveno k převzetí')
        check('UC02 záznam hovorů (2 hovory)',await emp.evaluate("window.__app.state.orders[0].calls.length")==2)
        # --- UC03 technik 1 a 2 (A5)
        t1=await ctx.new_page(); t2=await ctx.new_page()
        for pg,u in ((t1,'Technik 1'),(t2,'Technik 2')):
            await pg.goto(URL); await pg.evaluate("u=>sessionStorage.setItem('user',u)",u); await pg.goto(URL+'#/queue'); await pg.reload()
        await shot(t1,'03_fronta')
        await t2.evaluate("window.__btn=document.querySelector('[data-act=take]').cloneNode(true)")
        await t1.click('[data-act=take]'); await t1.wait_for_selector('h1:has-text("Z0001")')
        check('UC03 převzetí – Čeká na díly + automatická objednávka',await st(t1,'Z0001')=='Čeká na díly' and await t1.evaluate("window.__app.state.supplier.length")==1)
        await t2.evaluate("document.querySelector('#app').appendChild(window.__btn)")
        await t2.click('[data-act=take]')   # zastaralé zobrazení fronty
        await t2.wait_for_timeout(300)
        check('UC03 A5 druhý technik dostane varování',('převzal' in await t2.inner_text('#toast')),await t2.inner_text('#toast'))
        check('UC03 zakázku drží Technik 1',await t2.evaluate("window.__app.state.orders[0].technician")=='Technik 1')
        # doručení
        await t1.goto(URL+'#/stock'); await t1.click('text=Simulovat doručení')
        check('UC03 doručení → V opravě',await st(t1,'Z0001')=='V opravě')
        await t1.goto(URL+'#/o/Z0001')
        # uzavření s nehotovými úkony
        await t1.click('text=Uzavřít opravu'); check('UC04 A1 uzavření blokováno (nehotové úkony)',await st(t1,'Z0001')=='V opravě' and 'nehotové' in await t1.inner_text('#toast'))
        # dodatečná závada
        await t1.click('summary'); await t1.fill('#xdesc','Prasklé brzdové lanko'); await t1.fill('#xprice','250')
        await t1.select_option('#xpart','p5'); await t1.click('[data-prefix=x]:has-text("Přidat díl")'); 
        await t1.fill('#xdesc','Prasklé brzdové lanko'); await t1.fill('#xprice','250')
        await t1.click('text=Odeslat ke schválení')
        check('UC03 A2 Čeká na dodatečné schválení',await st(t1,'Z0001')=='Čeká na dodatečné schválení')
        await t1.click('text=Dovoláno – neschválil')
        check('UC03 A4 neschváleno → V opravě, oprava se nezapíše',await st(t1,'Z0001')=='V opravě' and await t1.evaluate("window.__app.state.orders[0].tasks.length")==2)
        await t1.click('text=Uzavřít opravu') # nehotové -> stále blok
        for i in range(2): await t1.locator('input[data-act=done]').nth(i).check()
        await shot(t1,'04_oprava')
        await t1.click('text=Uzavřít opravu')
        check('UC04 uzavření → Připraveno k vyzvednutí + faktura',await st(t1,'Z0001')=='Připraveno k vyzvednutí' and await t1.evaluate("window.__app.state.orders[0].invoiceId")=='FA20260001')
        # --- UC04 zaměstnanec, pokladna
        await emp.goto(URL+'#/pickup'); await emp.reload(); check('UC04 přehled k vyzvednutí s telefonem','777 123 456' in await emp.inner_text('#app'))
        await emp.goto(URL+'#/invoice/FA20260001'); await shot(emp,'05_faktura')
        bc=await emp.get_attribute('svg[data-barcode]','data-barcode'); check('UC04 faktura má čárový kód s ID',bc=='FA20260001')
        await emp.click('text=Vytisknout',no_wait_after=True) if False else None
        await emp.goto(URL+'#/stock'); await emp.check('#sim_registerDown')
        await emp.goto(URL+'#/register'); await emp.fill('#scan','FA20260001'); await emp.click('button:has-text("Načíst")')
        check('UC04 A4 pokladna nedostupná – faktura zůstává',('nedostupná' in await emp.inner_text('#regmsg')) and await st(emp,'Z0001')=='Připraveno k vyzvednutí')
        await emp.goto(URL+'#/stock'); await emp.uncheck('#sim_registerDown'); await emp.check('#sim_cardDeclined')
        await emp.goto(URL+'#/register'); await emp.fill('#scan','FA20260001'); await emp.click('button:has-text("Načíst")')
        await emp.select_option('#method','karta'); await emp.click('text=Zaplatit')
        check('UC04 karta zamítnuta – nezaplaceno',('zamítnuta' in await emp.inner_text('#regmsg')) and await st(emp,'Z0001')=='Připraveno k vyzvednutí')
        await shot(emp,'06_karta_zamitnuta')
        await emp.select_option('#method','hotovost'); await emp.click('text=Zaplatit')
        check('UC04 hotovost → Zaplaceno',await st(emp,'Z0001')=='Zaplaceno')
        await shot(emp,'07_zaplaceno')
        # --- Scénář B: záruka, chyba faktury, platba bez potvrzení, bez účtu
        await emp.goto(URL+'#/stock'); await emp.uncheck('#sim_cardDeclined'); await emp.check('#sim_invoiceError'); await emp.check('#sim_noConfirm')
        await emp.goto(URL+'#/new'); await emp.reload()
        await emp.click('text=Zákazník nemá účet'); await emp.fill('#name','Karel Host'); await emp.fill('#phone','603 111 222')
        await emp.fill('#bname','Cube Aim'); await emp.fill('#bserial','CB-77'); await emp.click('[data-act=btypepick][data-id=horske]'); await emp.fill('#phone','603 111 222'); await emp.fill('#name','Karel Host'); await emp.click('[data-act=svcplus][data-id=s2]'); await emp.fill('#defect','Pískají brzdy')
        await emp.click('text=Uložit zakázku'); await emp.wait_for_selector('h1:has-text("Z0002")')
        await emp.fill('#dcause','Vadné destičky'); await emp.check('#dwar'); await emp.click('text=Zkontrolovat sklad')
        check('UC02 A1 záruka → přímo Připraveno k převzetí',await st(emp,'Z0002')=='Připraveno k převzetí')
        t1.set_default_timeout(5000)
        await t1.goto(URL+'#/queue'); await t1.reload(); await t1.click('[data-act=take]'); await t1.wait_for_selector('h1:has-text("Z0002")')
        check('UC03 bez chybějících dílů → V opravě',await st(t1,'Z0002')=='V opravě')
        await t1.locator('input[data-act=done]').nth(0).check(); await t1.click('text=Uzavřít opravu')
        check('UC04 A2 chyba tvorby faktury – stav Připraveno k vyzvednutí, faktura chybí',await st(t1,'Z0002')=='Připraveno k vyzvednutí' and await t1.evaluate("window.__app.state.orders[1].invoiceId")==None)
        await emp.goto(URL+'#/stock'); await emp.uncheck('#sim_invoiceError')
        await emp.goto(URL+'#/o/Z0002'); await emp.click('text=Vytvořit fakturu znovu'); await emp.click('text=Vytvořit fakturu znovu') if await emp.locator('text=Vytvořit fakturu znovu').count() else None
        check('UC04 A2 opakování – právě jedna faktura (bez duplicity)',await emp.evaluate("window.__app.state.invoices.filter(i=>i.orderId==='Z0002').length")==1)
        await emp.goto(URL+'#/register'); await emp.fill('#scan','FA20260002'); await emp.click('button:has-text("Načíst")'); await emp.click('text=Zaplatit')
        check('UC04 platba bez potvrzení – nesmí být Zaplaceno',await st(emp,'Z0002')=='Připraveno k vyzvednutí')
        await emp.goto(URL+'#/stock'); await emp.uncheck('#sim_noConfirm'); await emp.goto(URL+'#/register'); await emp.fill('#scan','FA20260002'); await emp.click('button:has-text("Načíst")'); await emp.click('text=Zaplatit')
        check('UC04 po potvrzení Zaplaceno (záruka, 0 Kč)',await st(emp,'Z0002')=='Zaplaceno')
        await emp.goto(URL+'#/orders'); await shot(emp,'08_prehled')
        check('Bez chyb v konzoli',not errs,'; '.join(errs))
        await b.close()
    json.dump(res,open('tests/results.json','w'),ensure_ascii=False,indent=1)
    print('\n%d/%d prošlo'%(sum(1 for r in res if r[1]),len(res)))
asyncio.run(main())
