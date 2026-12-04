const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..'),ctx={window:{},Intl};
vm.createContext(ctx);
for(const file of ['catalog-data.js','catalog-model.js'])vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),ctx);
const products=ctx.window.TEKOHA_CATALOG,m=ctx.window.TEKOHA_MODEL;
test('dois pacotes de 20 correspondem a 40 unidades e R$ 3.000 no patê 165g',()=>{
 const bag=[];m.addToBag(bag,products,'pote-pate-165g',20,2);const summary=m.summarize(bag,products);
 assert.equal(summary.units,40);assert.equal(summary.total,300000);assert.equal(summary.count,2);
});
test('flor de cerejeira preserva preço fechado do pacote de seis',()=>{
 const bag=[];m.addToBag(bag,products,'flor-cerejeira-32g',6,1);assert.equal(m.summarize(bag,products).total,9500);
 assert.notEqual(m.summarize(bag,products).total,1584*6);
});
test('mesma oferta agrupa quantidades; unidade e lote permanecem separados',()=>{
 const bag=[];m.addToBag(bag,products,'concha',1,2);m.addToBag(bag,products,'concha',1,1);m.addToBag(bag,products,'concha',20,1);
 assert.equal(bag.length,2);assert.equal(m.summarize(bag,products).units,23);assert.equal(m.summarize(bag,products).total,46000);
 const custom=[];
 m.addToBag(custom,products,'pote-pate-165g',20,1);
 m.addToBag(custom,products,'pote-pate-165g',20,1,true);
 const priced=m.summarize(custom,products);
 assert.equal(custom.length,2);
 assert.equal(priced.lines[0].cents,priced.lines[1].cents);
 assert.equal(priced.lines[1].personalized,true);
 m.addToBag(custom,products,'pote-pate-165g',20,1,true);
 assert.equal(custom.length,2);assert.equal(custom[1].quantity,2);
 assert.equal(m.summarize(custom,products).units,60);
});
test('recusa oferta inexistente, produto sem preço e quantidades inválidas',()=>{
 for(const q of [0,-1,1.5,NaN,Infinity,21,'2'])assert.throws(()=>m.addToBag([],products,'concha',20,q));
 assert.throws(()=>m.addToBag([],products,'concha',6,1));assert.throws(()=>m.addToBag([],products,'mini-verde',1,1));
 const bag=[];m.addToBag(bag,products,'concha',1,20);assert.throws(()=>m.addToBag(bag,products,'concha',1,1));
});
test('filtros cruzam categoria e aroma sem deduzir fragrância pela cor',()=>{
 const p=m.filterProducts(products,{categoria:'Incensos',aroma:'sandalo'});assert.equal(p.length,1);assert.equal(p[0].id,'incenso-sandalo');
 assert.equal(m.filterProducts(products,{categoria:'Velas',aroma:'cereja-e-avela'}).map(p=>p.id).sort().join(','),'pote-pate-100g,pote-pate-165g');
 assert.equal(m.filterProducts(products,{categoria:'Velas',formato:'Velas de forma',medida:'200 g'}).length,1);
});
test('prévia sorteada evita repetição e respeita o conjunto fornecido',()=>{
 const matching=m.filterProducts(products,{aroma:'cereja-e-avela'});
 for(const random of [()=>0,()=>0.5,()=>0.999]){
   for(const previous of matching){
     const next=m.pickPreview(matching,previous.id,random);
     assert.notEqual(next.id,previous.id);
     assert.ok(next.aromas.includes('Cereja e avelã'));
   }
 }
 assert.equal(m.pickPreview([],null),null);
 assert.equal(m.pickPreview([matching[0]],matching[0].id).id,matching[0].id);
});
test('ordenação deixa preços indefinidos no fim e não muda catálogo de origem',()=>{
 const before=products.map(p=>p.id).join(',');const sorted=m.filterProducts(products,{ordem:'menor-preco'});
 assert.equal(sorted[0].id,'aromatizador-carro-6ml');assert.equal(m.unitPrice(sorted.at(-1)),null);assert.equal(products.map(p=>p.id).join(','),before);
});
test('28 galerias e 84 arquivos íntegros; velas têm quatro fotos na ordem combinada',()=>{
 assert.equal(products.length,28);assert.equal(products.reduce((n,p)=>n+p.images.length,0),84);
 for(const p of products){assert.equal(p.images.length,p.category==='Velas'?4:2);for(const image of p.images)assert.ok(fs.existsSync(path.join(root,image)),image);
 if(p.category==='Velas'){assert.match(p.images[0],/01-apagada/);assert.match(p.images[1],/02-acesa/);}
 for(const offer of p.offers){assert.equal(offer.approved,false);assert.ok(Number.isSafeInteger(offer.cents));assert.ok(offer.cents>0);}}
});
